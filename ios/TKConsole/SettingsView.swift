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

                    if unreadEmails.isEmpty && unreadChats.isEmpty {
                        ContentUnavailableView(
                            "All Caught Up",
                            systemImage: "bell.slash",
                            description: Text("No unread messages or alerts right now.")
                        )
                    } else {
                        if !unreadEmails.isEmpty {
                            Section("Unread Emails") {
                                ForEach(unreadEmails) { email in
                                    Button {
                                        dismiss()
                                        store.activeTab = .inbox
                                    } label: {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text(email.fromName)
                                                .font(.subheadline.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                            Text(email.subject)
                                                .font(.caption)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                    }
                                }
                            }
                        }

                        if !unreadChats.isEmpty {
                            Section("Live Chats") {
                                ForEach(unreadChats) { chat in
                                    Button {
                                        dismiss()
                                        store.activeTab = .inbox
                                    } label: {
                                        VStack(alignment: .leading, spacing: 3) {
                                            Text(chat.visitorName ?? "Website Visitor")
                                                .font(.subheadline.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                            Text(chat.messages.last?.content ?? "New message")
                                                .font(.caption)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                                .lineLimit(1)
                                        }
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
}
