import SwiftUI

@main
struct TKConsoleApp: App {
    @State private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            Group {
                if store.showOnboarding {
                    OnboardingView()
                } else {
                    RootShellView()
                }
            }
            .environment(store)
            .environment(\.dynamicTypeSize, .xLarge)
            .preferredColorScheme(.light)
            .onOpenURL { url in
                store.handleOAuthCallback(url: url)
            }
            .task {
                await store.loadOverview()
            }
        }
    }
}
