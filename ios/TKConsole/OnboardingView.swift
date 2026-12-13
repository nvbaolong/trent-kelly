import SwiftUI

struct OnboardingView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        ZStack {
            TKTheme.canvas.ignoresSafeArea()

            VStack(spacing: 0) {
                Spacer()

                VStack(spacing: 14) {
                    AIAvatarBadge(size: 86)
                        .shadow(color: Color.black.opacity(0.08), radius: 14, y: 6)

                    Text("TK EXECUTIVE CONSOLE")
                        .font(.caption2.weight(.bold))
                        .tracking(1.1)
                        .foregroundStyle(TKTheme.secondaryInk)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(TKTheme.surface)
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))

                    Text("Welcome to TK Turf")
                        .font(.system(size: 30, weight: .bold, design: .rounded))
                        .foregroundStyle(TKTheme.ink)

                    Text("Connect your Google account to sync your real Gmail inbox, draft replies with AI, and manage all 3 workspaces natively.")
                        .font(.subheadline)
                        .foregroundStyle(TKTheme.secondaryInk)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 12)
                }

                VStack(alignment: .leading, spacing: 14) {
                    featureRow(
                        icon: "envelope.badge.fill",
                        title: "Real Gmail Inbox & Replies",
                        subtitle: "Read threads and send replies directly via Google OAuth."
                    )
                    featureRow(
                        icon: "sparkles",
                        title: "AI Drafts & Voice Auto-Fill",
                        subtitle: "Draft client responses or dictate new project details."
                    )
                    featureRow(
                        icon: "square.stack.3d.up.fill",
                        title: "3 Workspaces, 1 Console",
                        subtitle: "Switch between TK Turf, Machinery, and 22 Yards instantly."
                    )
                }
                .tkCard(cornerRadius: 26, padding: 20)
                .padding(.top, 28)

                if let toast = store.toastMessage {
                    Text(toast)
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(Color(hex: 0x7A5610))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .frame(maxWidth: .infinity)
                        .background(TKTheme.accentYellowSoft)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        .padding(.top, 14)
                }

                Spacer()

                VStack(spacing: 10) {
                    Button {
                        store.signInWithGoogle()
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: "g.circle.fill")
                                .font(.title3)
                                .foregroundStyle(TKTheme.accentYellow)
                            Text("Continue with Google")
                                .font(.body.weight(.semibold))
                        }
                        .frame(maxWidth: .infinity)
                        .frame(height: 54)
                        .background(TKTheme.ink)
                        .foregroundStyle(.white)
                        .clipShape(Capsule())
                        .shadow(color: Color.black.opacity(0.16), radius: 12, y: 6)
                    }
                    .buttonStyle(.plain)

                    Button {
                        store.completeOnboardingDemoMode()
                    } label: {
                        Text("Continue in Demo Mode")
                            .font(.subheadline.weight(.semibold))
                            .frame(maxWidth: .infinity)
                            .frame(height: 48)
                            .background(TKTheme.surface)
                            .foregroundStyle(TKTheme.ink)
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                    }
                    .buttonStyle(.plain)

                    Text("OAuth scopes: Gmail Read, Modify & Send · Revoke anytime in Settings")
                        .font(.caption2)
                        .foregroundStyle(TKTheme.mutedInk)
                        .padding(.top, 4)
                }
                .padding(.bottom, 12)
            }
            .padding(.horizontal, 24)
        }
    }

    private func featureRow(icon: String, title: String, subtitle: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: icon)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.white)
                .frame(width: 30, height: 30)
                .background(TKTheme.ink)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
            }
        }
    }
}
