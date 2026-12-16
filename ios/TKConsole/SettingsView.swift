import SwiftUI

struct SettingsView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @Binding var hideBottomDock: Bool
    @State private var searchText = ""
    @State private var showLogoutConfirm = false

    private struct SettingMenuItem: Identifiable {
        let id: String
        let title: String
        let subtitle: String
        let keywords: String
        let icon: WonderIconName
        let iconBg: Color
    }

    private var accountItems: [SettingMenuItem] {
        [
            SettingMenuItem(
                id: "google",
                title: "Google & Gmail Account",
                subtitle: store.overview?.googleAuth?.connected == true
                    ? (store.overview?.googleAuth?.email ?? "Connected")
                    : "Not connected · Primary inbox sync",
                keywords: "google gmail oauth email login account sync primary",
                icon: .mail,
                iconBg: TKTheme.accentRed
            ),
            SettingMenuItem(
                id: "profile",
                title: "User Profile & Status",
                subtitle: store.overview?.trentStatus.label ?? "In Adelaide, SA",
                keywords: "user profile bio tagline contact email location status",
                icon: .chat,
                iconBg: TKTheme.accentBlue
            ),
            SettingMenuItem(
                id: "workspaces",
                title: "Workspaces",
                subtitle: store.activeCompany.name,
                keywords: "workspace company tk turf machinery 22 yards logo switch",
                icon: .folder,
                iconBg: Color(hex: 0x1F5E3B)
            ),
        ]
    }

    private var aiItems: [SettingMenuItem] {
        var base: [SettingMenuItem] = [
            SettingMenuItem(
                id: "categories",
                title: "AI Task Categories",
                subtitle: "\(store.overview?.botControls.aiCategories?.count ?? 4) active categories",
                keywords: "ai categories tags todo priority organize",
                icon: .list,
                iconBg: Color(hex: 0xD98B1C)
            ),
            SettingMenuItem(
                id: "rules",
                title: "AI Rules & Guardrails",
                subtitle: "\(store.overview?.botControls.approvedAnswers.count ?? 0) rules · \(store.overview?.botControls.blockedTopics.count ?? 0) blocked",
                keywords: "ai rules bot approved answers blocked topics guardrails control",
                icon: .star,
                iconBg: TKTheme.ink
            ),
        ]
        if !store.isRentalWorkspace {
            base.append(
                SettingMenuItem(
                    id: "suggest",
                    title: "Suggest Website Edit",
                    subtitle: "Send updates to Method & Motion",
                    keywords: "suggest edit website method motion request homepage machinery",
                    icon: .pencil,
                    iconBg: TKTheme.accentGreen
                )
            )
        }
        return base
    }

    private func matches(_ item: SettingMenuItem) -> Bool {
        let q = searchText.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if q.isEmpty { return true }
        return item.title.lowercased().contains(q)
            || item.subtitle.lowercased().contains(q)
            || item.keywords.contains(q)
    }

    var body: some View {
        NavigationStack {
            List {
                // Apple ID-style Top Profile Banner (hidden when searching)
                if searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    Section {
                        NavigationLink {
                            UserProfileSettingsView(hideBottomDock: $hideBottomDock)
                        } label: {
                            HStack(spacing: 14) {
                                BundleImageView(filename: "trent-kelly.png", contentMode: .fill)
                                    .frame(width: 56, height: 56)
                                    .clipShape(Circle())
                                    .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                                VStack(alignment: .leading, spacing: 3) {
                                    Text("Trent Kelly")
                                        .font(.headline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                    Text(store.overview?.googleAuth?.email ?? store.overview?.siteContent.contactEmail ?? "trent@tkturfservices.com.au")
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                        .lineLimit(1)
                                    Text(store.activeCompany.name)
                                        .font(.caption2.weight(.semibold))
                                        .foregroundStyle(TKTheme.accentGreen)
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                }

                let filteredAccount = accountItems.filter(matches)
                if !filteredAccount.isEmpty {
                    Section("Account & Workspace") {
                        ForEach(filteredAccount) { item in
                            NavigationLink {
                                destinationView(for: item.id)
                            } label: {
                                settingRow(item)
                            }
                        }
                    }
                }

                let filteredAI = aiItems.filter(matches)
                if !filteredAI.isEmpty {
                    Section("AI Assistant & Website") {
                        ForEach(filteredAI) { item in
                            NavigationLink {
                                destinationView(for: item.id)
                            } label: {
                                settingRow(item)
                            }
                        }
                    }
                }

                if filteredAccount.isEmpty && filteredAI.isEmpty {
                    ContentUnavailableView.search(text: searchText)
                }

                // Log Out Section at Bottom of Settings
                if searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    Section {
                        Button(role: .destructive) {
                            showLogoutConfirm = true
                        } label: {
                            HStack {
                                Spacer()
                                Label("Log Out", systemImage: "rectangle.portrait.and.arrow.right")
                                    .font(.subheadline.weight(.bold))
                                Spacer()
                            }
                            .padding(.vertical, 4)
                        }
                    } footer: {
                        Text("Sign out to switch between Demo Mode or another Google account.")
                            .font(.caption2)
                            .foregroundStyle(TKTheme.mutedInk)
                    }
                }
            }
            .listStyle(.insetGrouped)
            .scrollContentBackground(.hidden)
            .background(TKTheme.canvas)
            .contentMargins(.bottom, 40, for: .scrollContent)
            .searchable(text: $searchText, placement: .navigationBarDrawer(displayMode: .always), prompt: "Search settings, AI rules, Gmail...")
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        dismiss()
                    } label: {
                        HStack(spacing: 4) {
                            WonderIcon(name: .chevronLeft, size: 15, color: TKTheme.ink)
                            Text("Back")
                                .foregroundStyle(TKTheme.ink)
                        }
                    }
                }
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
            .confirmationDialog("Log out of TK Console?", isPresented: $showLogoutConfirm, titleVisibility: .visible) {
                Button("Log Out", role: .destructive) {
                    Task {
                        await store.logOut()
                        dismiss()
                    }
                }
            } message: {
                Text("You can sign back in with Google or continue in Demo Mode.")
            }
            .onAppear { hideBottomDock = true }
            .onDisappear { hideBottomDock = false }
        }
    }

    private func settingRow(_ item: SettingMenuItem) -> some View {
        HStack(spacing: 12) {
            WonderIcon(name: item.icon, size: 16, color: .white)
                .frame(width: 32, height: 32)
                .background(TKTheme.ink)
                .clipShape(RoundedRectangle(cornerRadius: 9, style: .continuous))
            VStack(alignment: .leading, spacing: 2) {
                Text(item.title)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(TKTheme.ink)
                Text(item.subtitle)
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(1)
            }
        }
        .padding(.vertical, 2)
    }

    @ViewBuilder
    private func destinationView(for id: String) -> some View {
        switch id {
        case "google":
            GoogleAccountSettingsView(hideBottomDock: $hideBottomDock)
        case "profile":
            UserProfileSettingsView(hideBottomDock: $hideBottomDock)
        case "workspaces":
            WorkspacesSettingsView(hideBottomDock: $hideBottomDock)
        case "categories":
            AICategoriesSettingsView(hideBottomDock: $hideBottomDock)
        case "rules":
            AIRulesSettingsView(hideBottomDock: $hideBottomDock)
        default:
            SuggestEditSettingsView(hideBottomDock: $hideBottomDock)
        }
    }
}

// MARK: - Sub-page 1: Google & Gmail Account
struct GoogleAccountSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool

    var body: some View {
        List {
            Section("Connection Status") {
                if let g = store.overview?.googleAuth, g.connected {
                    HStack(spacing: 12) {
                        WonderIcon(name: .circleCheckFilled, size: 22, color: TKTheme.accentGreen)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(g.email ?? "Connected")
                                .font(.subheadline.weight(.bold))
                            Text("Primary Important Emails · \(g.liveGmailCount ?? 0) threads synced")
                                .font(.caption)
                                .foregroundStyle(TKTheme.secondaryInk)
                        }
                    }
                    Button("Disconnect Google Account", role: .destructive) {
                        Task { await store.disconnectGoogle() }
                    }
                } else {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Not Connected")
                            .font(.subheadline.weight(.bold))
                        Text("Sign in with Google OAuth to sync Primary important emails (excludes Promotions, Social, and Spam).")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    .padding(.vertical, 2)

                    OfficialGoogleSignInButton(title: "Sign in with Google") {
                        store.signInWithGoogle()
                    }
                    .listRowInsets(EdgeInsets(top: 8, leading: 12, bottom: 8, trailing: 12))
                    .listRowBackground(Color.clear)

                    Button("View Onboarding Screen") {
                        store.reopenOnboarding()
                    }
                }
            }

            Section("Inbox Filter") {
                Label("Primary Inbox Only", systemImage: "checkmark.shield.fill")
                    .foregroundStyle(TKTheme.accentGreen)
                Text("Promotions, Social, Updates, Forums, and Spam are automatically excluded from your Inbox.")
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("Google & Gmail")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                PageAIAvatarButton(
                    title: "Gmail Sync AI",
                    subtitle: "OAuth & Primary filter settings",
                    context: "The user is viewing Google & Gmail Account settings.",
                    suggestions: ["How does Primary email filtering work?", "Summarize my unread emails"]
                )
            }
        }
        .onAppear { hideBottomDock = true }
    }
}

// MARK: - Sub-page 2: User Profile & Status
struct UserProfileSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool

    @State private var contactEmail = ""
    @State private var contactLocation = ""
    @State private var heroTagline = ""
    @State private var bio = ""
    @State private var isSaving = false

    var body: some View {
        Form {
            Section("Contact & Website Bio") {
                TextField("Contact Email", text: $contactEmail)
                    .keyboardType(.emailAddress)
                    .textInputAutocapitalization(.never)
                TextField("Location", text: $contactLocation)
                TextField("Hero Tagline", text: $heroTagline)
                TextField("Bio", text: $bio, axis: .vertical)
                    .lineLimit(3...6)
            }

            Section {
                Button(isSaving ? "Saving..." : "Save Profile Changes") {
                    Task {
                        isSaving = true
                        defer { isSaving = false }
                        let ok = await store.performAction([
                            "action": "update_site_content",
                            "contactEmail": contactEmail,
                            "contactLocation": contactLocation,
                            "heroTagline": heroTagline,
                            "bio": bio,
                        ])
                        if ok { store.showToast("Profile updated!") }
                    }
                }
                .fontWeight(.bold)
                .disabled(isSaving)
            }
        }
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("User Profile")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                PageAIAvatarButton(
                    title: "Profile AI",
                    subtitle: "Refine your bio & tagline",
                    context: "The user is editing their User Profile & website bio.",
                    suggestions: ["Polish my executive bio", "Suggest 3 short hero taglines"]
                )
            }
        }
        .onAppear {
            hideBottomDock = true
            if let sc = store.overview?.siteContent {
                contactEmail = sc.contactEmail
                contactLocation = sc.contactLocation
                heroTagline = sc.heroTagline
                bio = sc.bio
            }
        }
    }
}

// MARK: - Sub-page 3: Workspaces
struct WorkspacesSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool

    var body: some View {
        List {
            Section("Select Active Workspace") {
                ForEach(CompanyWorkspaceID.allCases) { company in
                    Button {
                        store.activeCompany = company
                        store.showToast("Switched to \(company.name)")
                    } label: {
                        HStack(spacing: 12) {
                            CompanyLogoBadge(company: company, size: 38)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(company.name)
                                    .font(.subheadline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Text(company.tagline)
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            Spacer()
                            if store.activeCompany == company {
                                WonderIcon(name: .circleCheckFilled, size: 20, color: TKTheme.accentGreen)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("Workspaces")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { hideBottomDock = true }
    }
}

// MARK: - Sub-page 4: AI Task Categories
struct AICategoriesSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var newCategory = ""

    private var categories: [String] {
        store.overview?.botControls.aiCategories ?? ["Urgent Replies", "Consultations", "Equipment Quotes", "Field Operations"]
    }

    var body: some View {
        List {
            Section("Add New Category") {
                HStack {
                    TextField("e.g. Drop-In Wickets", text: $newCategory)
                    Button("Add") {
                        let trimmed = newCategory.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !trimmed.isEmpty else { return }
                        var updated = categories
                        if !updated.contains(trimmed) { updated.append(trimmed) }
                        newCategory = ""
                        Task {
                            _ = await store.performAction([
                                "action": "update_bot_controls",
                                "aiCategories": updated,
                            ])
                            store.showToast("Category added!")
                        }
                    }
                    .fontWeight(.bold)
                    .disabled(newCategory.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }

            Section("Active Categories") {
                ForEach(categories, id: \.self) { cat in
                    HStack {
                        Text(cat)
                            .font(.subheadline.weight(.medium))
                        Spacer()
                        Button(role: .destructive) {
                            let updated = categories.filter { $0 != cat }
                            Task {
                                _ = await store.performAction([
                                    "action": "update_bot_controls",
                                    "aiCategories": updated,
                                ])
                            }
                        } label: {
                            WonderIcon(name: .trash, size: 16, color: TKTheme.accentRed)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("AI Categories")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { hideBottomDock = true }
    }
}

// MARK: - Sub-page 5: AI Bot Rules & Guardrails
struct AIRulesSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var newApproved = ""
    @State private var newBlocked = ""

    private var approved: [String] { store.overview?.botControls.approvedAnswers ?? [] }
    private var blocked: [String] { store.overview?.botControls.blockedTopics ?? [] }

    var body: some View {
        List {
            Section("Approved AI Answers") {
                HStack {
                    TextField("Add approved response rule...", text: $newApproved)
                    Button("Add") {
                        let trimmed = newApproved.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !trimmed.isEmpty else { return }
                        let updated = approved + [trimmed]
                        newApproved = ""
                        Task {
                            _ = await store.performAction([
                                "action": "update_bot_controls",
                                "approvedAnswers": updated,
                            ])
                            store.showToast("AI rule saved!")
                        }
                    }
                    .fontWeight(.bold)
                    .disabled(newApproved.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }

                ForEach(approved, id: \.self) { rule in
                    HStack(alignment: .top) {
                        Text(rule)
                            .font(.caption)
                        Spacer()
                        Button(role: .destructive) {
                            let updated = approved.filter { $0 != rule }
                            Task {
                                _ = await store.performAction([
                                    "action": "update_bot_controls",
                                    "approvedAnswers": updated,
                                ])
                            }
                        } label: {
                            WonderIcon(name: .trash, size: 15, color: TKTheme.accentRed)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }

            Section("Blocked Topics (Never Auto-Answer)") {
                HStack {
                    TextField("Add blocked topic...", text: $newBlocked)
                    Button("Add") {
                        let trimmed = newBlocked.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !trimmed.isEmpty else { return }
                        let updated = blocked + [trimmed]
                        newBlocked = ""
                        Task {
                            _ = await store.performAction([
                                "action": "update_bot_controls",
                                "blockedTopics": updated,
                            ])
                            store.showToast("Blocked topic added!")
                        }
                    }
                    .fontWeight(.bold)
                    .disabled(newBlocked.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }

                ForEach(blocked, id: \.self) { topic in
                    HStack {
                        Text(topic)
                            .font(.subheadline)
                            .foregroundStyle(TKTheme.accentRed)
                        Spacer()
                        Button(role: .destructive) {
                            let updated = blocked.filter { $0 != topic }
                            Task {
                                _ = await store.performAction([
                                    "action": "update_bot_controls",
                                    "blockedTopics": updated,
                                ])
                            }
                        } label: {
                            WonderIcon(name: .trash, size: 15, color: TKTheme.accentRed)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("AI Rules & Guardrails")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { hideBottomDock = true }
    }
}

// MARK: - Sub-page 6: Suggest Website Edit
struct SuggestEditSettingsView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var editSection = "Homepage"
    @State private var editRequestText = ""
    @State private var isSubmitting = false

    var body: some View {
        List {
            Section("New Edit Request to Method & Motion") {
                Picker("Section", selection: $editSection) {
                    ForEach(["Homepage", "About", "Machinery", "Contact"], id: \.self) { s in
                        Text(s).tag(s)
                    }
                }
                TextField("Describe the website update you want...", text: $editRequestText, axis: .vertical)
                    .lineLimit(3...5)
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
                .fontWeight(.bold)
                .disabled(editRequestText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSubmitting)
            }

            if let reqs = store.overview?.siteEditRequests, !reqs.isEmpty {
                Section("Recent Requests") {
                    ForEach(reqs) { r in
                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(r.section)
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Spacer()
                                Text(r.status.capitalized)
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(r.status == "completed" ? TKTheme.accentGreen : TKTheme.secondaryInk)
                            }
                            Text(r.request)
                                .font(.caption)
                                .foregroundStyle(TKTheme.secondaryInk)
                        }
                        .padding(.vertical, 2)
                    }
                }
            }
        }
        .listStyle(.insetGrouped)
        .scrollContentBackground(.hidden)
        .background(TKTheme.canvas)
        .navigationTitle("Suggest Website Edit")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { hideBottomDock = true }
    }
}

// MARK: - Notifications Modal with Deep-Link Navigation
struct NotificationsView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                if let ov = store.overview {
                    if store.isRentalWorkspace {
                        let dueTenants = store.workspaceProjects.filter { $0.rentStatus == "overdue" || $0.rentStatus == "due_soon" }
                        let unreadSms = store.workspaceTenantSms.filter { $0.status == "unread" }
                        let unreadEmails = store.workspaceEmails.filter { $0.status == "unread" }
                        let visits = store.workspaceBookings.filter { $0.status == "confirmed" }

                        if dueTenants.isEmpty && unreadSms.isEmpty && unreadEmails.isEmpty && visits.isEmpty {
                            ContentUnavailableView(
                                "All Caught Up",
                                systemImage: "bell.slash",
                                description: Text("All rents and tenant messages are up to date.")
                            )
                        } else {
                            if !dueTenants.isEmpty {
                                Section("Rent Due & Overdue") {
                                    ForEach(dueTenants) { tenant in
                                        let isOver = tenant.rentStatus == "overdue"
                                        Button {
                                            store.activeTab = .projects
                                            dismiss()
                                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                                store.deepLinkProjectId = tenant.id
                                            }
                                        } label: {
                                            notificationRow(
                                                color: isOver ? TKTheme.accentRed : TKTheme.accentYellow,
                                                title: "\(tenant.clientName) · $\(Int(tenant.rentAmountAud ?? 0))/\(tenant.rentPeriod ?? "wk")",
                                                subtitle: "\(tenant.venue) · \(isOver ? "Overdue" : "Due") \(tenant.nextDueDate ?? "")",
                                                action: "Open tenant →"
                                            )
                                        }
                                    }
                                }
                            }
                            if !unreadSms.isEmpty {
                                Section("Tenant Messages (SMS)") {
                                    ForEach(unreadSms) { sms in
                                        Button {
                                            store.selectedInboxChannel = .sms
                                            store.activeTab = .inbox
                                            dismiss()
                                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                                store.deepLinkTenantSms = sms
                                            }
                                        } label: {
                                            notificationRow(
                                                color: TKTheme.accentBlue,
                                                title: "\(sms.tenantName) · \(sms.property)",
                                                subtitle: sms.messages.last?.body ?? sms.phone,
                                                action: "Reply to SMS →"
                                            )
                                        }
                                    }
                                }
                            }
                            if !unreadEmails.isEmpty {
                                Section("Unread Emails") {
                                    ForEach(unreadEmails) { email in
                                        Button {
                                            store.selectedInboxChannel = .email
                                            store.activeTab = .inbox
                                            dismiss()
                                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                                store.deepLinkEmail = email
                                            }
                                        } label: {
                                            notificationRow(
                                                color: TKTheme.accentRed,
                                                title: "\(email.fromName) · \(email.subject)",
                                                subtitle: email.organization,
                                                action: "Open email →"
                                            )
                                        }
                                    }
                                }
                            }
                            if !visits.isEmpty {
                                Section("Property Calendar") {
                                    ForEach(visits) { b in
                                        Button {
                                            store.activeTab = .schedule
                                            dismiss()
                                        } label: {
                                            notificationRow(
                                                color: TKTheme.accentGreen,
                                                title: b.name,
                                                subtitle: "\(b.organization) · \(b.date) at \(b.time)",
                                                action: "View calendar →"
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    } else {
                    let unreadEmails = store.workspaceEmails.filter { $0.status == "unread" }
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
                                        dismiss()
                                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                            store.deepLinkEmail = email
                                        }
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
                                        dismiss()
                                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                            store.deepLinkChat = chat
                                        }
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
                                        dismiss()
                                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                            store.deepLinkLinkedIn = li
                                        }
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
                                        dismiss()
                                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                            store.deepLinkProjectId = proj.id
                                        }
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
