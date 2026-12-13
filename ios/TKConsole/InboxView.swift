import SwiftUI

struct InboxView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            VStack(spacing: 12) {
                HStack {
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
                        subtitle: "Summarize important emails & prioritize replies",
                        context: "The user is on the Inbox page (Primary important emails, Live Chats, and LinkedIn).",
                        suggestions: [
                            "Summarize which emails need my attention first",
                            "List all urgent unread messages today",
                            "Group my inbox by client priority",
                        ]
                    )
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)

                // Channel Pill Tabs with Unread Counters (Matches PWA!)
                HStack(spacing: 8) {
                    ForEach(InboxChannelTab.allCases) { tab in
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
                            case .email:
                                ForEach(ov.emails) { thread in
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
        case .chat: return ov.conversations.filter { $0.unreadByTrent > 0 }.count
        case .email: return ov.emails.filter { $0.status == "unread" }.count
        case .linkedin: return ov.linkedin.filter { $0.status == "unread" }.count
        }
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

            // Gmail-style Reply Composer with Draft with AI
            VStack(spacing: 10) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        Button {
                            Task { await draftWithAI(tone: "concise and professional") }
                        } label: {
                            Label(isDrafting ? "Drafting..." : "Draft with AI", systemImage: "sparkles")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(TKTheme.accentYellow)
                                .clipShape(Capsule())
                        }
                        .disabled(isDrafting)

                        ForEach(["Shorter", "Friendly", "Book a Call"], id: \.self) { tone in
                            Button {
                                Task { await draftWithAI(tone: tone) }
                            } label: {
                                Text(tone)
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.ink)
                                    .padding(.horizontal, 11)
                                    .padding(.vertical, 7)
                                    .background(TKTheme.surfaceSoft)
                                    .clipShape(Capsule())
                            }
                            .disabled(isDrafting)
                        }
                    }
                }

                HStack(alignment: .bottom, spacing: 8) {
                    TextField("Write your reply...", text: $draftText, axis: .vertical)
                        .lineLimit(1...5)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))

                    Button {
                        Task { await sendReply() }
                    } label: {
                        Image(systemName: "paperplane.fill")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(.white)
                            .frame(width: 40, height: 40)
                            .background(draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? TKTheme.mutedInk : TKTheme.ink)
                            .clipShape(Circle())
                    }
                    .disabled(draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSending)
                }
            }
            .padding(14)
            .background(TKTheme.surface)
            .overlay(Divider(), alignment: .top)
        }
        .background(TKTheme.canvas)
        .navigationTitle(liveThread.fromName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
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
                    WonderIcon(
                        name: liveThread.status == "replied" ? .circleCheckFilled : .circle,
                        size: 20,
                        color: liveThread.status == "replied" ? TKTheme.accentGreen : TKTheme.ink
                    )
                }

                PageAIAvatarButton(
                    title: "Thread AI Assistant",
                    subtitle: liveThread.subject,
                    context: "Email thread from \(liveThread.fromName) about '\(liveThread.subject)'.",
                    suggestions: [
                        "Summarize this email thread in 3 bullets",
                        "Extract action items & dates mentioned",
                        "Draft a concise, friendly reply",
                    ]
                )
            }
        }
        .onAppear { hideBottomDock = true }
    }

    private func draftWithAI(tone: String) async {
        isDrafting = true
        defer { isDrafting = false }
        let lastBody = thread.messages.last?.body ?? ""
        let reply = await store.askTrentAI(
            "Draft a \(tone) email reply to \(thread.fromName) about '\(thread.subject)'. Their latest message: \(lastBody). Return ONLY the email body text.",
            appendToThread: false
        )
        draftText = reply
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

            HStack(spacing: 8) {
                TextField("Reply to visitor...", text: $replyText)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(Capsule())
                Button {
                    let msg = replyText.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !msg.isEmpty else { return }
                    Task {
                        if await store.sendChatReply(sessionId: session.id, message: msg) {
                            replyText = ""
                            store.showToast("Message sent!")
                        }
                    }
                } label: {
                    Image(systemName: "paperplane.fill")
                        .foregroundStyle(.white)
                        .frame(width: 40, height: 40)
                        .background(TKTheme.ink)
                        .clipShape(Circle())
                }
            }
            .padding(14)
            .background(TKTheme.surface)
            .overlay(Divider(), alignment: .top)
        }
        .background(TKTheme.canvas)
        .navigationTitle(session.visitorName ?? "Live Chat")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                PageAIAvatarButton(
                    title: "Chat AI Assistant",
                    subtitle: session.visitorName ?? "Website Visitor",
                    context: "Website live chat with \(session.visitorName ?? "Website Visitor").",
                    suggestions: [
                        "Summarize what this visitor is asking for",
                        "Draft a helpful reply",
                        "Should I offer a consultation call?",
                    ]
                )
            }
        }
        .onAppear { hideBottomDock = true }
    }
}

struct LinkedInThreadDetailView: View {
    @Environment(AppStore.self) private var store
    let thread: LinkedInThread
    @Binding var hideBottomDock: Bool
    @State private var replyText = ""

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

            HStack(spacing: 8) {
                TextField("Reply on LinkedIn...", text: $replyText)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(Capsule())
                Button {
                    let msg = replyText.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !msg.isEmpty else { return }
                    Task {
                        if await store.performAction([
                            "action": "reply_linkedin",
                            "threadId": thread.id,
                            "body": msg,
                        ]) {
                            replyText = ""
                            store.showToast("LinkedIn reply sent!")
                        }
                    }
                } label: {
                    Image(systemName: "paperplane.fill")
                        .foregroundStyle(.white)
                        .frame(width: 40, height: 40)
                        .background(TKTheme.ink)
                        .clipShape(Circle())
                }
            }
            .padding(14)
            .background(TKTheme.surface)
            .overlay(Divider(), alignment: .top)
        }
        .background(TKTheme.canvas)
        .navigationTitle(thread.senderName)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                PageAIAvatarButton(
                    title: "LinkedIn AI Assistant",
                    subtitle: "\(thread.senderName) · \(thread.company)",
                    context: "LinkedIn thread with \(thread.senderName) from \(thread.company).",
                    suggestions: [
                        "Summarize this LinkedIn conversation",
                        "Draft a warm, professional reply",
                        "Extract next steps",
                    ]
                )
            }
        }
        .onAppear { hideBottomDock = true }
    }
}
