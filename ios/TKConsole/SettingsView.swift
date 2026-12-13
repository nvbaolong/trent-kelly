import SwiftUI

struct SettingsView: View {
    @Environment(AppStore.self) private var store
    @State private var editSection = "Homepage"
    @State private var editRequestText = ""
    @State private var isSubmitting = false

    var body: some View {
        NavigationStack {
            List {
                // Google / Gmail OAuth Section
                Section("Google & Gmail Account") {
                    if let g = store.overview?.googleAuth, g.connected {
                        HStack(spacing: 12) {
                            Image(systemName: "checkmark.seal.fill")
                                .font(.title2)
                                .foregroundStyle(TKTheme.accentGreen)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(g.email ?? "Connected")
                                    .font(.subheadline.weight(.bold))
                                Text("Live Gmail sync active · \(g.liveGmailCount ?? 0) threads")
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                        }

                        Button("Disconnect Google Account", role: .destructive) {
                            Task { await store.disconnectGoogle() }
                        }
                    } else {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Not Connected")
                                .font(.subheadline.weight(.bold))
                            Text("Sign in with Google OAuth to sync your real Gmail inbox and send replies.")
                                .font(.caption)
                                .foregroundStyle(TKTheme.secondaryInk)
                        }
                        .padding(.vertical, 2)

                        Button {
                            store.signInWithGoogle()
                        } label: {
                            Label("Connect with Google", systemImage: "g.circle.fill")
                                .fontWeight(.semibold)
                        }

                        Button {
                            store.reopenOnboarding()
                        } label: {
                            Label("View Onboarding Screen", systemImage: "sparkles.rectangle.stack")
                        }
                    }
                }

                // Active Workspace
                Section("Workspace") {
                    Picker("Active Company", selection: Bindable(store).activeCompany) {
                        ForEach(CompanyWorkspaceID.allCases) { company in
                            Text(company.name).tag(company)
                        }
                    }
                }

                // AI Categories
                if let cats = store.overview?.botControls.aiCategories, !cats.isEmpty {
                    Section("AI Task Categories") {
                        ForEach(cats, id: \.self) { cat in
                            Label(cat, systemImage: "tag")
                        }
                    }
                }

                // Suggest Website Edit to Method & Motion
                Section("Suggest Edit to Method & Motion") {
                    Picker("Section", selection: $editSection) {
                        ForEach(["Homepage", "About", "Machinery", "Contact"], id: \.self) { s in
                            Text(s).tag(s)
                        }
                    }
                    TextField("Describe the update you want...", text: $editRequestText, axis: .vertical)
                        .lineLimit(2...4)
                    Button(isSubmitting ? "Sending..." : "Send Edit Request") {
                        Task {
                            isSubmitting = true
                            defer { isSubmitting = false }
                            let ok = await store.performAction([
                                "action": "create_site_edit_request",
                                "section": editSection,
                                "request": editRequestText,
                            ])
                            if ok {
                                editRequestText = ""
                                store.showToast("Request sent to Method & Motion!")
                            }
                        }
                    }
                    .disabled(editRequestText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSubmitting)
                }
            }
            .scrollContentBackground(.hidden)
            .background(TKTheme.canvas)
            .contentMargins(.bottom, 96, for: .scrollContent)
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Settings AI Assistant",
                        subtitle: "AI rules, categories & Gmail sync",
                        context: "The user is on the Settings page.",
                        suggestions: [
                            "Review my AI categories & rules",
                            "Suggest better task categories",
                            "Check my Gmail sync & workspace setup",
                        ]
                    )
                }
            }
        }
    }
}

struct NotificationsView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                if let ov = store.overview {
                    let unreadEmails = ov.emails.filter { $0.status == "unread" }
                    let unreadChats = ov.conversations.filter { $0.unreadByTrent > 0 }
                    let unreadLinkedIn = ov.linkedin.filter { $0.status == "unread" }
                    let upcomingCalls = Array(ov.bookings.filter { $0.status == "confirmed" }.prefix(4))
                    let urgentTasks = ov.dailyChecklist.filter { $0.source == "custom" && !$0.done && $0.priority == "urgent" }
                    let activeMilestones = ov.projects.compactMap { proj -> (ProjectRecord, ProjectMilestone)? in
                        guard proj.status == "active", let next = proj.milestones.first(where: { !$0.done }) else { return nil }
                        return (proj, next)
                    }
                    let newQuotes = ov.quotes.filter { $0.status == "new" }
                    let pendingEdits = Array(ov.siteEditRequests.filter { $0.status == "sent" }.prefix(3))

                    let isEmpty = unreadEmails.isEmpty && unreadChats.isEmpty && unreadLinkedIn.isEmpty &&
                        upcomingCalls.isEmpty && urgentTasks.isEmpty && activeMilestones.isEmpty &&
                        newQuotes.isEmpty && pendingEdits.isEmpty

                    if isEmpty {
                        ContentUnavailableView(
                            "All Caught Up",
                            systemImage: "bell.slash",
                            description: Text("No actionable notifications right now.")
                        )
                    } else {
                        if !unreadEmails.isEmpty {
                            Section("Unread Emails") {
                                ForEach(unreadEmails) { email in
                                    Button {
                                        store.selectedInboxChannel = .email
                                        store.activeTab = .inbox
                                        store.deepLinkEmail = email
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.accentRed,
                                            title: "\(email.fromName) · \(email.subject)",
                                            subtitle: email.organization,
                                            action: "Open email thread →"
                                        )
                                    }
                                }
                            }
                        }

                        if !unreadChats.isEmpty {
                            Section("Live Website Chats") {
                                ForEach(unreadChats) { chat in
                                    Button {
                                        store.selectedInboxChannel = .chat
                                        store.activeTab = .inbox
                                        store.deepLinkChat = chat
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.accentBlue,
                                            title: chat.visitorName ?? "Website Visitor",
                                            subtitle: chat.messages.last?.content ?? "New website enquiry",
                                            action: "Reply in chat →"
                                        )
                                    }
                                }
                            }
                        }

                        if !unreadLinkedIn.isEmpty {
                            Section("LinkedIn Messages") {
                                ForEach(unreadLinkedIn) { li in
                                    Button {
                                        store.selectedInboxChannel = .linkedin
                                        store.activeTab = .inbox
                                        store.deepLinkLinkedIn = li
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.ink,
                                            title: li.senderName,
                                            subtitle: li.company,
                                            action: "Open LinkedIn →"
                                        )
                                    }
                                }
                            }
                        }

                        if !upcomingCalls.isEmpty {
                            Section("Upcoming Calls") {
                                ForEach(upcomingCalls) { b in
                                    Button {
                                        store.activeTab = .schedule
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.accentGreen,
                                            title: "Call with \(b.name)",
                                            subtitle: "\(b.organization) · \(b.date) at \(b.time)",
                                            action: "View on schedule →"
                                        )
                                    }
                                }
                            }
                        }

                        if !urgentTasks.isEmpty {
                            Section("Urgent Tasks") {
                                ForEach(urgentTasks) { task in
                                    Button {
                                        store.activeTab = .schedule
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.accentYellow,
                                            title: task.title,
                                            subtitle: task.subtitle,
                                            action: "Open urgent tasks →"
                                        )
                                    }
                                }
                            }
                        }

                        if !activeMilestones.isEmpty {
                            Section("Project Milestones") {
                                ForEach(activeMilestones, id: \.0.id) { proj, milestone in
                                    Button {
                                        if let cid = proj.companyId, let ws = CompanyWorkspaceID(rawValue: cid) {
                                            store.activeCompany = ws
                                        }
                                        store.activeTab = .projects
                                        store.deepLinkProjectId = proj.id
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.ink,
                                            title: "\(proj.name) · \(milestone.displayTitle)",
                                            subtitle: "\(proj.clientName) · Target \(milestone.dueDate ?? proj.targetEndDate)",
                                            action: "Open project detail →"
                                        )
                                    }
                                }
                            }
                        }

                        if !newQuotes.isEmpty {
                            Section("Machinery POA Quotes") {
                                ForEach(newQuotes) { q in
                                    Button {
                                        store.activeCompany = .tkMachinery
                                        store.activeTab = .projects
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.accentYellow,
                                            title: "POA Quote · \(q.organization)",
                                            subtitle: "\(q.name) · \(q.items.joined(separator: ", "))",
                                            action: "Open Machinery workspace →"
                                        )
                                    }
                                }
                            }
                        }

                        if !pendingEdits.isEmpty {
                            Section("Website Edit Requests") {
                                ForEach(pendingEdits) { req in
                                    Button {
                                        store.activeTab = .settings
                                        dismiss()
                                    } label: {
                                        notificationRow(
                                            color: TKTheme.mutedInk,
                                            title: "Edit · \(req.section)",
                                            subtitle: req.request,
                                            action: "Open Settings →"
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("Notifications")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Alerts AI Assistant",
                        subtitle: "Triage unread notifications quickly",
                        context: "The user is on the Notifications page.",
                        suggestions: [
                            "Summarize all unread alerts",
                            "Which notification is most urgent?",
                            "Draft a quick action plan",
                        ]
                    )
                }
            }
        }
    }

    private func notificationRow(color: Color, title: String, subtitle: String, action: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            RoundedRectangle(cornerRadius: 3)
                .fill(color)
                .frame(width: 4, height: 42)
            VStack(alignment: .leading, spacing: 3) {
                Text(title)
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                    .lineLimit(1)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(1)
                Text(action)
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(TKTheme.ink.opacity(0.7))
            }
        }
        .padding(.vertical, 2)
    }
}
