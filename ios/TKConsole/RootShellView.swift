import SwiftUI

struct RootShellView: View {
    @Environment(AppStore.self) private var store
    @State private var hideBottomDock = false
    @State private var showQuickAddMenu = false

    var body: some View {
        @Bindable var store = store

        ZStack(alignment: .bottom) {
            TKTheme.canvas.ignoresSafeArea()

            // Active Tab Content
            Group {
                switch store.activeTab {
                case .home:
                    HomeView(hideBottomDock: $hideBottomDock)
                case .inbox:
                    InboxView(hideBottomDock: $hideBottomDock)
                case .schedule:
                    ScheduleView()
                case .projects:
                    ProjectsView(hideBottomDock: $hideBottomDock)
                case .settings:
                    SettingsView()
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            // Quick "+" Add Popover Dimmer + 2-Option Card
            if showQuickAddMenu {
                Color.black.opacity(0.22)
                    .ignoresSafeArea()
                    .onTapGesture {
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                            showQuickAddMenu = false
                        }
                    }

                VStack(alignment: .trailing, spacing: 0) {
                    Spacer()
                    HStack {
                        Spacer()
                        VStack(spacing: 6) {
                            Button {
                                showQuickAddMenu = false
                                store.editingProject = nil
                                store.showNewProjectSheet = true
                            } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: "briefcase.fill")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(.white)
                                        .frame(width: 36, height: 36)
                                        .background(TKTheme.ink)
                                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                                    VStack(alignment: .leading, spacing: 1) {
                                        Text("New Project")
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                        Text("Client, contract & turf KPIs")
                                            .font(.caption2)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                    }
                                    Spacer()
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 10)
                                .background(TKTheme.surfaceSubtle)
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            }
                            .buttonStyle(.plain)

                            Button {
                                showQuickAddMenu = false
                                store.showNewTaskSheet = true
                            } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: "checklist")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(TKTheme.ink)
                                        .frame(width: 36, height: 36)
                                        .background(TKTheme.accentYellow)
                                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                                    VStack(alignment: .leading, spacing: 1) {
                                        Text("New Task")
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                        Text("Add to Schedule & To-Do")
                                            .font(.caption2)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                    }
                                    Spacer()
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 10)
                                .background(TKTheme.surfaceSubtle)
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            }
                            .buttonStyle(.plain)
                        }
                        .padding(10)
                        .frame(width: 236)
                        .background(TKTheme.surface)
                        .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 24, style: .continuous)
                                .stroke(TKTheme.border, lineWidth: 1)
                        )
                        .shadow(color: Color.black.opacity(0.16), radius: 24, y: 10)
                    }
                    .padding(.horizontal, 16)
                    .padding(.bottom, 86)
                }
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }

            // Floating Bottom Pill Navigation + Circular "+" Button
            if !hideBottomDock {
                HStack(spacing: 10) {
                    HStack(spacing: 2) {
                        ForEach(AppTab.allCases) { tab in
                            let isActive = store.activeTab == tab
                            Button {
                                withAnimation(.spring(response: 0.3, dampingFraction: 0.82)) {
                                    showQuickAddMenu = false
                                    store.activeTab = tab
                                }
                            } label: {
                                ZStack(alignment: .topTrailing) {
                                    Image(systemName: tab.systemImage)
                                        .font(.system(size: 18, weight: .semibold))
                                        .foregroundStyle(isActive ? TKTheme.ink : TKTheme.mutedInk)
                                        .frame(maxWidth: .infinity)
                                        .frame(height: 44)
                                        .background(
                                            Group {
                                                if isActive {
                                                    Capsule().fill(TKTheme.surfaceSoft)
                                                }
                                            }
                                        )

                                    if tab == .inbox && !isActive && (store.overview?.counters.needsReply ?? 0) > 0 {
                                        Circle()
                                            .fill(TKTheme.accentRed)
                                            .frame(width: 8, height: 8)
                                            .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                                            .offset(x: -10, y: 8)
                                    }
                                }
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(tab.label)
                        }
                    }
                    .padding(6)
                    .background(.ultraThinMaterial)
                    .background(TKTheme.surface.opacity(0.92))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                    .shadow(color: Color(hex: 0x1C1A17).opacity(0.09), radius: 18, y: 8)

                    Button {
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.8)) {
                            showQuickAddMenu.toggle()
                        }
                    } label: {
                        Image(systemName: "plus")
                            .font(.system(size: 20, weight: .medium))
                            .foregroundStyle(.white)
                            .rotationEffect(.degrees(showQuickAddMenu ? 45 : 0))
                            .frame(width: 56, height: 56)
                            .background(TKTheme.ink)
                            .clipShape(Circle())
                            .shadow(color: Color(hex: 0x1C1A17).opacity(0.22), radius: 14, y: 6)
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Quick Add")
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 10)
            }

            // Toast Banner
            if let toast = store.toastMessage {
                VStack {
                    Spacer()
                    Text(toast)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(TKTheme.ink)
                        .clipShape(Capsule())
                        .shadow(color: Color.black.opacity(0.18), radius: 12, y: 4)
                        .padding(.bottom, hideBottomDock ? 24 : 84)
                }
                .transition(.opacity.combined(with: .move(edge: .bottom)))
            }

            // Gmail-Style Left Sidebar Drawer (Status Changer + 3 Workspaces)
            if store.showWorkspaceDrawer {
                WorkspaceDrawerOverlay()
                    .zIndex(50)
            }
        }
        .sheet(isPresented: $store.showNewTaskSheet) {
            NewTaskSheet()
        }
        .sheet(isPresented: $store.showNewProjectSheet) {
            ProjectFormView(existingProject: store.editingProject)
        }
        .fullScreenCover(isPresented: $store.showTrentAI) {
            TrentAIView()
        }
        .sheet(isPresented: $store.showNotifications) {
            NotificationsView()
        }
    }
}

struct WorkspaceDrawerOverlay: View {
    @Environment(AppStore.self) private var store

    private let statusPresets: [(id: String, label: String, detail: String, tone: String, color: Color)] = [
        ("adelaide", "In Adelaide, SA", "Available for consultations", "available", TKTheme.accentGreen),
        ("onsite", "On Site / Pitch Inspection", "Working on turf — delayed reply", "field", TKTheme.accentYellow),
        ("travel", "Interstate Travel", "Limited phone reception", "travel", TKTheme.accentBlue),
        ("meeting", "In Client Meeting", "Will respond shortly", "busy", TKTheme.accentRed),
    ]

    var body: some View {
        ZStack(alignment: .leading) {
            Color.black.opacity(0.32)
                .ignoresSafeArea()
                .onTapGesture {
                    withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                        store.showWorkspaceDrawer = false
                    }
                }

            VStack(alignment: .leading, spacing: 20) {
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Trent Kelly")
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text(store.overview?.googleAuth?.email ?? "trent@tkturfservices.com.au")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    Spacer()
                    Button {
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                            store.showWorkspaceDrawer = false
                        }
                    } label: {
                        Image(systemName: "xmark")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(TKTheme.secondaryInk)
                            .frame(width: 30, height: 30)
                            .background(TKTheme.surfaceSoft)
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                }

                // Status Changer (Gmail-style)
                VStack(alignment: .leading, spacing: 8) {
                    Text("STATUS")
                        .font(.caption2.weight(.bold))
                        .foregroundStyle(TKTheme.mutedInk)

                    ForEach(statusPresets, id: \.id) { preset in
                        let isSelected = store.overview?.trentStatus.label == preset.label
                        Button {
                            Task {
                                _ = await store.performAction([
                                    "action": "set_status",
                                    "id": preset.id,
                                    "label": preset.label,
                                    "detail": preset.detail,
                                    "tone": preset.tone,
                                ])
                                store.showToast("Status: \(preset.label)")
                            }
                        } label: {
                            HStack(spacing: 10) {
                                Circle()
                                    .fill(preset.color)
                                    .frame(width: 9, height: 9)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(preset.label)
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(TKTheme.ink)
                                    Text(preset.detail)
                                        .font(.caption2)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                }
                                Spacer()
                                if isSelected {
                                    Image(systemName: "checkmark")
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                }
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 9)
                            .background(isSelected ? TKTheme.surfaceSoft : Color.clear)
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                        }
                        .buttonStyle(.plain)
                    }
                }

                Divider()

                // 3 Company Workspaces
                VStack(alignment: .leading, spacing: 8) {
                    Text("WORKSPACES")
                        .font(.caption2.weight(.bold))
                        .foregroundStyle(TKTheme.mutedInk)

                    ForEach(CompanyWorkspaceID.allCases) { company in
                        let isSelected = store.activeCompany == company
                        Button {
                            store.activeCompany = company
                            store.showToast("Switched to \(company.name)")
                            withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                                store.showWorkspaceDrawer = false
                            }
                        } label: {
                            HStack(spacing: 12) {
                                CompanyLogoBadge(company: company, size: 36)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(company.name)
                                        .font(.subheadline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                    Text(company.tagline)
                                        .font(.caption2)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                        .lineLimit(1)
                                }
                                Spacer()
                                if isSelected {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundStyle(TKTheme.ink)
                                }
                            }
                            .padding(.horizontal, 10)
                            .padding(.vertical, 9)
                            .background(isSelected ? TKTheme.surfaceSoft : Color.clear)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        }
                        .buttonStyle(.plain)
                    }
                }

                Spacer()
            }
            .padding(20)
            .frame(width: 300)
            .frame(maxHeight: .infinity)
            .background(TKTheme.surface)
            .shadow(color: Color.black.opacity(0.16), radius: 24, x: 8)
            .transition(.move(edge: .leading))
        }
    }
}
