import SwiftUI
import UIKit

struct InboxView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            VStack(spacing: 12) {
                HStack(spacing: 10) {
                    Button {
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                            store.showWorkspaceDrawer = true
                        }
                    } label: {
                        CompanyLogoBadge(company: store.activeCompany, size: 34)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Switch Workspace")

                    Text("Inbox")
                        .font(.title2.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    Spacer()
                    if let email = store.overview?.googleAuth?.email, store.overview?.googleAuth?.connected == true {
                        Label(email, systemImage: "checkmark.seal.fill")
                            .font(.caption2.weight(.semibold))
                            .foregroundStyle(TKTheme.accentGreen)
                            .lineLimit(1)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(TKTheme.accentGreenSoft)
                            .clipShape(Capsule())
                    }
                    PageAIAvatarButton(
                        title: "Inbox AI Assistant",
                        subtitle: store.isRentalWorkspace
                            ? "Tenant messages & rental emails"
                            : "Summarize important emails & prioritize replies",
                        context: store.isRentalWorkspace
                            ? "The user is on the Kelly Rentals Inbox page (Tenant SMS messages & rental emails only — no website)."
                            : "The user is on the Inbox page (Primary important emails, Live Chats, and LinkedIn).",
                        suggestions: store.isRentalWorkspace
                            ? [
                                "Which tenant messages need a reply today?",
                                "Summarize overdue rent or repair requests",
                                "Any lease renewals waiting in Email?",
                            ]
                            : [
                                "Summarize which emails need my attention first",
                                "List all urgent unread messages today",
                                "Group my inbox by client priority",
                            ]
                    )
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)

                // Channel Pill Tabs: Rentals = Messages (SMS) + Email ONLY; Turf = Chat + Email + LinkedIn
                let visibleTabs: [InboxChannelTab] = store.isRentalWorkspace
                    ? [.sms, .email]
                    : [.chat, .email, .linkedin]
                HStack(spacing: 8) {
                    ForEach(visibleTabs) { tab in
                        let isSelected = store.selectedInboxChannel == tab
                        let unread = unreadCount(for: tab)
                        Button {
                            withAnimation(.spring(response: 0.25, dampingFraction: 0.85)) {
                                store.selectedInboxChannel = tab
                            }
                        } label: {
                            HStack(spacing: 6) {
                                Text(tab.rawValue)
                                    .font(.caption.weight(.bold))
                                if unread > 0 {
                                    Text("\(unread)")
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundStyle(.white)
                                        .padding(.horizontal, 6)
                                        .padding(.vertical, 2)
                                        .background(TKTheme.accentRed)
                                        .clipShape(Capsule())
                                }
                            }
                            .foregroundStyle(isSelected ? .white : TKTheme.secondaryInk)
                            .padding(.horizontal, 14)
                            .frame(height: 36)
                            .background(isSelected ? TKTheme.ink : TKTheme.surface)
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                    Spacer()
                }
                .padding(.horizontal, 16)

                ScrollView {
                    LazyVStack(spacing: 10) {
                        if let ov = store.overview {
                            switch store.selectedInboxChannel {
                            case .sms:
                                ForEach(store.workspaceTenantSms) { thread in
                                    NavigationLink {
                                        TenantSmsDetailView(thread: thread, hideBottomDock: $hideBottomDock)
                                    } label: {
                                        smsRow(thread)
                                    }
                                    .buttonStyle(.plain)
                                }
                            case .email:
                                ForEach(store.workspaceEmails) { thread in
                                    NavigationLink {
                                        EmailThreadDetailView(thread: thread, hideBottomDock: $hideBottomDock)
                                    } label: {
                                        emailRow(thread)
                                    }
                                    .buttonStyle(.plain)
                                }
                            case .chat:
                                ForEach(ov.conversations) { session in
                                    NavigationLink {
                                        ChatThreadDetailView(session: session, hideBottomDock: $hideBottomDock)
                                    } label: {
                                        chatRow(session)
                                    }
                                    .buttonStyle(.plain)
                                }
                            case .linkedin:
                                ForEach(ov.linkedin) { thread in
                                    NavigationLink {
                                        LinkedInThreadDetailView(thread: thread, hideBottomDock: $hideBottomDock)
                                    } label: {
                                        linkedinRow(thread)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }
                    }
                    .padding(.horizontal, 16)
                    .padding(.bottom, 108)
                }
                .refreshable {
                    await store.loadOverview(silent: true)
                }
            }
            .background(TKTheme.canvas)
            .navigationBarHidden(true)
            .navigationDestination(item: $bindableStore.deepLinkEmail) { thread in
                EmailThreadDetailView(thread: thread, hideBottomDock: $hideBottomDock)
            }
            .navigationDestination(item: $bindableStore.deepLinkTenantSms) { thread in
                TenantSmsDetailView(thread: thread, hideBottomDock: $hideBottomDock)
            }
            .navigationDestination(item: $bindableStore.deepLinkChat) { session in
                ChatThreadDetailView(session: session, hideBottomDock: $hideBottomDock)
            }
            .navigationDestination(item: $bindableStore.deepLinkLinkedIn) { thread in
                LinkedInThreadDetailView(thread: thread, hideBottomDock: $hideBottomDock)
            }
            .onAppear { hideBottomDock = false }
        }
    }

    private func unreadCount(for tab: InboxChannelTab) -> Int {
        guard let ov = store.overview else { return 0 }
        switch tab {
        case .sms: return store.workspaceTenantSms.filter { $0.status == "unread" }.count
        case .chat: return ov.conversations.filter { $0.unreadByTrent > 0 }.count
        case .email: return store.workspaceEmails.filter { $0.status == "unread" }.count
        case .linkedin: return ov.linkedin.filter { $0.status == "unread" }.count
        }
    }

    private func smsRow(_ thread: TenantMessageThread) -> some View {
        let initial = String(thread.tenantName.prefix(1)).uppercased()
        let isUnread = thread.status == "unread"
        return HStack(alignment: .top, spacing: 12) {
            ZStack(alignment: .topTrailing) {
                Text(initial)
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(isUnread ? .white : TKTheme.ink)
                    .frame(width: 40, height: 40)
                    .background(isUnread ? TKTheme.ink : TKTheme.surfaceSoft)
                    .clipShape(Circle())
                if isUnread {
                    Circle()
                        .fill(TKTheme.accentRed)
                        .frame(width: 10, height: 10)
                        .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                }
            }

            VStack(alignment: .leading, spacing: 3) {
                HStack(spacing: 6) {
                    Text(thread.tenantName)
                        .font(.subheadline.weight(isUnread ? .bold : .semibold))
                        .foregroundStyle(TKTheme.ink)
                        .lineLimit(1)
                    Spacer()
                    WonderIcon(name: .chevronRight, size: 13, color: TKTheme.mutedInk)
                }
                Text(thread.property)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(TKTheme.ink)
                    .lineLimit(1)
                Text(thread.messages.last?.body ?? thread.phone)
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(2)
            }
        }
        .tkCard(cornerRadius: 20, padding: 14)
    }

    private func emailRow(_ thread: EmailThread) -> some View {
        let initial = String(thread.fromName.prefix(1)).uppercased()
        return HStack(alignment: .top, spacing: 12) {
            ZStack(alignment: .topTrailing) {
                Text(initial)
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(thread.status == "unread" ? .white : TKTheme.ink)
                    .frame(width: 40, height: 40)
                    .background(thread.status == "unread" ? TKTheme.ink : TKTheme.surfaceSoft)
                    .clipShape(Circle())
                if thread.status == "unread" {
                    Circle()
                        .fill(TKTheme.accentRed)
                        .frame(width: 10, height: 10)
                        .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                }
            }

            VStack(alignment: .leading, spacing: 3) {
                HStack(spacing: 6) {
                    Text(thread.fromName)
                        .font(.subheadline.weight(thread.status == "unread" ? .bold : .semibold))
                        .foregroundStyle(TKTheme.ink)
                        .lineLimit(1)
                    if thread.isLiveGmail {
                        Text("Gmail")
                            .font(.system(size: 9, weight: .bold))
                            .foregroundStyle(TKTheme.accentBlue)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(TKTheme.accentBlueSoft)
                            .clipShape(Capsule())
                    }
                    Spacer()
                    WonderIcon(name: .chevronRight, size: 13, color: TKTheme.mutedInk)
                }
                Text(thread.subject)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(TKTheme.ink)
                    .lineLimit(1)
                Text(thread.messages.last?.body ?? thread.organization)
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(2)
            }
        }
        .tkCard(cornerRadius: 20, padding: 14)
    }

    private func chatRow(_ session: ConversationSession) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Circle()
                .fill(session.unreadByTrent > 0 ? TKTheme.accentRed : Color.clear)
                .frame(width: 8, height: 8)
                .padding(.top, 7)

            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(session.visitorName ?? "Website Visitor")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.caption2)
                        .foregroundStyle(TKTheme.mutedInk)
                }
                Text(session.messages.last?.content ?? "Website chat")
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(2)
            }
        }
        .tkCard(cornerRadius: 20, padding: 14)
    }

    private func linkedinRow(_ thread: LinkedInThread) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Circle()
                .fill(thread.status == "unread" ? TKTheme.accentRed : Color.clear)
                .frame(width: 8, height: 8)
                .padding(.top, 7)

            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text(thread.senderName)
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.caption2)
                        .foregroundStyle(TKTheme.mutedInk)
                }
                Text(thread.company)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(TKTheme.secondaryInk)
                Text(thread.messages.last?.body ?? "")
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .lineLimit(2)
            }
        }
        .tkCard(cornerRadius: 20, padding: 14)
    }
}

struct TenantSmsDetailView: View {
    @Environment(AppStore.self) private var store
    let thread: TenantMessageThread
    @Binding var hideBottomDock: Bool

    @State private var draftText = ""
    @State private var isDrafting = false
    @State private var isSending = false

    private var liveThread: TenantMessageThread {
        store.workspaceTenantSms.first(where: { $0.id == thread.id }) ?? thread
    }

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(liveThread.property)
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text("\(liveThread.tenantName) · \(liveThread.phone)")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    .padding(.bottom, 4)

                    ForEach(liveThread.messages) { msg in
                        let isTrent = msg.sender == "trent"
                        HStack {
                            if isTrent { Spacer(minLength: 36) }
                            VStack(alignment: .leading, spacing: 4) {
                                Text(isTrent ? "You" : liveThread.tenantName)
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(isTrent ? Color.white.opacity(0.75) : TKTheme.secondaryInk)
                                Text(msg.body)
                                    .font(.subheadline)
                                    .foregroundStyle(isTrent ? .white : TKTheme.ink)
                            }
                            .padding(13)
                            .background(isTrent ? TKTheme.ink : TKTheme.surface)
                            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                            if !isTrent { Spacer(minLength: 36) }
                        }
                    }
                }
                .padding(16)
            }

            GmailReplyComposer(
                recipientName: liveThread.tenantName,
                placeholder: "Text \(liveThread.tenantName)...",
                draftText: $draftText,
                isDrafting: isDrafting,
                isSending: isSending,
                onDraft: { toneHint in
                    Task { await draftWithAI(toneHint: toneHint) }
                },
                onSend: {
                    Task { await sendReply() }
                }
            )
        }
        .background(TKTheme.canvas)
        .navigationTitle(liveThread.tenantName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        let nextDone = liveThread.status != "replied"
                        Task {
                            _ = await store.performAction([
                                "action": "toggle_checklist_item",
                                "source": "sms",
                                "sourceId": liveThread.id,
                                "done": nextDone,
                            ])
                            store.showToast(nextDone ? "Marked as done" : "Marked unread")
                        }
                    } label: {
                        Label(
                            liveThread.status == "replied" ? "Mark Unread" : "Mark as Done",
                            systemImage: liveThread.status == "replied" ? "message.badge" : "checkmark.circle"
                        )
                    }
                    if !draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        Button(role: .destructive) {
                            draftText = ""
                            store.showToast("Draft discarded")
                        } label: {
                            Label("Discard Draft", systemImage: "trash")
                        }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 32, height: 32)
                }
            }

            if #available(iOS 26.0, *) {
                ToolbarSpacer(.fixed, placement: .topBarTrailing)
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Tenant SMS AI",
                        subtitle: "\(liveThread.tenantName) · \(liveThread.property)",
                        context: "SMS thread with tenant \(liveThread.tenantName) at \(liveThread.property).",
                        suggestions: [
                            "Summarize what this tenant needs",
                            "Check if we should book a tradesperson",
                            "Check rent status for this tenant",
                        ]
                    )
                }
                .sharedBackgroundVisibility(.hidden)
            } else {
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Tenant SMS AI",
                        subtitle: "\(liveThread.tenantName) · \(liveThread.property)",
                        context: "SMS thread with tenant \(liveThread.tenantName) at \(liveThread.property).",
                        suggestions: [
                            "Summarize what this tenant needs",
                            "Check if we should book a tradesperson",
                            "Check rent status for this tenant",
                        ]
                    )
                }
            }
        }
        .onAppear {
            hideBottomDock = true
            if let prefill = store.pendingSmsDraft, !prefill.isEmpty {
                draftText = prefill
                store.pendingSmsDraft = nil
            }
        }
    }

    private func draftWithAI(toneHint: String) async {
        isDrafting = true
        defer { isDrafting = false }
        let lastBody = liveThread.messages.last?.body ?? ""
        if let draft = await store.draftReply(
            channel: "sms",
            senderName: liveThread.tenantName,
            context: "Property: \(liveThread.property)\nLatest SMS from tenant \(liveThread.tenantName): \(lastBody)",
            toneHint: toneHint,
            currentDraft: draftText
        ) {
            draftText = draft
        } else {
            store.showToast("Couldn't draft SMS right now.")
        }
    }

    private func sendReply() async {
        let trimmed = draftText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        isSending = true
        defer { isSending = false }
        let ok = await store.performAction([
            "action": "reply_tenant_sms",
            "threadId": thread.id,
            "body": trimmed,
        ])
        if ok {
            draftText = ""
            store.showToast("SMS sent!")
        } else {
            store.showToast("Failed to send SMS.")
        }
    }
}

struct EmailThreadDetailView: View {
    @Environment(AppStore.self) private var store
    let thread: EmailThread
    @Binding var hideBottomDock: Bool

    @State private var draftText = ""
    @State private var isDrafting = false
    @State private var isSending = false

    private var liveThread: EmailThread {
        store.overview?.emails.first(where: { $0.id == thread.id }) ?? thread
    }

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(liveThread.subject)
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text("\(liveThread.fromName) · \(liveThread.fromEmail)")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    .padding(.bottom, 6)

                    ForEach(liveThread.messages) { msg in
                        let isTrent = msg.sender == "trent"
                        VStack(alignment: .leading, spacing: 6) {
                            HStack {
                                Text(isTrent ? "You" : liveThread.fromName)
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(isTrent ? TKTheme.accentGreen : TKTheme.ink)
                                Spacer()
                            }
                            Text(msg.body)
                                .font(.subheadline)
                                .foregroundStyle(TKTheme.ink)
                        }
                        .tkCard(cornerRadius: 18, padding: 14)
                    }
                }
                .padding(16)
            }

            // Gmail-style Reply Composer (fills the input box only; user reviews & presses Send)
            GmailReplyComposer(
                recipientName: liveThread.fromName,
                placeholder: "Reply to \(liveThread.fromName)...",
                draftText: $draftText,
                isDrafting: isDrafting,
                isSending: isSending,
                onDraft: { toneHint in
                    Task { await draftWithAI(toneHint: toneHint) }
                },
                onSend: {
                    Task { await sendReply() }
                }
            )
        }
        .background(TKTheme.canvas)
        .navigationTitle(liveThread.fromName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        let nextDone = liveThread.status != "replied"
                        Task {
                            _ = await store.performAction([
                                "action": "toggle_checklist_item",
                                "source": "email",
                                "sourceId": liveThread.id,
                                "done": nextDone,
                            ])
                            store.showToast(nextDone ? "Marked as done" : "Marked unread")
                        }
                    } label: {
                        Label(
                            liveThread.status == "replied" ? "Mark Unread" : "Mark as Done",
                            systemImage: liveThread.status == "replied" ? "envelope.badge" : "checkmark.circle"
                        )
                    }
                    if !draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        Button(role: .destructive) {
                            draftText = ""
                            store.showToast("Draft discarded")
                        } label: {
                            Label("Discard Draft", systemImage: "trash")
                        }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 32, height: 32)
                }
            }

            if #available(iOS 26.0, *) {
                ToolbarSpacer(.fixed, placement: .topBarTrailing)
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Thread AI Assistant",
                        subtitle: liveThread.subject,
                        context: "Email thread from \(liveThread.fromName) about '\(liveThread.subject)'.",
                        suggestions: [
                            "Summarize this email thread in 3 bullets",
                            "Extract action items & dates mentioned",
                            "What should I check before replying?",
                        ]
                    )
                }
                .sharedBackgroundVisibility(.hidden)
            } else {
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Thread AI Assistant",
                        subtitle: liveThread.subject,
                        context: "Email thread from \(liveThread.fromName) about '\(liveThread.subject)'.",
                        suggestions: [
                            "Summarize this email thread in 3 bullets",
                            "Extract action items & dates mentioned",
                            "What should I check before replying?",
                        ]
                    )
                }
            }
        }
        .onAppear { hideBottomDock = true }
        #if DEBUG
        .onChange(of: store.tourTriggerEmailDraft) { _, hint in
            guard let hint else { return }
            store.tourTriggerEmailDraft = nil
            Task { await draftWithAI(toneHint: hint) }
        }
        .onChange(of: store.tourTriggerEmailSend) { _, shouldSend in
            guard shouldSend else { return }
            store.tourTriggerEmailSend = false
            Task { await sendReply() }
        }
        #endif
    }

    private func draftWithAI(toneHint: String) async {
        isDrafting = true
        defer { isDrafting = false }
        let lastBody = liveThread.messages.last?.body ?? liveThread.subject
        let context = "Subject: \(liveThread.subject)\nLatest message from \(liveThread.fromName): \(lastBody)"
        if let draft = await store.draftReply(
            channel: "email",
            senderName: liveThread.fromName,
            context: context,
            toneHint: toneHint,
            currentDraft: draftText
        ) {
            draftText = draft
        } else {
            store.showToast("Couldn't draft reply right now.")
        }
    }

    private func sendReply() async {
        let trimmed = draftText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        isSending = true
        defer { isSending = false }
        let ok = await store.performAction([
            "action": "reply_email",
            "threadId": thread.id,
            "body": trimmed,
        ])
        if ok {
            draftText = ""
            store.showToast(thread.isLiveGmail ? "Sent via Gmail!" : "Reply sent!")
        } else {
            store.showToast("Failed to send reply.")
        }
    }
}

struct ChatThreadDetailView: View {
    @Environment(AppStore.self) private var store
    let session: ConversationSession
    @Binding var hideBottomDock: Bool
    @State private var replyText = ""
    @State private var isDrafting = false
    @State private var isSending = false

    private var liveSession: ConversationSession {
        store.overview?.conversations.first(where: { $0.id == session.id }) ?? session
    }

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(spacing: 10) {
                    ForEach(liveSession.messages) { msg in
                        let isUser = msg.role == "user"
                        HStack {
                            if !isUser { Spacer(minLength: 40) }
                            Text(msg.content)
                                .font(.subheadline)
                                .foregroundStyle(isUser ? TKTheme.ink : .white)
                                .padding(12)
                                .background(isUser ? TKTheme.surface : TKTheme.ink)
                                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                            if isUser { Spacer(minLength: 40) }
                        }
                    }
                }
                .padding(16)
            }

            GmailReplyComposer(
                recipientName: liveSession.visitorName ?? "Website Visitor",
                placeholder: "Reply to \(liveSession.visitorName ?? "visitor")...",
                draftText: $replyText,
                isDrafting: isDrafting,
                isSending: isSending,
                onDraft: { toneHint in
                    Task { await draftWithAI(toneHint: toneHint) }
                },
                onSend: {
                    Task { await sendReply() }
                }
            )
        }
        .background(TKTheme.canvas)
        .navigationTitle(liveSession.visitorName ?? "Live Chat")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        let nextDone = liveSession.unreadByTrent > 0
                        Task {
                            _ = await store.performAction([
                                "action": "toggle_checklist_item",
                                "source": "chat",
                                "sourceId": liveSession.id,
                                "done": nextDone,
                            ])
                            store.showToast(nextDone ? "Marked as done" : "Marked unread")
                        }
                    } label: {
                        Label(
                            liveSession.unreadByTrent == 0 ? "Mark Unread" : "Mark as Done",
                            systemImage: liveSession.unreadByTrent == 0 ? "bubble.left.and.exclamationmark.bubble.right" : "checkmark.circle"
                        )
                    }
                    if !replyText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        Button(role: .destructive) {
                            replyText = ""
                            store.showToast("Draft discarded")
                        } label: {
                            Label("Discard Draft", systemImage: "trash")
                        }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 32, height: 32)
                }
            }

            if #available(iOS 26.0, *) {
                ToolbarSpacer(.fixed, placement: .topBarTrailing)
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Chat AI Assistant",
                        subtitle: liveSession.visitorName ?? "Website Visitor",
                        context: "Website live chat with \(liveSession.visitorName ?? "Website Visitor").",
                        suggestions: [
                            "Summarize what this visitor is asking for",
                            "Should I offer a consultation call?",
                            "What turf details should I ask next?",
                        ]
                    )
                }
                .sharedBackgroundVisibility(.hidden)
            } else {
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "Chat AI Assistant",
                        subtitle: liveSession.visitorName ?? "Website Visitor",
                        context: "Website live chat with \(liveSession.visitorName ?? "Website Visitor").",
                        suggestions: [
                            "Summarize what this visitor is asking for",
                            "Should I offer a consultation call?",
                            "What turf details should I ask next?",
                        ]
                    )
                }
            }
        }
        .onAppear { hideBottomDock = true }
        #if DEBUG
        .onChange(of: store.tourTriggerEmailDraft) { _, hint in
            guard let hint else { return }
            store.tourTriggerEmailDraft = nil
            Task { await draftWithAI(toneHint: hint) }
        }
        .onChange(of: store.tourTriggerEmailSend) { _, shouldSend in
            guard shouldSend else { return }
            store.tourTriggerEmailSend = false
            Task { await sendReply() }
        }
        #endif
    }

    private func draftWithAI(toneHint: String) async {
        isDrafting = true
        defer { isDrafting = false }
        let lastMsg = liveSession.messages.last(where: { $0.role == "user" })?.content
            ?? liveSession.messages.last?.content ?? ""
        if let draft = await store.draftReply(
            channel: "chat",
            senderName: liveSession.visitorName ?? "there",
            context: lastMsg,
            toneHint: toneHint,
            currentDraft: replyText
        ) {
            replyText = draft
        } else {
            store.showToast("Couldn't draft reply right now.")
        }
    }

    private func sendReply() async {
        let msg = replyText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !msg.isEmpty else { return }
        isSending = true
        defer { isSending = false }
        if await store.sendChatReply(sessionId: session.id, message: msg) {
            replyText = ""
            store.showToast("Message sent!")
        } else {
            store.showToast("Failed to send message.")
        }
    }
}

struct LinkedInThreadDetailView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.openURL) private var openURL
    let thread: LinkedInThread
    @Binding var hideBottomDock: Bool
    @State private var replyText = ""
    @State private var isDrafting = false
    @State private var isSending = false

    private var liveThread: LinkedInThread {
        store.overview?.linkedin.first(where: { $0.id == thread.id }) ?? thread
    }

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 10) {
                    ForEach(liveThread.messages) { msg in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(msg.sender == "trent" ? "You" : thread.senderName)
                                .font(.caption.weight(.bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            Text(msg.body)
                                .font(.subheadline)
                                .foregroundStyle(TKTheme.ink)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .tkCard(cornerRadius: 18, padding: 14)
                    }
                }
                .padding(16)
            }

            GmailReplyComposer(
                recipientName: liveThread.senderName,
                placeholder: "Write reply to copy for LinkedIn...",
                draftText: $replyText,
                isDrafting: isDrafting,
                isSending: isSending,
                isLinkedIn: true,
                onDraft: { toneHint in
                    Task { await draftWithAI(toneHint: toneHint) }
                },
                onSend: {
                    copyAndOpenLinkedIn()
                }
            )
        }
        .background(TKTheme.canvas)
        .navigationTitle(liveThread.senderName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {
                        let nextDone = liveThread.status != "replied"
                        Task {
                            _ = await store.performAction([
                                "action": "toggle_checklist_item",
                                "source": "linkedin",
                                "sourceId": liveThread.id,
                                "done": nextDone,
                            ])
                            store.showToast(nextDone ? "Marked as done" : "Marked unread")
                        }
                    } label: {
                        Label(
                            liveThread.status == "replied" ? "Mark Unread" : "Mark as Done",
                            systemImage: liveThread.status == "replied" ? "arrow.uturn.backward.circle" : "checkmark.circle"
                        )
                    }
                    if !replyText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        Button(role: .destructive) {
                            replyText = ""
                            store.showToast("Draft discarded")
                        } label: {
                            Label("Discard Draft", systemImage: "trash")
                        }
                    }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 32, height: 32)
                }
            }

            if #available(iOS 26.0, *) {
                ToolbarSpacer(.fixed, placement: .topBarTrailing)
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "LinkedIn AI Assistant",
                        subtitle: "\(liveThread.senderName) · \(liveThread.company)",
                        context: "LinkedIn thread with \(liveThread.senderName) from \(liveThread.company).",
                        suggestions: [
                            "Summarize this LinkedIn conversation",
                            "Extract next steps & opportunities",
                            "Suggest a follow-up question",
                        ]
                    )
                }
                .sharedBackgroundVisibility(.hidden)
            } else {
                ToolbarItem(placement: .topBarTrailing) {
                    PageAIAvatarButton(
                        title: "LinkedIn AI Assistant",
                        subtitle: "\(liveThread.senderName) · \(liveThread.company)",
                        context: "LinkedIn thread with \(liveThread.senderName) from \(liveThread.company).",
                        suggestions: [
                            "Summarize this LinkedIn conversation",
                            "Extract next steps & opportunities",
                            "Suggest a follow-up question",
                        ]
                    )
                }
            }
        }
        .onAppear { hideBottomDock = true }
    }

    private func draftWithAI(toneHint: String) async {
        isDrafting = true
        defer { isDrafting = false }
        let lastBody = liveThread.messages.last?.body ?? ""
        if let draft = await store.draftReply(
            channel: "linkedin",
            senderName: liveThread.senderName,
            context: "\(liveThread.senderName) (\(liveThread.company)): \(lastBody)",
            toneHint: toneHint,
            currentDraft: replyText
        ) {
            replyText = draft
        } else {
            store.showToast("Couldn't draft reply right now.")
        }
    }

    private func copyAndOpenLinkedIn() {
        let msg = replyText.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !msg.isEmpty else { return }
        UIPasteboard.general.string = msg
        store.showToast("Message copied! Opening LinkedIn...")

        let targetString = liveThread.profileUrl?.trimmingCharacters(in: .whitespacesAndNewlines)
        let urlString = (targetString?.isEmpty == false ? targetString! : "https://www.linkedin.com/messaging/")
        if let url = URL(string: urlString) {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.55) {
                openURL(url)
            }
        }
    }
}

/// Reusable Gmail-style Reply Composer:
/// - "Draft with AI" & tone pills fill ONLY the reply input field directly (never auto-sends, never chats).
/// - User edits and taps Send (or LinkedIn Copy & Open) directly.
struct GmailReplyComposer: View {
    let recipientName: String
    let placeholder: String
    @Binding var draftText: String
    let isDrafting: Bool
    let isSending: Bool
    var isLinkedIn: Bool = false
    let onDraft: (String) -> Void
    let onSend: () -> Void

    private let tonePresets: [(label: String, hint: String)] = [
        ("Shorter", "Make it shorter and more direct"),
        ("Friendly", "Warm, friendly Australian tone"),
        ("Book a Call", "Suggest a quick 15-minute phone call this week"),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            // Horizontal Gmail-style Draft with AI + Tone Chips
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    Button {
                        onDraft("")
                    } label: {
                        HStack(spacing: 5) {
                            if isDrafting {
                                ProgressView()
                                    .controlSize(.mini)
                                    .tint(.white)
                            } else {
                                Image(systemName: "sparkles")
                                    .font(.caption.weight(.bold))
                            }
                            Text(isDrafting ? "Drafting..." : "Draft with AI")
                                .font(.caption.weight(.bold))
                        }
                        .foregroundStyle(.white)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 7)
                        .background(TKTheme.ink)
                        .clipShape(Capsule())
                    }
                    .disabled(isDrafting || isSending)

                    ForEach(tonePresets, id: \.label) { preset in
                        Button {
                            onDraft(preset.hint)
                        } label: {
                            Text(preset.label)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.ink)
                                .padding(.horizontal, 11)
                                .padding(.vertical, 7)
                                .background(TKTheme.surfaceSoft)
                                .clipShape(Capsule())
                        }
                        .disabled(isDrafting || isSending)
                    }
                }
            }

            // Direct Reply Text Field + Clear + Send
            HStack(alignment: .bottom, spacing: 8) {
                TextField(placeholder, text: $draftText, axis: .vertical)
                    .lineLimit(1...6)
                    .font(.subheadline)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .overlay(alignment: .topTrailing) {
                        if !draftText.isEmpty && !isSending {
                            Button {
                                draftText = ""
                            } label: {
                                Image(systemName: "xmark.circle.fill")
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.mutedInk)
                                    .padding(8)
                            }
                            .buttonStyle(.plain)
                        }
                    }

                Button {
                    onSend()
                } label: {
                    Group {
                        if isSending {
                            ProgressView()
                                .controlSize(.small)
                                .tint(.white)
                        } else if isLinkedIn {
                            Text("in")
                                .font(.system(size: 17, weight: .heavy, design: .rounded))
                                .foregroundStyle(.white)
                        } else {
                            Image(systemName: "paperplane.fill")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(.white)
                        }
                    }
                    .frame(width: 40, height: 40)
                    .background(
                        draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                            ? TKTheme.mutedInk
                            : (isLinkedIn ? Color(red: 10/255, green: 102/255, blue: 194/255) : TKTheme.ink)
                    )
                    .clipShape(Circle())
                }
                .accessibilityLabel(isLinkedIn ? "Copy message and open LinkedIn" : "Send reply")
                .disabled(draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSending)
            }
        }
        .padding(14)
        .background(TKTheme.surface)
        .overlay(Divider(), alignment: .top)
    }
}
