import SwiftUI

struct OnboardingView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        ZStack {
            TKTheme.canvas.ignoresSafeArea()

            VStack(spacing: 0) {
                Spacer()

                VStack(spacing: 14) {
                    AIAvatarBadge(size: 108)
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
                        icon: .mail,
                        title: "Real Gmail Inbox & Replies",
                        subtitle: "Primary important emails only — no spam or promotions."
                    )
                    featureRow(
                        icon: .star,
                        title: "AI Drafts & Voice Auto-Fill",
                        subtitle: "Draft client responses or dictate new project details."
                    )
                    featureRow(
                        icon: .folder,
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
                    OfficialGoogleSignInButton(title: "Sign in with Google") {
                        store.signInWithGoogle()
                    }

                    Button {
                        store.completeOnboardingDemoMode()
                    } label: {
                        Text("Continue in Demo Mode")
                            .font(.subheadline.weight(.semibold))
                            .frame(maxWidth: .infinity)
                            .frame(height: 48)
                            .background(TKTheme.ink)
                            .foregroundStyle(.white)
                            .clipShape(Capsule())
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

    private func featureRow(icon: WonderIconName, title: String, subtitle: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            WonderIcon(name: icon, size: 16, color: .white)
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

/// Official Google Identity Branding Guidelines Sign-In Button:
/// White fill (#FFFFFF), neutral stroke (#747775), #1F1F1F semibold label, official 4-color Google "G" vector logo.
struct OfficialGoogleSignInButton: View {
    let title: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                GoogleGVectorLogo(size: 20)
                Text(title)
                    .font(.system(size: 16, weight: .medium))
                    .foregroundStyle(Color(hex: 0x1F1F1F))
            }
            .frame(maxWidth: .infinity)
            .frame(height: 52)
            .background(Color.white)
            .clipShape(Capsule())
            .overlay(
                Capsule()
                    .stroke(Color(hex: 0x747775), lineWidth: 1)
            )
            .shadow(color: Color.black.opacity(0.05), radius: 6, y: 2)
        }
        .buttonStyle(.plain)
    }
}

/// Exact 4-color Google "G" vector mark (#4285F4, #34A853, #FBBC05, #EA4335) scaled cleanly in 24x24 space
struct GoogleGVectorLogo: View {
    let size: CGFloat

    var body: some View {
        Canvas { context, canvasSize in
            let s = min(canvasSize.width, canvasSize.height) / 24.0
            let t = CGAffineTransform(scaleX: s, y: s)

            // Blue (#4285F4)
            var blue = Path()
            blue.move(to: CGPoint(x: 23.49, y: 12.27))
            blue.addCurve(to: CGPoint(x: 23.29, y: 10.0), control1: CGPoint(x: 23.49, y: 11.48), control2: CGPoint(x: 23.42, y: 10.73))
            blue.addLine(to: CGPoint(x: 12.0, y: 10.0))
            blue.addLine(to: CGPoint(x: 12.0, y: 14.51))
            blue.addLine(to: CGPoint(x: 18.47, y: 14.51))
            blue.addCurve(to: CGPoint(x: 16.07, y: 18.09), control1: CGPoint(x: 18.18, y: 15.99), control2: CGPoint(x: 17.33, y: 17.24))
            blue.addLine(to: CGPoint(x: 16.07, y: 21.09))
            blue.addLine(to: CGPoint(x: 19.93, y: 21.09))
            blue.addCurve(to: CGPoint(x: 23.49, y: 12.27), control1: CGPoint(x: 22.19, y: 19.0), control2: CGPoint(x: 23.49, y: 15.92))
            blue.closeSubpath()
            context.fill(blue.applying(t), with: .color(Color(hex: 0x4285F4)))

            // Green (#34A853)
            var green = Path()
            green.move(to: CGPoint(x: 12.0, y: 24.0))
            green.addCurve(to: CGPoint(x: 19.93, y: 21.09), control1: CGPoint(x: 15.24, y: 24.0), control2: CGPoint(x: 17.95, y: 22.92))
            green.addLine(to: CGPoint(x: 16.07, y: 18.09))
            green.addCurve(to: CGPoint(x: 12.0, y: 19.25), control1: CGPoint(x: 14.99, y: 18.81), control2: CGPoint(x: 13.62, y: 19.25))
            green.addCurve(to: CGPoint(x: 5.27, y: 14.29), control1: CGPoint(x: 8.87, y: 19.25), control2: CGPoint(x: 6.22, y: 17.14))
            green.addLine(to: CGPoint(x: 1.29, y: 14.29))
            green.addLine(to: CGPoint(x: 1.29, y: 17.38))
            green.addCurve(to: CGPoint(x: 12.0, y: 24.0), control1: CGPoint(x: 3.26, y: 21.3), control2: CGPoint(x: 7.31, y: 24.0))
            green.closeSubpath()
            context.fill(green.applying(t), with: .color(Color(hex: 0x34A853)))

            // Yellow (#FBBC05)
            var yellow = Path()
            yellow.move(to: CGPoint(x: 5.27, y: 14.29))
            yellow.addCurve(to: CGPoint(x: 4.89, y: 12.0), control1: CGPoint(x: 5.02, y: 13.57), control2: CGPoint(x: 4.89, y: 12.8))
            yellow.addCurve(to: CGPoint(x: 5.27, y: 9.71), control1: CGPoint(x: 4.89, y: 11.2), control2: CGPoint(x: 5.03, y: 10.43))
            yellow.addLine(to: CGPoint(x: 5.27, y: 6.62))
            yellow.addLine(to: CGPoint(x: 1.29, y: 6.62))
            yellow.addCurve(to: CGPoint(x: 0.0, y: 12.0), control1: CGPoint(x: 0.47, y: 8.24), control2: CGPoint(x: 0.0, y: 10.06))
            yellow.addCurve(to: CGPoint(x: 1.29, y: 17.38), control1: CGPoint(x: 0.0, y: 13.94), control2: CGPoint(x: 0.47, y: 15.76))
            yellow.addLine(to: CGPoint(x: 5.27, y: 14.29))
            yellow.closeSubpath()
            context.fill(yellow.applying(t), with: .color(Color(hex: 0xFBBC05)))

            // Red (#EA4335)
            var red = Path()
            red.move(to: CGPoint(x: 12.0, y: 4.75))
            red.addCurve(to: CGPoint(x: 16.6, y: 6.55), control1: CGPoint(x: 13.77, y: 4.75), control2: CGPoint(x: 15.35, y: 5.36))
            red.addLine(to: CGPoint(x: 20.02, y: 3.13))
            red.addCurve(to: CGPoint(x: 12.0, y: 0.0), control1: CGPoint(x: 17.95, y: 1.19), control2: CGPoint(x: 15.24, y: 0.0))
            red.addCurve(to: CGPoint(x: 1.29, y: 6.62), control1: CGPoint(x: 7.31, y: 0.0), control2: CGPoint(x: 3.26, y: 2.7))
            red.addLine(to: CGPoint(x: 5.27, y: 9.71))
            red.addCurve(to: CGPoint(x: 12.0, y: 4.75), control1: CGPoint(x: 6.22, y: 6.86), control2: CGPoint(x: 8.87, y: 4.75))
            red.closeSubpath()
            context.fill(red.applying(t), with: .color(Color(hex: 0xEA4335)))
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}
