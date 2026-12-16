import AuthenticationServices
import AVFoundation
import Foundation
import Observation
import SwiftUI
import UIKit
import UserNotifications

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
    var showQuickAddMenu = false
    var showNewTaskSheet = false
    var showNewProjectSheet = false
    var editingProject: ProjectRecord?

    #if DEBUG
    // Visual touch indicator for recorded client walkthroughs (normalized 0...1 screen coords)
    var tourTouchNorm: CGPoint?
    var tourTouchPressed = false
    var tourTouchRipple = false
    var tourTriggerTrentVoice = false
    var tourTriggerEmailDraft: String?
    var tourTriggerEmailSend = false
    var tourTriggerHomeNextSuggestion = 0
    var tourPushBannerVisible = false
    #endif

    override init() {
        super.init()
        UNUserNotificationCenter.current().delegate = self
    }

    func requestPushPermissionIfNeeded() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in }
    }

    func handlePushDeepLink(route: String, targetId: String?) {
        showOnboarding = false
        showWorkspaceDrawer = false
        showTrentAI = false
        showNotifications = false
        showSettings = false
        showQuickAddMenu = false

        switch route.lowercased() {
        case "email":
            selectedInboxChannel = .email
            activeTab = .inbox
            let match = overview?.emails.first(where: { $0.id == targetId })
                ?? overview?.emails.first(where: { $0.status == "unread" })
                ?? overview?.emails.first
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.deepLinkEmail = match
            }
        case "chat":
            selectedInboxChannel = .chat
            activeTab = .inbox
            let match = overview?.conversations.first(where: { $0.id == targetId })
                ?? overview?.conversations.first
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.deepLinkChat = match
            }
        case "sms":
            activeCompany = .tkRentals
            selectedInboxChannel = .sms
            activeTab = .inbox
            let match = (overview?.tenantMessages ?? []).first(where: { $0.id == targetId })
                ?? (overview?.tenantMessages ?? []).first
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.deepLinkTenantSms = match
            }
        case "linkedin":
            selectedInboxChannel = .linkedin
            activeTab = .inbox
            let match = overview?.linkedin.first(where: { $0.id == targetId })
                ?? overview?.linkedin.first
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.deepLinkLinkedIn = match
            }
        case "project":
            activeTab = .projects
            let pid = targetId ?? workspaceProjects.first?.id
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.deepLinkProjectId = pid
            }
        case "schedule":
            activeTab = .schedule
        default:
            activeTab = .home
        }
    }

    // Deep-link navigation targets (used by Notifications to jump directly to exact item)
    var selectedInboxChannel: InboxChannelTab = .email
    var deepLinkEmail: EmailThread?
    var deepLinkTenantSms: TenantMessageThread?
    var pendingSmsDraft: String?
    var deepLinkChat: ConversationSession?
    var deepLinkLinkedIn: LinkedInThread?
    var deepLinkProjectId: String?

    var isRentalWorkspace: Bool {
        activeCompany == .tkRentals
    }

    func switchWorkspace(to company: CompanyWorkspaceID) {
        activeCompany = company
        deepLinkEmail = nil
        deepLinkTenantSms = nil
        deepLinkChat = nil
        deepLinkLinkedIn = nil
        deepLinkProjectId = nil
        if company == .tkRentals {
            if selectedInboxChannel != .sms && selectedInboxChannel != .email {
                selectedInboxChannel = .sms
            } else {
                selectedInboxChannel = .sms
            }
        } else if selectedInboxChannel == .sms {
            selectedInboxChannel = .email
        }
    }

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

    var workspaceEmails: [EmailThread] {
        (overview?.emails ?? []).filter { em in
            if isRentalWorkspace {
                return em.companyId == CompanyWorkspaceID.tkRentals.rawValue || em.isLiveGmail
            }
            return em.companyId != CompanyWorkspaceID.tkRentals.rawValue
        }
    }

    var workspaceTenantSms: [TenantMessageThread] {
        overview?.tenantMessages ?? []
    }

    var workspaceBookings: [BookingRecord] {
        (overview?.bookings ?? []).filter { b in
            isRentalWorkspace
                ? b.companyId == CompanyWorkspaceID.tkRentals.rawValue
                : b.companyId != CompanyWorkspaceID.tkRentals.rawValue
        }
    }

    var workspaceChecklist: [DailyChecklistItem] {
        (overview?.dailyChecklist ?? []).filter { item in
            isRentalWorkspace
                ? item.companyId == CompanyWorkspaceID.tkRentals.rawValue
                : item.companyId != CompanyWorkspaceID.tkRentals.rawValue
        }
    }

    var workspaceChecklistSummary: ChecklistSummary {
        let items = workspaceChecklist
        let total = items.count
        let done = items.filter(\.done).count
        let remaining = max(0, total - done)
        let urgent = items.filter { !$0.done && $0.priority == "urgent" }.count
        let pct = total > 0 ? Int(round(Double(done) / Double(total) * 100.0)) : 100
        return ChecklistSummary(total: total, done: done, remaining: remaining, urgentRemaining: urgent, pct: pct)
    }

    var workspaceInboxUnreadCount: Int {
        if isRentalWorkspace {
            let smsUnread = workspaceTenantSms.filter { $0.status == "unread" }.count
            let emUnread = workspaceEmails.filter { $0.status == "unread" }.count
            return smsUnread + emUnread
        }
        return overview?.counters.needsReply ?? 0
    }

    var unreadNotificationsCount: Int {
        guard let ov = overview else { return 0 }
        if isRentalWorkspace {
            let overdueOrSoon = workspaceProjects.filter { $0.rentStatus == "overdue" || $0.rentStatus == "due_soon" }.count
            let smsUnread = workspaceTenantSms.filter { $0.status == "unread" }.count
            let emUnread = workspaceEmails.filter { $0.status == "unread" }.count
            let visits = workspaceBookings.filter { $0.status == "confirmed" }.count
            return overdueOrSoon + smsUnread + emUnread + visits
        }
        let unreadEmails = workspaceEmails.filter { $0.status == "unread" }.count
        let unreadChats = ov.conversations.filter { $0.unreadByTrent > 0 }.count
        let unreadLinkedIn = ov.linkedin.filter { $0.status == "unread" }.count
        let upcomingCalls = workspaceBookings.filter { $0.status == "confirmed" }.prefix(4).count
        let urgentTasks = workspaceChecklist.filter { $0.source == "custom" && !$0.done && $0.priority == "urgent" }.count
        let activeMilestones = ov.projects.filter { $0.companyId != "tk_rentals" && $0.status == "active" && $0.milestones.contains(where: { !$0.done }) }.count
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

    #if DEBUG
    private func handleDebugNav(_ route: String) {
        withAnimation(.spring(response: 0.35, dampingFraction: 0.86)) {
            showWorkspaceDrawer = false
            showTrentAI = false
            showNotifications = false
            showNewTaskSheet = false
            showNewProjectSheet = false
            showSettings = false
            deepLinkEmail = nil
            deepLinkChat = nil
            deepLinkLinkedIn = nil
            deepLinkProjectId = nil

            switch route {
            case "onboarding":
                showOnboarding = true
            case "home":
                showOnboarding = false
                activeTab = .home
            case "drawer":
                showOnboarding = false
                activeTab = .home
                showWorkspaceDrawer = true
            case "ai":
                showOnboarding = false
                showTrentAI = true
            case "ai-ask1":
                showOnboarding = false
                showTrentAI = true
                Task {
                    _ = await self.askTrentAI("What are my top priorities today across all 3 workspaces?")
                }
            case "ai-ask2":
                showOnboarding = false
                showTrentAI = true
                Task {
                    _ = await self.askTrentAI("Which active project needs my attention first this week?")
                }
            case "notifications":
                showOnboarding = false
                activeTab = .home
                showNotifications = true
            case "inbox":
                showOnboarding = false
                selectedInboxChannel = .email
                activeTab = .inbox
            case "inbox-detail":
                showOnboarding = false
                selectedInboxChannel = .email
                activeTab = .inbox
                deepLinkEmail = overview?.emails.first
            case "sms":
                showOnboarding = false
                activeCompany = .tkRentals
                selectedInboxChannel = .sms
                activeTab = .inbox
                deepLinkTenantSms = overview?.tenantMessages?.first
            case "linkedin":
                showOnboarding = false
                selectedInboxChannel = .linkedin
                activeTab = .inbox
            case "schedule":
                showOnboarding = false
                activeTab = .schedule
            case "projects":
                showOnboarding = false
                activeTab = .projects
            case "project-detail":
                showOnboarding = false
                activeTab = .projects
                deepLinkProjectId = workspaceProjects.first?.id
            case "new-task":
                showOnboarding = false
                showNewTaskSheet = true
            case "new-project":
                showOnboarding = false
                editingProject = nil
                showNewProjectSheet = true
            case "settings":
                showOnboarding = false
                showSettings = true
            default:
                break
            }
        }
    }

    func runAutomatedDemoTour() async {
        func mark(_ name: String) {
            try? name.write(toFile: "/tmp/tk_tour_step.txt", atomically: true, encoding: .utf8)
        }
        func pause(_ seconds: Double) async {
            try? await Task.sleep(for: .seconds(seconds))
        }
        func showTap(x: CGFloat, y: CGFloat) async {
            withAnimation(.easeInOut(duration: 0.35)) {
                tourTouchNorm = CGPoint(x: x, y: y)
                tourTouchPressed = false
                tourTouchRipple = false
            }
            await pause(0.42)
            withAnimation(.easeOut(duration: 0.14)) {
                tourTouchPressed = true
            }
            withAnimation(.easeOut(duration: 0.55)) {
                tourTouchRipple = true
            }
            await pause(0.45)
            withAnimation(.easeOut(duration: 0.2)) {
                tourTouchPressed = false
            }
            await pause(0.18)
        }
        func hideTap() async {
            withAnimation(.easeOut(duration: 0.2)) {
                tourTouchNorm = nil
                tourTouchPressed = false
                tourTouchRipple = false
            }
            await pause(0.15)
        }
        func closeModals() async {
            showWorkspaceDrawer = false
            showQuickAddMenu = false
            showTrentAI = false
            showNotifications = false
            showNewTaskSheet = false
            showNewProjectSheet = false
            showSettings = false
            tourTriggerTrentVoice = false
            deepLinkEmail = nil
            deepLinkChat = nil
            deepLinkLinkedIn = nil
            deepLinkProjectId = nil
            await pause(0.75)
        }

        // 1. Onboarding -> tap "Continue in Demo Mode"
        await closeModals()
        showOnboarding = true
        await pause(1.2)
        mark("01_onboarding")
        await pause(2.0)
        await showTap(x: 0.50, y: 0.86)
        await hideTap()

        // 2. Home Dashboard
        withAnimation(.easeInOut(duration: 0.3)) {
            showOnboarding = false
            activeTab = .home
        }
        await pause(1.3)
        mark("02_home")
        await pause(1.8)

        // 2b. Tap Notifications Bell (top-right)
        await showTap(x: 0.90, y: 0.10)
        await hideTap()
        showNotifications = true
        await pause(1.3)
        mark("02b_notifications")
        await pause(2.8)
        showNotifications = false
        await pause(0.8)

        // 2c. Tap next AI Suggestion on Home
        await showTap(x: 0.78, y: 0.29)
        tourTriggerHomeNextSuggestion += 1
        await pause(1.2)

        // 2d. Tap Check/Uncheck on first Today's Task
        if let firstTodo = overview?.dailyChecklist.first(where: { !$0.done }) {
            await showTap(x: 0.89, y: 0.65)
            await hideTap()
            _ = await performAction([
                "action": "toggle_checklist_item",
                "source": firstTodo.source,
                "sourceId": firstTodo.sourceId,
                "done": true,
            ])
            showToast("Marked done ✓")
            await pause(2.0)
        }

        // 3. Tap Company Logo (top-left) -> Left Side Menu
        await showTap(x: 0.10, y: 0.10)
        await hideTap()
        withAnimation(.spring(response: 0.32, dampingFraction: 0.85)) {
            showWorkspaceDrawer = true
        }
        await pause(1.1)
        mark("03_side_menu")
        await pause(2.5)
        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
            showWorkspaceDrawer = false
        }
        await pause(0.7)

        // 4. Tap "Check now" on Home -> Open Trent AI
        await showTap(x: 0.79, y: 0.37)
        await hideTap()
        showTrentAI = true
        await pause(1.2)
        mark("04_trent_ai")
        await pause(2.2)

        // 5. Live AI Chat Demo #1 (real Gemini call)
        await showTap(x: 0.45, y: 0.92)
        await hideTap()
        _ = await askTrentAI("What are my top priorities today across all 3 workspaces?")
        await pause(1.0)
        mark("05_trent_ai_chat")
        await pause(3.2)

        // 5b. Tap Yellow Speak Button -> Show Voice Listening Modal
        await showTap(x: 0.78, y: 0.92)
        await hideTap()
        tourTriggerTrentVoice = true
        await pause(1.2)
        mark("05b_voice_modal")
        await pause(2.4)
        tourTriggerTrentVoice = false
        await pause(0.8)

        // 5c. Live AI Chat Demo #2
        _ = await askTrentAI("Which active project needs my attention first this week?")
        await pause(3.2)

        // Dismiss Trent AI cleanly
        await closeModals()

        // 6. Tap Inbox Tab on bottom dock
        await showTap(x: 0.33, y: 0.91)
        await hideTap()
        selectedInboxChannel = .email
        activeTab = .inbox
        await pause(1.2)
        mark("06_inbox")
        await pause(2.2)

        // 7. Tap First Email -> Open Email Detail & tap "Draft with AI"
        await showTap(x: 0.50, y: 0.26)
        await hideTap()
        deepLinkEmail = overview?.emails.first
        await pause(1.2)

        // Tap "Draft with AI" pill so viewer sees real draft fill directly into reply box!
        await showTap(x: 0.20, y: 0.86)
        await hideTap()
        tourTriggerEmailDraft = ""
        await pause(4.2)
        mark("07_inbox_detail")
        await pause(2.8)
        deepLinkEmail = nil
        await pause(0.7)

        // 8. Tap Schedule Tab on bottom dock
        await showTap(x: 0.51, y: 0.91)
        await hideTap()
        activeTab = .schedule
        await pause(1.2)
        mark("08_schedule")
        await pause(3.0)

        // 9. Tap Projects Tab on bottom dock
        await showTap(x: 0.70, y: 0.91)
        await hideTap()
        activeTab = .projects
        await pause(1.2)
        mark("09_projects")
        await pause(2.4)

        // 10. Tap First Project Card -> Project Detail
        await showTap(x: 0.50, y: 0.44)
        await hideTap()
        deepLinkProjectId = workspaceProjects.first?.id
        await pause(1.2)
        mark("10_project_detail")
        await pause(2.8)
        deepLinkProjectId = nil
        await pause(0.7)

        // 11. Tap "+" Quick Add button -> Show 2-Option Popover -> Tap New Project
        await showTap(x: 0.89, y: 0.91)
        await hideTap()
        withAnimation(.spring(response: 0.28, dampingFraction: 0.82)) {
            showQuickAddMenu = true
        }
        await pause(1.0)
        mark("11a_quick_add")
        await pause(1.8)
        await showTap(x: 0.65, y: 0.76)
        await hideTap()
        showQuickAddMenu = false
        editingProject = nil
        showNewProjectSheet = true
        await pause(1.2)
        mark("11_new_project")
        await pause(2.6)
        await closeModals()

        // 12. Tap "+" -> New Task
        await showTap(x: 0.89, y: 0.91)
        await hideTap()
        withAnimation(.spring(response: 0.28, dampingFraction: 0.82)) {
            showQuickAddMenu = true
        }
        await pause(0.9)
        await showTap(x: 0.65, y: 0.83)
        await hideTap()
        showQuickAddMenu = false
        showNewTaskSheet = true
        await pause(1.2)
        mark("12_new_task")
        await pause(2.6)
        await closeModals()

        // 13. Open Side Menu -> Tap Settings at Bottom -> Show Settings & Log Out
        activeTab = .home
        await pause(0.7)
        await showTap(x: 0.10, y: 0.10)
        await hideTap()
        withAnimation(.spring(response: 0.32, dampingFraction: 0.85)) {
            showWorkspaceDrawer = true
        }
        await pause(0.9)
        await showTap(x: 0.36, y: 0.91)
        await hideTap()
        showWorkspaceDrawer = false
        await pause(0.4)
        showSettings = true
        await pause(1.2)
        mark("13_settings")
        await pause(3.0)

        mark("DONE")
    }

    /// Focused Push Notification Demo Flow:
    /// Home -> Real iOS Push Notification arrives -> Tap notification -> Deep-link to Email Detail -> Tap Draft with AI -> Tap Send!
    func runPushNotificationDemo() async {
        func mark(_ name: String) {
            try? name.write(toFile: "/tmp/tk_push_step.txt", atomically: true, encoding: .utf8)
        }
        func pause(_ seconds: Double) async {
            try? await Task.sleep(for: .seconds(seconds))
        }
        func showTap(x: CGFloat, y: CGFloat) async {
            withAnimation(.easeInOut(duration: 0.35)) {
                tourTouchNorm = CGPoint(x: x, y: y)
                tourTouchPressed = false
                tourTouchRipple = false
            }
            await pause(0.45)
            withAnimation(.easeOut(duration: 0.14)) {
                tourTouchPressed = true
            }
            withAnimation(.easeOut(duration: 0.55)) {
                tourTouchRipple = true
            }
            await pause(0.45)
            withAnimation(.easeOut(duration: 0.2)) {
                tourTouchPressed = false
            }
            await pause(0.18)
        }
        func hideTap() async {
            withAnimation(.easeOut(duration: 0.2)) {
                tourTouchNorm = nil
                tourTouchPressed = false
                tourTouchRipple = false
            }
            await pause(0.15)
        }

        // 1. Start cleanly on Home
        showOnboarding = false
        showWorkspaceDrawer = false
        showTrentAI = false
        showNotifications = false
        showSettings = false
        deepLinkEmail = nil
        activeTab = .home
        await pause(2.0)

        // 2. Slide in iOS Push Notification Banner from top of screen
        withAnimation(.spring(response: 0.42, dampingFraction: 0.82)) {
            tourPushBannerVisible = true
        }
        await pause(1.2)
        mark("push_01_banner")
        await pause(2.0)

        // 3. Visible touch dot taps the iOS Push Notification banner at the top of the screen
        await showTap(x: 0.50, y: 0.12)
        withAnimation(.easeIn(duration: 0.22)) {
            tourPushBannerVisible = false
        }
        await hideTap()

        // 4. Deep-link straight to the exact Email Detail (Lachlan Reid)
        handlePushDeepLink(route: "email", targetId: overview?.emails.first?.id)
        await pause(1.8)
        mark("push_02_email_opened")
        await pause(1.5)

        // 5. Visible touch dot taps "Draft with AI" pill
        await showTap(x: 0.21, y: 0.85)
        await hideTap()
        tourTriggerEmailDraft = ""
        await pause(4.5)
        mark("push_03_ai_draft_filled")
        await pause(2.2)

        // 6. Visible touch dot taps "Send" button -> executes the reply action live!
        await showTap(x: 0.91, y: 0.91)
        await hideTap()
        tourTriggerEmailSend = true
        await pause(2.8)
        mark("push_04_sent")
        await pause(2.5)

        mark("DONE")
    }
    #endif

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

        #if DEBUG
        if url.host == "nav" {
            let route = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
            handleDebugNav(route)
            return
        }
        #endif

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
                "companyId": activeCompany.rawValue,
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

    func markRentPaid(projectId: String) async -> Bool {
        let key = "rent:\(projectId)"
        guard !togglingIds.contains(key) else { return false }
        togglingIds.insert(key)
        defer { togglingIds.remove(key) }
        let ok = await performAction([
            "action": "mark_rent_paid",
            "projectId": projectId,
        ])
        if ok {
            showToast("Rent marked Paid · Next due date advanced ✓")
        } else {
            showToast("Could not update rent status.")
        }
        return ok
    }

    func createProject(from input: ProjectDraftInput) async -> Bool {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        let rentVal = Double(input.rentAmountAud) ?? 580
        let address = input.venue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            ? input.name.trimmingCharacters(in: .whitespacesAndNewlines)
            : input.venue.trimmingCharacters(in: .whitespacesAndNewlines)
        let projectName = isRentalWorkspace ? address : input.name.trimmingCharacters(in: .whitespacesAndNewlines)
        var payload: [String: Any] = [
            "action": "create_project",
            "companyId": activeCompany.rawValue,
            "name": projectName,
            "clientName": input.clientName.trimmingCharacters(in: .whitespacesAndNewlines),
            "contactName": input.contactName,
            "venue": isRentalWorkspace ? address : input.venue,
            "startDate": fmt.string(from: input.startDate),
            "targetEndDate": fmt.string(from: input.targetEndDate),
            "contractType": isRentalWorkspace ? "Fixed Contract" : input.contractType,
            "contractValueAud": isRentalWorkspace ? (rentVal * 52) : (Double(input.contractValueAud) ?? 0),
            "invoicedAud": Double(input.invoicedAud) ?? 0,
            "status": isRentalWorkspace ? "active" : input.status,
            "scopeSummary": input.scopeSummary,
            "wicketsCount": Int(input.wicketsCount) ?? 4,
            "cleggCiv": Double(input.cleggCiv) ?? 320,
            "moisturePct": Double(input.moisturePct) ?? 24,
            "cutHeightMm": Double(input.cutHeightMm) ?? 7.5,
            "visitsPlanned": Int(input.visitsPlanned) ?? 8,
            "equipmentAssigned": input.equipmentAssigned,
            "photos": input.photos,
        ]
        if isRentalWorkspace {
            payload["rentAmountAud"] = rentVal
            payload["rentPeriod"] = input.rentPeriod
            payload["nextDueDate"] = fmt.string(from: input.nextDueDate)
            payload["rentStatus"] = input.rentStatus
            payload["bondAud"] = Double(input.bondAud) ?? (rentVal * 4)
        }
        return await performAction(payload)
    }

    func updateProject(_ projectId: String, from input: ProjectDraftInput) async -> Bool {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        let rentVal = Double(input.rentAmountAud) ?? 580
        let address = input.venue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            ? input.name.trimmingCharacters(in: .whitespacesAndNewlines)
            : input.venue.trimmingCharacters(in: .whitespacesAndNewlines)
        var patch: [String: Any] = [
            "name": isRentalWorkspace ? address : input.name.trimmingCharacters(in: .whitespacesAndNewlines),
            "clientName": input.clientName.trimmingCharacters(in: .whitespacesAndNewlines),
            "contactName": input.contactName,
            "venue": isRentalWorkspace ? address : input.venue,
            "startDate": fmt.string(from: input.startDate),
            "targetEndDate": fmt.string(from: input.targetEndDate),
            "contractType": isRentalWorkspace ? "Fixed Contract" : input.contractType,
            "contractValueAud": isRentalWorkspace ? (rentVal * 52) : (Double(input.contractValueAud) ?? 0),
            "invoicedAud": Double(input.invoicedAud) ?? 0,
            "status": isRentalWorkspace ? "active" : input.status,
            "scopeSummary": input.scopeSummary,
            "wicketsCount": Int(input.wicketsCount) ?? 4,
            "cleggCiv": Double(input.cleggCiv) ?? 320,
            "moisturePct": Double(input.moisturePct) ?? 24,
            "cutHeightMm": Double(input.cutHeightMm) ?? 7.5,
            "visitsPlanned": Int(input.visitsPlanned) ?? 8,
            "equipmentAssigned": input.equipmentAssigned,
            "photos": input.photos,
        ]
        if isRentalWorkspace {
            patch["rentAmountAud"] = rentVal
            patch["rentPeriod"] = input.rentPeriod
            patch["nextDueDate"] = fmt.string(from: input.nextDueDate)
            patch["rentStatus"] = input.rentStatus
            patch["bondAud"] = Double(input.bondAud) ?? (rentVal * 4)
        }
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

extension AppStore: UNUserNotificationCenterDelegate {
    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound, .badge]
    }

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse
    ) async {
        let userInfo = response.notification.request.content.userInfo
        let route = (userInfo["route"] as? String) ?? "email"
        let targetId = userInfo["threadId"] as? String ?? userInfo["targetId"] as? String
        await MainActor.run {
            self.handlePushDeepLink(route: route, targetId: targetId)
        }
    }
}
