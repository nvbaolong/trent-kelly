import AuthenticationServices
import AVFoundation
import Foundation
import Observation
import UIKit

@MainActor
@Observable
final class AppStore: NSObject {
    static let baseURL = URL(string: "https://tren-eta.vercel.app")!

    var overview: OverviewResponse? = DemoData.makeOverview()
    var isLoading = false
    var isRefreshing = false
    var errorMessage: String?
    var toastMessage: String?

    var activeTab: AppTab = .home
    var activeCompany: CompanyWorkspaceID = .tkTurf
    var showOnboarding: Bool = !UserDefaults.standard.bool(forKey: "tk_ios_onboarding_done")
    var showWorkspaceDrawer = false
    var showSettings = false
    var showTrentAI = false
    var showNotifications = false
    var showNewTaskSheet = false
    var showNewProjectSheet = false
    var editingProject: ProjectRecord?

    // Deep-link navigation targets (used by Notifications to jump directly to exact item)
    var selectedInboxChannel: InboxChannelTab = .email
    var deepLinkEmail: EmailThread?
    var deepLinkChat: ConversationSession?
    var deepLinkLinkedIn: LinkedInThread?
    var deepLinkProjectId: String?

    var aiMessages: [AIMessageItem] = []
    var isAiThinking = false
    var togglingIds: Set<String> = []

    private var authSession: ASWebAuthenticationSession?
    private let speechSynth = AVSpeechSynthesizer()

    var workspaceProjects: [ProjectRecord] {
        (overview?.projects ?? []).filter {
            ($0.companyId ?? CompanyWorkspaceID.tkTurf.rawValue) == activeCompany.rawValue
        }
    }

    var unreadNotificationsCount: Int {
        guard let ov = overview else { return 0 }
        let unreadEmails = ov.emails.filter { $0.status == "unread" }.count
        let unreadChats = ov.conversations.filter { $0.unreadByTrent > 0 }.count
        let unreadLinkedIn = ov.linkedin.filter { $0.status == "unread" }.count
        let upcomingCalls = ov.bookings.filter { $0.status == "confirmed" }.prefix(4).count
        let urgentTasks = ov.dailyChecklist.filter { $0.source == "custom" && !$0.done && $0.priority == "urgent" }.count
        let activeMilestones = ov.projects.filter { $0.status == "active" && $0.milestones.contains(where: { !$0.done }) }.count
        let newQuotes = ov.quotes.filter { $0.status == "new" }.count
        let pendingEdits = ov.siteEditRequests.filter { $0.status == "sent" }.prefix(3).count
        return unreadEmails + unreadChats + unreadLinkedIn + upcomingCalls + urgentTasks + activeMilestones + newQuotes + pendingEdits
    }

    func completeOnboardingDemoMode() {
        UserDefaults.standard.set(true, forKey: "tk_ios_onboarding_done")
        showOnboarding = false
    }

    func reopenOnboarding() {
        UserDefaults.standard.set(false, forKey: "tk_ios_onboarding_done")
        showOnboarding = true
    }

    func logOut() async {
        if overview?.googleAuth?.connected == true {
            await disconnectGoogle()
        }
        UserDefaults.standard.set(false, forKey: "tk_ios_onboarding_done")
        showSettings = false
        showWorkspaceDrawer = false
        activeTab = .home
        showOnboarding = true
        showToast("Logged out — choose Google or Demo Mode")
    }

    func showToast(_ message: String) {
        toastMessage = message
        Task {
            try? await Task.sleep(for: .seconds(3.2))
            if toastMessage == message {
                toastMessage = nil
            }
        }
    }

    func loadOverview(silent: Bool = false) async {
        if !silent { isLoading = overview == nil }
        isRefreshing = true
        defer {
            isLoading = false
            isRefreshing = false
        }

        do {
            let url = Self.baseURL.appendingPathComponent("api/admin/overview")
            var req = URLRequest(url: url)
            req.cachePolicy = .reloadIgnoringLocalCacheData
            let (data, response) = try await URLSession.shared.data(for: req)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                throw URLError(.badServerResponse)
            }
            let decoded = try JSONDecoder().decode(OverviewResponse.self, from: data)
            overview = decoded
            if decoded.googleAuth?.connected == true {
                UserDefaults.standard.set(true, forKey: "tk_ios_onboarding_done")
                showOnboarding = false
            }
            errorMessage = nil
        } catch {
            errorMessage = "Could not sync with TK Console server."
        }
    }

    func signInWithGoogle() {
        var comps = URLComponents(url: Self.baseURL.appendingPathComponent("api/auth/google"), resolvingAgainstBaseURL: false)!
        comps.queryItems = [
            URLQueryItem(name: "platform", value: "ios"),
            URLQueryItem(name: "scheme", value: "tkconsole"),
        ]
        guard let authURL = comps.url else { return }

        let session = ASWebAuthenticationSession(
            url: authURL,
            callbackURLScheme: "tkconsole"
        ) { [weak self] callbackURL, error in
            Task { @MainActor in
                guard let self else { return }
                self.authSession = nil
                if let error {
                    if (error as NSError).code != ASWebAuthenticationSessionError.canceledLogin.rawValue {
                        self.showToast("Google sign-in failed: \(error.localizedDescription)")
                    }
                    return
                }
                if let callbackURL {
                    self.handleOAuthCallback(url: callbackURL)
                }
            }
        }
        session.presentationContextProvider = self
        session.prefersEphemeralWebBrowserSession = false
        authSession = session
        session.start()
    }

    func handleOAuthCallback(url: URL) {
        guard url.scheme == "tkconsole" else { return }
        let comps = URLComponents(url: url, resolvingAgainstBaseURL: false)
        let status = comps?.queryItems?.first(where: { $0.name == "status" })?.value
        let email = comps?.queryItems?.first(where: { $0.name == "email" })?.value
        let message = comps?.queryItems?.first(where: { $0.name == "message" })?.value

        switch status {
        case "connected":
            UserDefaults.standard.set(true, forKey: "tk_ios_onboarding_done")
            showOnboarding = false
            showToast(email.map { "Connected Gmail: \($0)" } ?? "Google account connected!")
            Task { await loadOverview(silent: true) }
        case "not_configured":
            showToast(message ?? "Set GOOGLE_CLIENT_ID & SECRET in Vercel first.")
        case "cancelled":
            showToast("Google sign-in cancelled.")
        default:
            showToast(message ?? "Google sign-in error.")
        }
    }

    func disconnectGoogle() async {
        do {
            let url = Self.baseURL.appendingPathComponent("api/auth/google/disconnect")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            _ = try await URLSession.shared.data(for: req)
            showToast("Disconnected Google account.")
            await loadOverview(silent: true)
        } catch {
            showToast("Could not disconnect Google.")
        }
    }

    func toggleChecklistItem(_ item: DailyChecklistItem) async {
        guard !togglingIds.contains(item.id) else { return }
        togglingIds.insert(item.id)
        defer { togglingIds.remove(item.id) }

        let nextDone = !item.done
        let ok = await performAction([
            "action": "toggle_checklist_item",
            "source": item.source,
            "sourceId": item.sourceId,
            "done": nextDone,
        ])
        if ok {
            showToast(nextDone ? "Completed: \(item.title)" : "Reopened: \(item.title)")
        } else {
            showToast("Could not update task.")
        }
    }

    func toggleMilestone(projectId: String, milestone: ProjectMilestone) async {
        let key = "ms:\(projectId):\(milestone.id)"
        guard !togglingIds.contains(key) else { return }
        togglingIds.insert(key)
        defer { togglingIds.remove(key) }

        let nextDone = !milestone.done
        let ok = await performAction([
            "action": "toggle_project_milestone",
            "projectId": projectId,
            "milestoneId": milestone.id,
            "done": nextDone,
        ])
        if ok {
            showToast(nextDone ? "Milestone completed!" : "Milestone reopened")
        } else {
            showToast("Could not update milestone.")
        }
    }

    @discardableResult
    func performAction(_ payload: [String: Any]) async -> Bool {
        do {
            let url = Self.baseURL.appendingPathComponent("api/admin/actions")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = try JSONSerialization.data(withJSONObject: payload)
            let (_, response) = try await URLSession.shared.data(for: req)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return false
            }
            await loadOverview(silent: true)
            return true
        } catch {
            return false
        }
    }

    func sendChatReply(sessionId: String, message: String) async -> Bool {
        do {
            let url = Self.baseURL.appendingPathComponent("api/chat")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            let body: [String: Any] = [
                "sessionId": sessionId,
                "message": message,
                "sender": "trent",
            ]
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
            let (_, response) = try await URLSession.shared.data(for: req)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return false
            }
            await loadOverview(silent: true)
            return true
        } catch {
            return false
        }
    }

    func askTrentAI(_ prompt: String, appendToThread: Bool = true) async -> String {
        if appendToThread {
            aiMessages.append(AIMessageItem(role: "trent", text: prompt, actions: []))
        }
        isAiThinking = true
        defer { isAiThinking = false }

        do {
            let url = Self.baseURL.appendingPathComponent("api/admin/ai-assist")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            let historyPayload: [[String: String]] = aiMessages.suffix(6).map {
                ["role": $0.role, "text": $0.text]
            }
            let body: [String: Any] = [
                "mode": "assistant_command",
                "command": prompt,
                "history": historyPayload,
            ]
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
            let (data, _) = try await URLSession.shared.data(for: req)
            let decoded = try JSONDecoder().decode(AIAssistResponse.self, from: data)
            if appendToThread {
                aiMessages.append(
                    AIMessageItem(role: "ai", text: decoded.reply, actions: decoded.actionsExecuted ?? [])
                )
            }
            await loadOverview(silent: true)
            return decoded.reply
        } catch {
            let fallback = "I could not reach Google AI Studio right now. Please try again."
            if appendToThread {
                aiMessages.append(AIMessageItem(role: "ai", text: fallback, actions: []))
            }
            return fallback
        }
    }

    /// Generate a clean Gmail-style reply draft (fills the reply input box directly; never sends or chats)
    func draftReply(
        channel: String,
        senderName: String,
        context: String,
        toneHint: String = "",
        currentDraft: String = ""
    ) async -> String? {
        struct DraftResponse: Decodable {
            let ok: Bool?
            let draft: String?
        }
        do {
            let url = Self.baseURL.appendingPathComponent("api/admin/ai-assist")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            let body: [String: Any] = [
                "mode": "draft_reply",
                "channel": channel,
                "senderName": senderName,
                "context": context,
                "toneHint": toneHint,
                "currentDraft": toneHint.isEmpty ? "" : currentDraft,
            ]
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
            let (data, response) = try await URLSession.shared.data(for: req)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return nil
            }
            let decoded = try JSONDecoder().decode(DraftResponse.self, from: data)
            let cleaned = decoded.draft?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            return cleaned.isEmpty ? nil : cleaned
        } catch {
            return nil
        }
    }

    /// Transcribe recorded iOS voice note via Google AI Studio Gemini (/api/admin/transcribe)
    func transcribeAudio(fileURL: URL) async -> String? {
        do {
            let audioData = try Data(contentsOf: fileURL)
            guard audioData.count > 100 else { return nil }

            let boundary = "Boundary-\(UUID().uuidString)"
            let url = Self.baseURL.appendingPathComponent("api/admin/transcribe")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")

            var body = Data()
            body.append("--\(boundary)\r\n".data(using: .utf8)!)
            body.append("Content-Disposition: form-data; name=\"audio\"; filename=\"voice.m4a\"\r\n".data(using: .utf8)!)
            body.append("Content-Type: audio/mp4\r\n\r\n".data(using: .utf8)!)
            body.append(audioData)
            body.append("\r\n--\(boundary)--\r\n".data(using: .utf8)!)
            req.httpBody = body

            let (data, response) = try await URLSession.shared.data(for: req)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else {
                return nil
            }
            if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any],
               let transcript = json["transcript"] as? String,
               !transcript.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                return transcript.trimmingCharacters(in: .whitespacesAndNewlines)
            }
            return nil
        } catch {
            return nil
        }
    }

    /// Extract structured project fields using Google AI Studio Gemini (/api/admin/ai-assist mode=extract_project)
    func extractProjectFields(from instruction: String) async -> (reply: String, fields: [String: String]) {
        do {
            let url = Self.baseURL.appendingPathComponent("api/admin/ai-assist")
            var req = URLRequest(url: url)
            req.httpMethod = "POST"
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            let body: [String: Any] = [
                "mode": "extract_project",
                "instruction": instruction,
            ]
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
            let (data, _) = try await URLSession.shared.data(for: req)
            if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] {
                let reply = (json["reply"] as? String) ?? "Updated project details."
                let rawFields = (json["fields"] as? [String: Any]) ?? [:]
                var stringFields: [String: String] = [:]
                for (k, v) in rawFields {
                    stringFields[k] = "\(v)"
                }
                return (reply, stringFields)
            }
        } catch {}
        return ("Added details to scope.", [:])
    }

    func speakText(_ text: String) {
        if speechSynth.isSpeaking {
            speechSynth.stopSpeaking(at: .immediate)
            return
        }
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: "en-AU")
        utterance.rate = 0.51
        speechSynth.speak(utterance)
    }

    func createProject(from input: ProjectDraftInput) async -> Bool {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        let payload: [String: Any] = [
            "action": "create_project",
            "companyId": activeCompany.rawValue,
            "name": input.name.trimmingCharacters(in: .whitespacesAndNewlines),
            "clientName": input.clientName.trimmingCharacters(in: .whitespacesAndNewlines),
            "contactName": input.contactName,
            "venue": input.venue,
            "startDate": fmt.string(from: input.startDate),
            "targetEndDate": fmt.string(from: input.targetEndDate),
            "contractType": input.contractType,
            "contractValueAud": Double(input.contractValueAud) ?? 0,
            "invoicedAud": Double(input.invoicedAud) ?? 0,
            "status": input.status,
            "scopeSummary": input.scopeSummary,
            "wicketsCount": Int(input.wicketsCount) ?? 4,
            "cleggCiv": Double(input.cleggCiv) ?? 320,
            "moisturePct": Double(input.moisturePct) ?? 24,
            "cutHeightMm": Double(input.cutHeightMm) ?? 7.5,
            "visitsPlanned": Int(input.visitsPlanned) ?? 8,
            "equipmentAssigned": input.equipmentAssigned,
            "photos": input.photos,
        ]
        return await performAction(payload)
    }

    func updateProject(_ projectId: String, from input: ProjectDraftInput) async -> Bool {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        let patch: [String: Any] = [
            "name": input.name.trimmingCharacters(in: .whitespacesAndNewlines),
            "clientName": input.clientName.trimmingCharacters(in: .whitespacesAndNewlines),
            "contactName": input.contactName,
            "venue": input.venue,
            "startDate": fmt.string(from: input.startDate),
            "targetEndDate": fmt.string(from: input.targetEndDate),
            "contractType": input.contractType,
            "contractValueAud": Double(input.contractValueAud) ?? 0,
            "invoicedAud": Double(input.invoicedAud) ?? 0,
            "status": input.status,
            "scopeSummary": input.scopeSummary,
            "wicketsCount": Int(input.wicketsCount) ?? 4,
            "cleggCiv": Double(input.cleggCiv) ?? 320,
            "moisturePct": Double(input.moisturePct) ?? 24,
            "cutHeightMm": Double(input.cutHeightMm) ?? 7.5,
            "visitsPlanned": Int(input.visitsPlanned) ?? 8,
            "equipmentAssigned": input.equipmentAssigned,
            "photos": input.photos,
        ]
        let payload: [String: Any] = [
            "action": "update_project",
            "projectId": projectId,
            "patch": patch,
        ]
        return await performAction(payload)
    }
}

extension AppStore: ASWebAuthenticationPresentationContextProviding {
    nonisolated func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        MainActor.assumeIsolated {
            let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
            if let keyWindow = scenes.flatMap(\.windows).first(where: \.isKeyWindow) {
                return keyWindow
            }
            return ASPresentationAnchor()
        }
    }
}
