import SwiftUI
import UIKit

struct TrentAIView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var inputText = ""
    @State private var showVoiceSheet = false

    var body: some View {
        VStack(spacing: 0) {
            // Top Bar with Liquid Glass Home Button on Left
            HStack {
                Button {
                    dismiss()
                } label: {
                    WonderIcon(name: .grid, size: 18, color: TKTheme.ink)
                        .frame(width: 40, height: 40)
                        .tkLiquidGlassCapsule(tint: .white, dark: false)
                }
                .buttonStyle(.plain)
                Spacer()
            }
            .padding(.horizontal, 16)
            .padding(.top, 10)
            .padding(.bottom, 4)

            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 16) {
                    VStack(spacing: 10) {
                        Text("TRENT AI")
                            .font(.title2.weight(.black))
                            .foregroundStyle(TKTheme.ink)

                        AIAvatarBadge(size: 112, lookingDown: true)

                        let summary = store.workspaceChecklistSummary
                        Text("Hi Trent, you have \(summary.remaining) items today")
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text("\(summary.urgentRemaining) urgent · \(max(0, summary.remaining - summary.urgentRemaining)) can wait")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(TKTheme.accentRed)
                    }
                    .padding(.top, 4)

                    // Compact Vertical Suggested Cards with Direct Navigate Button
                    let pendingItems = Array(store.workspaceChecklist.filter { !$0.done }.prefix(5))
                    if !pendingItems.isEmpty {
                        VStack(spacing: 8) {
                            ForEach(pendingItems) { item in
                                HStack(spacing: 10) {
                                    RoundedRectangle(cornerRadius: 2)
                                        .fill(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.accentGreen)
                                        .frame(width: 3.5, height: 36)

                                    VStack(alignment: .leading, spacing: 2) {
                                        HStack(spacing: 6) {
                                            Text(item.priority.uppercased())
                                                .font(.system(size: 9, weight: .bold))
                                                .foregroundStyle(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.secondaryInk)
                                            Text("· \(item.source.capitalized)")
                                                .font(.system(size: 10, weight: .medium))
                                                .foregroundStyle(TKTheme.mutedInk)
                                        }
                                        Text(item.title)
                                            .font(.caption.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                            .lineLimit(1)
                                        Text(item.subtitle)
                                            .font(.caption2)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                            .lineLimit(1)
                                    }

                                    Spacer(minLength: 6)

                                    Button {
                                        navigateToItem(item)
                                    } label: {
                                        HStack(spacing: 3) {
                                            Text("Open")
                                                .font(.caption2.weight(.bold))
                                            WonderIcon(name: .chevronRight, size: 11, color: .white)
                                        }
                                        .foregroundStyle(.white)
                                        .padding(.horizontal, 11)
                                        .padding(.vertical, 7)
                                        .background(TKTheme.ink)
                                        .clipShape(Capsule())
                                    }
                                    .buttonStyle(.plain)
                                }
                                .tkCard(cornerRadius: 18, padding: 12)
                            }
                        }
                        .padding(.horizontal, 16)
                    }

                    // Chat History (Text response + Read aloud & Copy buttons)
                    VStack(spacing: 10) {
                        ForEach(store.aiMessages) { msg in
                            let isTrent = msg.role == "trent"
                            VStack(alignment: isTrent ? .trailing : .leading, spacing: 6) {
                                HStack {
                                    if isTrent { Spacer(minLength: 40) }
                                    Text(msg.text)
                                        .font(.subheadline)
                                        .foregroundStyle(isTrent ? .white : TKTheme.ink)
                                        .padding(13)
                                        .background(isTrent ? TKTheme.ink : TKTheme.surface)
                                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                                    if !isTrent { Spacer(minLength: 40) }
                                }

                                if !isTrent {
                                    HStack(spacing: 12) {
                                        Button {
                                            store.speakText(msg.text)
                                        } label: {
                                            Label("Read aloud", systemImage: "speaker.wave.2.fill")
                                                .font(.caption2.weight(.semibold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        .buttonStyle(.plain)

                                        Button {
                                            UIPasteboard.general.string = msg.text
                                            store.showToast("Copied response")
                                        } label: {
                                            Label("Copy", systemImage: "doc.on.doc")
                                                .font(.caption2.weight(.semibold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        .buttonStyle(.plain)
                                    }
                                    .padding(.leading, 4)
                                }
                            }
                        }

                        if store.isAiThinking {
                            HStack {
                                ProgressView()
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 8)
                                    .background(TKTheme.surface)
                                    .clipShape(Capsule())
                                Spacer()
                            }
                        }

                        Color.clear
                            .frame(height: 1)
                            .id("chat-bottom")
                    }
                    .padding(.horizontal, 16)
                }
                .padding(.bottom, 24)
            }
            .onChange(of: store.aiMessages.count) { _, _ in
                withAnimation(.easeOut(duration: 0.35)) {
                    proxy.scrollTo("chat-bottom", anchor: .bottom)
                }
            }
            .onChange(of: store.isAiThinking) { _, _ in
                withAnimation(.easeOut(duration: 0.35)) {
                    proxy.scrollTo("chat-bottom", anchor: .bottom)
                }
            }
            }

            // Bottom Input Bar: TextField + Speak (Voice) + Send
            HStack(spacing: 8) {
                TextField("Ask Trent AI anything...", text: $inputText)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 11)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(Capsule())

                Button {
                    showVoiceSheet = true
                } label: {
                    Image(systemName: "waveform")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 42, height: 42)
                        .background(TKTheme.accentYellow)
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
                .disabled(store.isAiThinking)
                .accessibilityLabel("Speak to Trent AI")

                Button {
                    let q = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !q.isEmpty else { return }
                    inputText = ""
                    Task { _ = await store.askTrentAI(q) }
                } label: {
                    WonderIcon(name: .send, size: 17, color: .white)
                        .frame(width: 42, height: 42)
                        .background(inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? TKTheme.mutedInk : TKTheme.ink)
                        .clipShape(Circle())
                }
                .disabled(inputText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || store.isAiThinking)
            }
            .padding(14)
            .background(TKTheme.surface)
            .overlay(Divider(), alignment: .top)
        }
        .background(TKTheme.canvas)
        #if DEBUG
        .overlay(TourTouchOverlay())
        #endif
        .sheet(isPresented: $showVoiceSheet) {
            VoiceListeningSheet(contextTitle: "Trent AI") { transcript in
                let trimmed = transcript.trimmingCharacters(in: .whitespacesAndNewlines)
                guard !trimmed.isEmpty else { return }
                Task { _ = await store.askTrentAI(trimmed) }
            }
        }
        #if DEBUG
        .onChange(of: store.tourTriggerTrentVoice) { _, open in
            showVoiceSheet = open
        }
        #endif
    }

    private func navigateToItem(_ item: DailyChecklistItem) {
        let src = item.source.lowercased()
        let titleLower = item.title.lowercased()

        if src == "sms" || titleLower.contains("sms") {
            let targetSms = store.workspaceTenantSms.first(where: { $0.id == item.sourceId })
                ?? store.workspaceTenantSms.first(where: { $0.status == "unread" })
                ?? store.workspaceTenantSms.first
            store.selectedInboxChannel = .sms
            store.activeTab = .inbox
            dismiss()
            if let s = targetSms {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                    store.deepLinkTenantSms = s
                }
            }
        } else if src == "email" || titleLower.contains("reply to") || titleLower.contains("email") {
            let targetEmail = store.workspaceEmails.first(where: { $0.id == item.sourceId })
                ?? store.workspaceEmails.first(where: { $0.status == "unread" })
                ?? store.workspaceEmails.first
            store.selectedInboxChannel = .email
            store.activeTab = .inbox
            dismiss()
            if let em = targetEmail {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                    store.deepLinkEmail = em
                }
            }
        } else if src == "chat" || titleLower.contains("chat") {
            let targetChat = store.overview?.conversations.first(where: { $0.id == item.sourceId })
                ?? store.overview?.conversations.first(where: { $0.unreadByTrent > 0 })
                ?? store.overview?.conversations.first
            store.selectedInboxChannel = .chat
            store.activeTab = .inbox
            dismiss()
            if let ch = targetChat {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                    store.deepLinkChat = ch
                }
            }
        } else if src == "linkedin" || titleLower.contains("linkedin") {
            let targetLi = store.overview?.linkedin.first(where: { $0.id == item.sourceId })
                ?? store.overview?.linkedin.first(where: { $0.status == "unread" })
                ?? store.overview?.linkedin.first
            store.selectedInboxChannel = .linkedin
            store.activeTab = .inbox
            dismiss()
            if let li = targetLi {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                    store.deepLinkLinkedIn = li
                }
            }
        } else if src == "quote" {
            store.activeCompany = .tkMachinery
            store.activeTab = .projects
            dismiss()
        } else {
            store.activeTab = .schedule
            dismiss()
        }
    }
}

struct PageAIAvatarButton: View {
    let title: String
    let subtitle: String
    let context: String
    let suggestions: [String]
    @State private var showSheet = false

    var body: some View {
        Button {
            showSheet = true
        } label: {
            AIAvatarBadge(size: 30)
                .frame(width: 38, height: 38)
                .background(Color.white)
                .clipShape(Circle())
                .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                .shadow(color: Color.black.opacity(0.08), radius: 6, y: 2)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Ask AI Assistant")
        .sheet(isPresented: $showSheet) {
            PageAIAssistantSheet(
                title: title,
                subtitle: subtitle,
                context: context,
                suggestions: suggestions
            )
        }
    }
}

struct PageAIAssistantSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    let title: String
    let subtitle: String
    let context: String
    let suggestions: [String]

    @State private var input = ""
    @State private var isLoading = false
    @State private var messages: [AIMessageItem] = []
    @State private var showVoiceModal = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        // Top Mode Banner: Type or Speak (matches New Project AI!)
                        HStack(spacing: 10) {
                            AIAvatarBadge(size: 42)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(subtitle)
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.ink)
                                    .lineLimit(2)
                                Text("Type below or tap Speak to ask hands-free.")
                                    .font(.caption2)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            Spacer()
                            Button {
                                showVoiceModal = true
                            } label: {
                                Label("Speak", systemImage: "waveform")
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 8)
                                    .background(TKTheme.accentYellow)
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                        }
                        .tkCard(cornerRadius: 18, padding: 12)

                        // Context-Aware Quick Suggestions
                        VStack(alignment: .leading, spacing: 8) {
                            ForEach(suggestions, id: \.self) { prompt in
                                Button {
                                    Task { await send(prompt) }
                                } label: {
                                    HStack(spacing: 8) {
                                        WonderIcon(name: .star, size: 14, color: Color(hex: 0x8A6412))
                                        Text(prompt)
                                            .font(.caption.weight(.semibold))
                                            .foregroundStyle(TKTheme.ink)
                                            .multilineTextAlignment(.leading)
                                        Spacer()
                                    }
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 10)
                                    .background(TKTheme.surface)
                                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                                            .stroke(TKTheme.border, lineWidth: 1)
                                    )
                                }
                                .buttonStyle(.plain)
                                .disabled(isLoading)
                            }
                        }

                        // Chat Thread
                        ForEach(messages) { msg in
                            let isTrent = msg.role == "trent"
                            VStack(alignment: isTrent ? .trailing : .leading, spacing: 6) {
                                HStack {
                                    if isTrent { Spacer(minLength: 32) }
                                    Text(msg.text)
                                        .font(.subheadline)
                                        .foregroundStyle(isTrent ? .white : TKTheme.ink)
                                        .padding(12)
                                        .background(isTrent ? TKTheme.ink : TKTheme.surface)
                                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                    if !isTrent { Spacer(minLength: 32) }
                                }
                                if !isTrent {
                                    HStack(spacing: 12) {
                                        Button {
                                            store.speakText(msg.text)
                                        } label: {
                                            Label("Read aloud", systemImage: "speaker.wave.2.fill")
                                                .font(.caption2.weight(.semibold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        .buttonStyle(.plain)
                                        Button {
                                            UIPasteboard.general.string = msg.text
                                            store.showToast("Copied")
                                        } label: {
                                            Label("Copy", systemImage: "doc.on.doc")
                                                .font(.caption2.weight(.semibold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                            }
                        }

                        if isLoading {
                            ProgressView("Thinking...")
                                .font(.caption)
                                .padding(.vertical, 6)
                        }
                    }
                    .padding(16)
                }

                // Bottom Input Bar: Type + Speak + Send (matches New Project AI!)
                HStack(spacing: 8) {
                    TextField("Type or tap Speak to ask AI...", text: $input)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(Capsule())

                    Button {
                        showVoiceModal = true
                    } label: {
                        Image(systemName: "waveform")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                            .frame(width: 40, height: 40)
                            .background(TKTheme.accentYellow)
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Speak with AI")

                    Button {
                        let q = input.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !q.isEmpty else { return }
                        input = ""
                        Task { await send(q) }
                    } label: {
                        WonderIcon(name: .send, size: 17, color: .white)
                            .frame(width: 40, height: 40)
                            .background(input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? TKTheme.mutedInk : TKTheme.ink)
                            .clipShape(Circle())
                    }
                    .disabled(input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isLoading)
                }
                .padding(14)
                .background(TKTheme.surface)
                .overlay(Divider(), alignment: .top)
            }
            .background(TKTheme.canvas)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
        .sheet(isPresented: $showVoiceModal) {
            VoiceListeningSheet(contextTitle: title) { transcript in
                let trimmed = transcript.trimmingCharacters(in: .whitespacesAndNewlines)
                guard !trimmed.isEmpty else { return }
                Task { await send(trimmed) }
            }
        }
    }

    private func send(_ prompt: String) async {
        messages.append(AIMessageItem(role: "trent", text: prompt, actions: []))
        isLoading = true
        defer { isLoading = false }
        let reply = await store.askTrentAI("[Page Context: \(context)] \(prompt)", appendToThread: false)
        messages.append(AIMessageItem(role: "ai", text: reply, actions: []))
    }
}

/// Unified AI Avatar Button (supports BOTH Type & Speak in one place!)
struct FloatingAIAssistantButton: View {
    let title: String
    let subtitle: String
    let context: String
    let suggestions: [String]
    var compactToolbar: Bool = false
    let onApplyResult: (String) -> Void

    @State private var showSheet = false
    @State private var showVoiceModal = false

    var body: some View {
        Button {
            showSheet = true
        } label: {
            if compactToolbar {
                AIAvatarBadge(size: 30)
                    .frame(width: 38, height: 38)
                    .background(Color.white)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                    .shadow(color: Color.black.opacity(0.08), radius: 6, y: 2)
            } else {
                AIAvatarBadge(size: 40)
                    .frame(width: 58, height: 58)
                    .background(Color.white)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                    .shadow(color: Color.black.opacity(0.14), radius: 10, y: 4)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("AI Assistant (Type or Speak)")
        .sheet(isPresented: $showSheet) {
            UnifiedFormAISheet(
                title: title,
                subtitle: subtitle,
                context: context,
                suggestions: suggestions,
                onSwitchToSpeak: {
                    showSheet = false
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                        showVoiceModal = true
                    }
                },
                onApply: onApplyResult
            )
        }
        .sheet(isPresented: $showVoiceModal) {
            VoiceListeningSheet(contextTitle: title) { transcript in
                onApplyResult(transcript)
            }
        }
    }
}

struct UnifiedFormAISheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    let title: String
    let subtitle: String
    let context: String
    let suggestions: [String]
    let onSwitchToSpeak: () -> Void
    let onApply: (String) -> Void

    @State private var input = ""
    @State private var isLoading = false
    @State private var messages: [AIMessageItem] = []

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        // Top Mode Banner: Type or Speak
                        HStack(spacing: 10) {
                            AIAvatarBadge(size: 42)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(subtitle)
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.ink)
                                Text("Type below or tap Speak to dictate hands-free.")
                                    .font(.caption2)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            Spacer()
                            Button {
                                onSwitchToSpeak()
                            } label: {
                                Label("Speak", systemImage: "waveform")
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 8)
                                    .background(TKTheme.accentYellow)
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                        }
                        .tkCard(cornerRadius: 18, padding: 12)

                        VStack(alignment: .leading, spacing: 8) {
                            ForEach(suggestions, id: \.self) { prompt in
                                Button {
                                    Task { await send(prompt) }
                                } label: {
                                    HStack(spacing: 8) {
                                        WonderIcon(name: .star, size: 14, color: Color(hex: 0x8A6412))
                                        Text(prompt)
                                            .font(.caption.weight(.semibold))
                                            .foregroundStyle(TKTheme.ink)
                                            .multilineTextAlignment(.leading)
                                        Spacer()
                                    }
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 10)
                                    .background(TKTheme.surface)
                                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                                            .stroke(TKTheme.border, lineWidth: 1)
                                    )
                                }
                                .buttonStyle(.plain)
                                .disabled(isLoading)
                            }
                        }

                        ForEach(messages) { msg in
                            let isTrent = msg.role == "trent"
                            VStack(alignment: isTrent ? .trailing : .leading, spacing: 6) {
                                HStack {
                                    if isTrent { Spacer(minLength: 32) }
                                    Text(msg.text)
                                        .font(.subheadline)
                                        .foregroundStyle(isTrent ? .white : TKTheme.ink)
                                        .padding(12)
                                        .background(isTrent ? TKTheme.ink : TKTheme.surface)
                                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                    if !isTrent { Spacer(minLength: 32) }
                                }
                                if !isTrent {
                                    Button {
                                        onApply(msg.text)
                                        dismiss()
                                    } label: {
                                        Text("Apply to Form →")
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(TKTheme.accentGreen)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }

                        if isLoading {
                            ProgressView("Thinking...")
                                .font(.caption)
                        }
                    }
                    .padding(16)
                }

                // Bottom Input Bar: Type + Speak + Send
                HStack(spacing: 8) {
                    TextField("Type details for AI to fill...", text: $input)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(Capsule())

                    Button {
                        onSwitchToSpeak()
                    } label: {
                        Image(systemName: "waveform")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                            .frame(width: 40, height: 40)
                            .background(TKTheme.accentYellow)
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Speak with AI")

                    Button {
                        let q = input.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !q.isEmpty else { return }
                        input = ""
                        Task { await send(q) }
                    } label: {
                        WonderIcon(name: .send, size: 17, color: .white)
                            .frame(width: 40, height: 40)
                            .background(input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? TKTheme.mutedInk : TKTheme.ink)
                            .clipShape(Circle())
                    }
                    .disabled(input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isLoading)
                }
                .padding(14)
                .background(TKTheme.surface)
                .overlay(Divider(), alignment: .top)
            }
            .background(TKTheme.canvas)
            .navigationTitle(title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }

    private func send(_ prompt: String) async {
        messages.append(AIMessageItem(role: "trent", text: prompt, actions: []))
        isLoading = true
        defer { isLoading = false }
        let reply = await store.askTrentAI("[Form Context: \(context)] \(prompt)", appendToThread: false)
        messages.append(AIMessageItem(role: "ai", text: reply, actions: []))
    }
}

