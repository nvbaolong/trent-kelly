import SwiftUI
import UIKit

struct TrentAIView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var inputText = ""

    var body: some View {
        VStack(spacing: 0) {
            // Top Bar with Home Button on Left
            HStack {
                Button {
                    dismiss()
                } label: {
                    Image(systemName: "house.fill")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(TKTheme.ink)
                        .frame(width: 40, height: 40)
                        .background(TKTheme.surface)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                }
                .buttonStyle(.plain)
                Spacer()
            }
            .padding(.horizontal, 16)
            .padding(.top, 10)
            .padding(.bottom, 4)

            ScrollView {
                VStack(spacing: 16) {
                    VStack(spacing: 10) {
                        Text("TRENT AI")
                            .font(.title2.weight(.black))
                            .foregroundStyle(TKTheme.ink)

                        AIAvatarBadge(size: 88)

                        if let summary = store.overview?.checklistSummary {
                            Text("Hi Trent, you have \(summary.remaining) items today")
                                .font(.headline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                            Text("\(summary.urgentRemaining) urgent · \(max(0, summary.remaining - summary.urgentRemaining)) can wait")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.accentRed)
                        }
                    }
                    .padding(.top, 4)

                    // Navigatable Suggested Cards
                    if let items = store.overview?.dailyChecklist.filter({ !$0.done }).prefix(4), !items.isEmpty {
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 12) {
                                ForEach(Array(items)) { item in
                                    Button {
                                        dismiss()
                                        if item.source == "email" || item.source == "chat" || item.source == "linkedin" {
                                            store.activeTab = .inbox
                                        } else {
                                            store.activeTab = .schedule
                                        }
                                    } label: {
                                        VStack(alignment: .leading, spacing: 8) {
                                            Text(item.priority.uppercased())
                                                .font(.caption2.weight(.bold))
                                                .foregroundStyle(.white)
                                                .padding(.horizontal, 8)
                                                .padding(.vertical, 3)
                                                .background(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.ink)
                                                .clipShape(Capsule())

                                            Text(item.title)
                                                .font(.subheadline.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                                .lineLimit(2)
                                                .multilineTextAlignment(.leading)

                                            Text(item.subtitle)
                                                .font(.caption)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                                .lineLimit(2)
                                                .multilineTextAlignment(.leading)
                                        }
                                        .frame(width: 220, alignment: .leading)
                                        .tkCard(cornerRadius: 22, padding: 15)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                            .padding(.horizontal, 16)
                        }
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
                    }
                    .padding(.horizontal, 16)
                }
                .padding(.bottom, 24)
            }

            // Bottom Input Bar
            HStack(spacing: 8) {
                TextField("Ask Trent AI anything...", text: $inputText)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 11)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(Capsule())

                Button {
                    let q = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !q.isEmpty else { return }
                    inputText = ""
                    Task { _ = await store.askTrentAI(q) }
                } label: {
                    Image(systemName: "paperplane.fill")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(.white)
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
            AIAvatarBadge(size: 36)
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

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        Text(subtitle)
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)

                        // Context-Aware Quick Suggestions
                        VStack(alignment: .leading, spacing: 8) {
                            ForEach(suggestions, id: \.self) { prompt in
                                Button {
                                    Task { await send(prompt) }
                                } label: {
                                    HStack(spacing: 8) {
                                        Image(systemName: "sparkles")
                                            .font(.caption)
                                            .foregroundStyle(Color(hex: 0x8A6412))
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

                HStack(spacing: 8) {
                    TextField("Ask AI about this page...", text: $input)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(Capsule())
                    Button {
                        let q = input.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !q.isEmpty else { return }
                        input = ""
                        Task { await send(q) }
                    } label: {
                        Image(systemName: "paperplane.fill")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(.white)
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
                    Button("Done") { dismiss() }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }

    private func send(_ prompt: String) async {
        messages.append(AIMessageItem(role: "trent", text: prompt, actions: []))
        isLoading = true
        defer { isLoading = false }
        let reply = await store.askTrentAI("[Page Context: \(context)] \(prompt)", appendToThread: false)
        messages.append(AIMessageItem(role: "ai", text: reply, actions: []))
    }
}

