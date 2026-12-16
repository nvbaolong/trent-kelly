import SwiftUI

@main
struct TKConsoleApp: App {
    @State private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            ZStack {
                Group {
                    if store.showOnboarding {
                        OnboardingView()
                    } else {
                        RootShellView()
                    }
                }

                #if DEBUG
                TourTouchOverlay()
                #endif
            }
            .environment(store)
            .environment(\.dynamicTypeSize, .xLarge)
            .preferredColorScheme(.light)
            .onOpenURL { url in
                store.handleOAuthCallback(url: url)
            }
            .task {
                await store.loadOverview()
                #if DEBUG
                if ProcessInfo.processInfo.arguments.contains("--record-tour") {
                    await store.runAutomatedDemoTour()
                } else if ProcessInfo.processInfo.arguments.contains("--record-push-demo") {
                    await store.runPushNotificationDemo()
                } else {
                    store.requestPushPermissionIfNeeded()
                }
                #else
                store.requestPushPermissionIfNeeded()
                #endif
            }
        }
    }
}

#if DEBUG
/// Sleek Keynote-style translucent touch indicator + iOS Push Banner shown during recorded client walkthroughs
struct TourTouchOverlay: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .top) {
                // Native-style Frosted iOS Push Notification Banner
                if store.tourPushBannerVisible {
                    HStack(alignment: .top, spacing: 12) {
                        BundleImageView(filename: "logo-tk-turf.png", contentMode: .fill)
                            .frame(width: 40, height: 40)
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .stroke(Color.black.opacity(0.08), lineWidth: 0.5)
                            )

                        VStack(alignment: .leading, spacing: 2) {
                            HStack {
                                Text("Urgent Email · Lachlan Reid")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundStyle(Color(hex: 0x1C1C1C))
                                    .lineLimit(1)
                                Spacer()
                                Text("now")
                                    .font(.caption2.weight(.medium))
                                    .foregroundStyle(Color(hex: 0x6E6A63))
                            }
                            Text("St Peter's College Adelaide")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(Color(hex: 0x3D3A36))
                                .lineLimit(1)
                            Text("Pre-season wicket block audit & MC26 fleet inquiry — Tap to draft & reply with AI.")
                                .font(.caption)
                                .foregroundStyle(Color(hex: 0x524E48))
                                .lineLimit(2)
                        }
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 13)
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
                    .background(Color.white.opacity(0.62), in: RoundedRectangle(cornerRadius: 24, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 24, style: .continuous)
                            .stroke(Color.white.opacity(0.75), lineWidth: 1)
                    )
                    .shadow(color: Color.black.opacity(0.18), radius: 22, y: 10)
                    .padding(.horizontal, 12)
                    .padding(.top, 56)
                    .transition(.move(edge: .top).combined(with: .opacity))
                }

                if let pt = store.tourTouchNorm {
                    let x = pt.x * geo.size.width
                    let y = pt.y * geo.size.height
                    ZStack {
                        Circle()
                            .stroke(Color(hex: 0x1C1C1C).opacity(store.tourTouchRipple ? 0 : 0.45), lineWidth: 2.5)
                            .frame(width: store.tourTouchRipple ? 74 : 30, height: store.tourTouchRipple ? 74 : 30)

                        Circle()
                            .fill(Color.white.opacity(0.92))
                            .frame(width: store.tourTouchPressed ? 30 : 36, height: store.tourTouchPressed ? 30 : 36)
                            .overlay(
                                Circle()
                                    .stroke(Color(hex: 0x1C1C1C).opacity(0.85), lineWidth: 2.5)
                            )
                            .shadow(color: Color.black.opacity(0.28), radius: 8, y: 3)

                        Circle()
                            .fill(Color(hex: 0x1C1C1C).opacity(store.tourTouchPressed ? 0.9 : 0.35))
                            .frame(width: store.tourTouchPressed ? 12 : 8, height: store.tourTouchPressed ? 12 : 8)
                    }
                    .position(x: x, y: y)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .zIndex(999)
    }
}
#endif
