import SwiftUI

struct HomeView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var selectedDayIndex = 0

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    headerBar

                    if let ov = store.overview {
                        todaySummaryCard(ov)
                        yourDayCard(ov)
                        todayTasksSection(ov)
                        activeProjectsSection
                        analyticsSection(ov)
                    } else if store.isLoading {
                        ProgressView("Syncing TK Console...")
                            .padding(.vertical, 80)
                    } else {
                        ContentUnavailableView(
                            "Offline",
                            systemImage: "wifi.slash",
                            description: Text("Pull down to retry syncing with TK Console.")
                        )
                        .padding(.vertical, 60)
                    }
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 108)
            }
            .background(TKTheme.canvas)
            .refreshable {
                await store.loadOverview(silent: true)
            }
            .navigationBarHidden(true)
            .onAppear { hideBottomDock = false }
        }
    }

    private var headerBar: some View {
        HStack(spacing: 12) {
            Button {
                withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                    store.showWorkspaceDrawer = true
                }
            } label: {
                HStack(spacing: 10) {
                    CompanyLogoBadge(company: store.activeCompany, size: 42)
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 4) {
                            Text(store.activeCompany.name)
                                .font(.headline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                            Image(systemName: "chevron.down")
                                .font(.caption2.weight(.bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                        }
                        Text(store.overview?.trentStatus.label ?? "In Adelaide, SA")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                }
            }
            .buttonStyle(.plain)
            .gesture(
                DragGesture(minimumDistance: 24)
                    .onEnded { value in
                        let all = CompanyWorkspaceID.allCases
                        guard let idx = all.firstIndex(of: store.activeCompany) else { return }
                        let nextIdx = value.translation.width < 0
                            ? (idx + 1) % all.count
                            : (idx - 1 + all.count) % all.count
                        store.activeCompany = all[nextIdx]
                        store.showToast("Switched to \(all[nextIdx].name)")
                    }
            )

            Spacer()

            Button {
                store.showNotifications = true
            } label: {
                HStack(spacing: 6) {
                    if store.unreadNotificationsCount > 0 {
                        Text("\(store.unreadNotificationsCount)")
                            .font(.caption2.weight(.bold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 7)
                            .padding(.vertical, 3)
                            .background(TKTheme.accentRed)
                            .clipShape(Capsule())
                    }
                    WonderIcon(name: .bell, size: 18, color: TKTheme.ink)
                }
                .padding(.horizontal, 12)
                .frame(height: 40)
                .tkLiquidGlassCapsule(tint: .white, dark: false)
            }
            .buttonStyle(.plain)
        }
    }

    private func todaySummaryCard(_ ov: OverviewResponse) -> some View {
        Button {
            store.showTrentAI = true
        } label: {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 14) {
                    AIAvatarBadge(size: 52)
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Today Summary")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(TKTheme.accentGreen)
                        Text("\(ov.checklistSummary.remaining) tasks left today · \(ov.checklistSummary.urgentRemaining) urgent")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                            .multilineTextAlignment(.leading)
                        HStack(spacing: 4) {
                            Text("Tap for detail")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.accentGreen)
                            Image(systemName: "chevron.right")
                                .font(.caption2.weight(.bold))
                                .foregroundStyle(TKTheme.accentGreen)
                        }
                    }
                    Spacer()
                }
                .padding(14)
                .background(TKTheme.accentGreenSoft.opacity(0.75))
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))

                VStack(spacing: 6) {
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(TKTheme.surfaceSoft)
                            Capsule()
                                .fill(TKTheme.accentGreen)
                                .frame(width: max(18, geo.size.width * CGFloat(ov.checklistSummary.pct) / 100.0))
                        }
                    }
                    .frame(height: 10)

                    HStack {
                        Text("\(ov.checklistSummary.done) of \(ov.checklistSummary.total) done")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                        Spacer()
                        Text("\(ov.checklistSummary.pct)%")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(TKTheme.accentGreen)
                    }
                }
            }
            .tkCard()
        }
        .buttonStyle(.plain)
    }

    private func yourDayCard(_ ov: OverviewResponse) -> some View {
        let cal = Calendar.current
        let today = Date()
        let days = (0..<7).compactMap { cal.date(byAdding: .day, value: $0, to: today) }

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Your day")
                    .font(.headline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Button {
                    store.activeTab = .schedule
                } label: {
                    Text("Full Calendar")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(TKTheme.accentGreen)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(TKTheme.accentGreenSoft)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }

            HStack(spacing: 6) {
                ForEach(Array(days.enumerated()), id: \.offset) { idx, date in
                    let isSelected = idx == selectedDayIndex
                    Button {
                        selectedDayIndex = idx
                    } label: {
                        VStack(spacing: 4) {
                            Text(date.formatted(.dateTime.weekday(.abbreviated)))
                                .font(.caption2.weight(.medium))
                                .foregroundStyle(isSelected ? .white.opacity(0.8) : TKTheme.secondaryInk)
                            Text(date.formatted(.dateTime.day()))
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(isSelected ? .white : TKTheme.ink)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 10)
                        .background(isSelected ? TKTheme.ink : TKTheme.surfaceSubtle)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .tkCard()
    }

    private func todayTasksSection(_ ov: OverviewResponse) -> some View {
        let items = Array(ov.dailyChecklist.prefix(4))
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Today's Task")
                    .font(.headline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Button {
                    store.activeTab = .schedule
                } label: {
                    HStack(spacing: 3) {
                        Text("See all")
                            .font(.caption.weight(.semibold))
                        Image(systemName: "chevron.right")
                            .font(.caption2.weight(.bold))
                    }
                    .foregroundStyle(TKTheme.secondaryInk)
                }
                .buttonStyle(.plain)
            }

            VStack(spacing: 10) {
                ForEach(items) { item in
                    HStack(spacing: 12) {
                        RoundedRectangle(cornerRadius: 3)
                            .fill(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.accentGreen)
                            .frame(width: 4, height: 38)

                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.title)
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(item.done ? TKTheme.mutedInk : TKTheme.ink)
                                .strikethrough(item.done)
                                .lineLimit(1)
                            Text(item.subtitle)
                                .font(.caption)
                                .foregroundStyle(TKTheme.secondaryInk)
                                .lineLimit(1)
                        }

                        Spacer()

                        Button {
                            Task {
                                _ = await store.performAction([
                                    "action": "toggle_checklist_item",
                                    "source": item.source,
                                    "sourceId": item.sourceId,
                                    "done": !item.done,
                                ])
                            }
                        } label: {
                            Image(systemName: item.done ? "checkmark.circle.fill" : "circle")
                                .font(.title3)
                                .foregroundStyle(item.done ? TKTheme.accentGreen : TKTheme.mutedInk)
                        }
                        .buttonStyle(.plain)
                    }
                    .tkCard(cornerRadius: 20, padding: 14)
                }
            }
        }
    }

    private var activeProjectsSection: some View {
        let activeProjects = store.workspaceProjects.filter { $0.status == "active" || $0.status == "planning" }
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Active Projects")
                    .font(.headline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Button {
                    store.activeTab = .projects
                } label: {
                    HStack(spacing: 3) {
                        Text("View all")
                            .font(.caption.weight(.semibold))
                        Image(systemName: "chevron.right")
                            .font(.caption2.weight(.bold))
                    }
                    .foregroundStyle(TKTheme.secondaryInk)
                }
                .buttonStyle(.plain)
            }

            if activeProjects.isEmpty {
                Text("No active projects in \(store.activeCompany.name).")
                    .font(.caption)
                    .foregroundStyle(TKTheme.secondaryInk)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .tkCard(cornerRadius: 20, padding: 16)
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(activeProjects) { project in
                            NavigationLink {
                                ProjectDetailView(projectId: project.id, hideBottomDock: $hideBottomDock)
                            } label: {
                                VStack(alignment: .leading, spacing: 10) {
                                    if let photo = project.photos?.first, !photo.isEmpty {
                                        BundleImageView(filename: photo, contentMode: .fill)
                                            .frame(height: 92)
                                            .frame(maxWidth: .infinity)
                                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                                    }

                                    HStack {
                                        Text(project.code)
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(TKTheme.secondaryInk)
                                        Spacer()
                                        Text(project.status.capitalized)
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(TKTheme.accentGreen)
                                            .padding(.horizontal, 8)
                                            .padding(.vertical, 3)
                                            .background(TKTheme.accentGreenSoft)
                                            .clipShape(Capsule())
                                    }

                                    Text(project.name)
                                        .font(.subheadline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                        .lineLimit(2)
                                        .multilineTextAlignment(.leading)

                                    Text(project.clientName)
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                        .lineLimit(1)

                                    Divider()

                                    HStack {
                                        Text("$\(Int(project.contractValueAud).formatted())")
                                            .font(.caption.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                        Spacer()
                                        Text("\(project.visitsCompleted)/\(project.visitsPlanned) visits")
                                            .font(.caption2)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                    }
                                }
                                .frame(width: 224)
                                .tkCard(cornerRadius: 22, padding: 15)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
        }
    }

    private func analyticsSection(_ ov: OverviewResponse) -> some View {
        let scale = store.activeCompany.analyticsScale
        let visits = max(1, Int(Double(ov.analytics.week.visits) * scale))
        let unique = max(1, Int(Double(ov.analytics.week.uniqueVisitors) * scale))

        return VStack(alignment: .leading, spacing: 12) {
            Text("Website Overview · \(store.activeCompany.shortName)")
                .font(.headline.weight(.bold))
                .foregroundStyle(TKTheme.ink)

            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Weekly Visits")
                        .font(.caption)
                        .foregroundStyle(TKTheme.secondaryInk)
                    Text("\(visits)")
                        .font(.title2.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .tkCard(cornerRadius: 20, padding: 14)

                VStack(alignment: .leading, spacing: 4) {
                    Text("Unique Visitors")
                        .font(.caption)
                        .foregroundStyle(TKTheme.secondaryInk)
                    Text("\(unique)")
                        .font(.title2.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .tkCard(cornerRadius: 20, padding: 14)
            }
        }
    }
}
