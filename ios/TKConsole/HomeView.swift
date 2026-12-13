import SwiftUI

struct HomeSuggestItem: Identifiable {
    let id: String
    let tag: String
    let title: String
    let subtitle: String
    let isUrgent: Bool
    let action: () -> Void
}

struct HomeView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var selectedDayIndex = 0
    @State private var suggestIndex = 0
    @State private var analyticsRange: String = "week"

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
                            WonderIcon(name: .chevronDown, size: 13, color: TKTheme.secondaryInk)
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

    private func buildSuggestions(_ ov: OverviewResponse) -> [HomeSuggestItem] {
        var list: [HomeSuggestItem] = []

        if let em = ov.emails.first(where: { $0.status == "unread" }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_email_\(em.id)",
                    tag: em.isLiveGmail ? "Gmail · Urgent" : "Email · Urgent",
                    title: "Reply to \(em.fromName)",
                    subtitle: "\(em.organization) · \(em.subject)",
                    isUrgent: true,
                    action: {
                        store.selectedInboxChannel = .email
                        store.activeTab = .inbox
                        store.deepLinkEmail = em
                    }
                )
            )
        }

        if let chat = ov.conversations.first(where: { $0.unreadByTrent > 0 }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_chat_\(chat.id)",
                    tag: "Live Chat · Urgent",
                    title: "Website Chat: \(chat.visitorName ?? "Visitor")",
                    subtitle: chat.messages.last?.content ?? "New website enquiry",
                    isUrgent: true,
                    action: {
                        store.selectedInboxChannel = .chat
                        store.activeTab = .inbox
                        store.deepLinkChat = chat
                    }
                )
            )
        }

        if let li = ov.linkedin.first(where: { $0.status == "unread" }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_li_\(li.id)",
                    tag: "LinkedIn",
                    title: "LinkedIn: \(li.senderName)",
                    subtitle: li.company,
                    isUrgent: true,
                    action: {
                        store.selectedInboxChannel = .linkedin
                        store.activeTab = .inbox
                        store.deepLinkLinkedIn = li
                    }
                )
            )
        }

        if let bk = ov.bookings.first(where: { $0.status == "confirmed" }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_bk_\(bk.id)",
                    tag: "Upcoming Call",
                    title: "Call with \(bk.name)",
                    subtitle: "\(bk.organization) · \(bk.date) at \(bk.time)",
                    isUrgent: false,
                    action: {
                        store.activeTab = .schedule
                    }
                )
            )
        }

        if let proj = ov.projects.first(where: { $0.status == "active" && $0.milestones.contains(where: { !$0.done }) }),
           let ms = proj.milestones.first(where: { !$0.done }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_proj_\(proj.id)",
                    tag: "Project Milestone",
                    title: proj.name,
                    subtitle: ms.displayTitle,
                    isUrgent: false,
                    action: {
                        if let cid = proj.companyId, let ws = CompanyWorkspaceID(rawValue: cid) {
                            store.activeCompany = ws
                        }
                        store.activeTab = .projects
                        store.deepLinkProjectId = proj.id
                    }
                )
            )
        }

        return list
    }

    private func todaySummaryCard(_ ov: OverviewResponse) -> some View {
        let suggestions = buildSuggestions(ov)

        return VStack(alignment: .leading, spacing: 14) {
            // Top Summary Row (Tapping opens Trent AI full page)
            Button {
                store.showTrentAI = true
            } label: {
                HStack(spacing: 12) {
                    AIAvatarBadge(size: 52)
                    VStack(alignment: .leading, spacing: 3) {
                        Text("Today Summary")
                            .font(.caption.weight(.bold))
                            .foregroundStyle(TKTheme.accentGreen)
                        Text("\(ov.checklistSummary.remaining) tasks left · \(ov.checklistSummary.urgentRemaining) urgent")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        HStack(spacing: 3) {
                            Text("Tap for detail")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.accentGreen)
                            WonderIcon(name: .chevronRight, size: 12, color: TKTheme.accentGreen)
                        }
                    }
                    Spacer()
                }
                .padding(13)
                .background(TKTheme.accentGreenSoft.opacity(0.78))
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            }
            .buttonStyle(.plain)

            // Swipeable AI Suggest Carousel (Swipe between suggestions & tap to jump straight to action!)
            if !suggestions.isEmpty {
                VStack(spacing: 8) {
                    TabView(selection: $suggestIndex) {
                        ForEach(Array(suggestions.enumerated()), id: \.element.id) { idx, item in
                            Button {
                                item.action()
                            } label: {
                                HStack(spacing: 10) {
                                    RoundedRectangle(cornerRadius: 3)
                                        .fill(item.isUrgent ? TKTheme.accentRed : TKTheme.accentGreen)
                                        .frame(width: 4, height: 42)
                                    VStack(alignment: .leading, spacing: 3) {
                                        HStack(spacing: 6) {
                                            Text("AI SUGGEST · \(item.tag.uppercased())")
                                                .font(.system(size: 9, weight: .bold))
                                                .foregroundStyle(item.isUrgent ? TKTheme.accentRed : TKTheme.accentGreen)
                                            Spacer()
                                            Text("Open →")
                                                .font(.caption2.weight(.bold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        Text(item.title)
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                            .lineLimit(1)
                                        Text(item.subtitle)
                                            .font(.caption)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                            .lineLimit(1)
                                    }
                                }
                                .padding(.horizontal, 12)
                                .padding(.vertical, 10)
                                .background(TKTheme.surfaceSubtle)
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                .overlay(
                                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                                        .stroke(TKTheme.border, lineWidth: 1)
                                )
                            }
                            .buttonStyle(.plain)
                            .tag(idx)
                        }
                    }
                    .tabViewStyle(.page(indexDisplayMode: .never))
                    .frame(height: 76)

                    // Subtle swipe page indicator dots
                    if suggestions.count > 1 {
                        HStack(spacing: 5) {
                            ForEach(0..<suggestions.count, id: \.self) { idx in
                                Capsule()
                                    .fill(idx == suggestIndex ? TKTheme.ink : TKTheme.mutedInk.opacity(0.3))
                                    .frame(width: idx == suggestIndex ? 16 : 5, height: 5)
                                    .animation(.spring(response: 0.25, dampingFraction: 0.8), value: suggestIndex)
                            }
                            Spacer()
                            Text("Swipe for next")
                                .font(.system(size: 10, weight: .medium))
                                .foregroundStyle(TKTheme.mutedInk)
                        }
                        .padding(.horizontal, 4)
                    }
                }
            }

            // Progress Bar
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

    private func yourDayCard(_ ov: OverviewResponse) -> some View {
        let cal = Calendar.current
        let today = Date()
        let days = (0..<7).compactMap { cal.date(byAdding: .day, value: $0, to: today) }
        let callsCount = ov.bookings.filter { $0.status == "confirmed" }.count
        let openTasks = ov.checklistSummary.remaining

        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Your day")
                        .font(.headline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    Text("\(callsCount) calls · \(openTasks) open items")
                        .font(.caption)
                        .foregroundStyle(TKTheme.secondaryInk)
                }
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

            // Day Focus Timeline Bar (Matches PWA!)
            VStack(spacing: 6) {
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .fill(TKTheme.surfaceSoft)
                        HStack(spacing: 4) {
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(TKTheme.accentBlueSoft)
                                .frame(width: geo.size.width * 0.2)
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(TKTheme.accentYellowSoft)
                                .frame(width: geo.size.width * 0.3)
                            Spacer()
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(TKTheme.accentGreenSoft)
                                .frame(width: geo.size.width * 0.2)
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(TKTheme.accentRedSoft)
                                .frame(width: geo.size.width * 0.16)
                        }
                        .padding(4)

                        // Current time vertical pin
                        VStack(spacing: 0) {
                            Circle().fill(TKTheme.ink).frame(width: 7, height: 7)
                            Rectangle().fill(TKTheme.ink).frame(width: 1.5, height: 34)
                        }
                        .offset(x: geo.size.width * 0.42, y: -3)
                    }
                }
                .frame(height: 36)

                HStack {
                    ForEach(["8", "10", "12", "2", "4", "6", "8"], id: \.self) { hr in
                        Text(hr)
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(TKTheme.mutedInk)
                        if hr != "8" || false { Spacer() }
                    }
                }

                HStack(spacing: 14) {
                    legendDot(color: TKTheme.accentBlue, label: "\(callsCount) calls")
                    legendDot(color: TKTheme.accentYellow, label: "Field focus")
                    legendDot(color: TKTheme.accentGreen, label: "\(openTasks) tasks")
                    Spacer()
                }
            }

            // 7-Day Strip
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
                            Circle()
                                .fill(idx == 1 || idx == 3 ? (isSelected ? TKTheme.accentYellow : TKTheme.accentGreen) : Color.clear)
                                .frame(width: 4, height: 4)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 9)
                        .background(isSelected ? TKTheme.ink : TKTheme.surfaceSubtle)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .tkCard()
    }

    private func legendDot(color: Color, label: String) -> some View {
        HStack(spacing: 5) {
            RoundedRectangle(cornerRadius: 3)
                .fill(color)
                .frame(width: 8, height: 8)
            Text(label)
                .font(.caption2.weight(.medium))
                .foregroundStyle(TKTheme.secondaryInk)
        }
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
                        WonderIcon(name: .chevronRight, size: 12, color: TKTheme.secondaryInk)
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
                            .frame(width: 4, height: 46)

                        VStack(alignment: .leading, spacing: 4) {
                            Text(item.title)
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(item.done ? TKTheme.mutedInk : TKTheme.ink)
                                .strikethrough(item.done)
                                .lineLimit(1)
                            Text(item.subtitle)
                                .font(.caption)
                                .foregroundStyle(TKTheme.secondaryInk)
                                .lineLimit(1)
                            HStack(spacing: 6) {
                                if item.priority == "urgent" {
                                    Text("Urgent")
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundStyle(.white)
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 2)
                                        .background(TKTheme.accentRed)
                                        .clipShape(Capsule())
                                }
                                Text(item.source.capitalized)
                                    .font(.caption2)
                                    .foregroundStyle(TKTheme.mutedInk)
                            }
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
                            WonderIcon(
                                name: item.done ? .circleCheckFilled : .circle,
                                size: 22,
                                color: item.done ? TKTheme.accentGreen : TKTheme.mutedInk
                            )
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
                        WonderIcon(name: .chevronRight, size: 12, color: TKTheme.secondaryInk)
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
        let rawBucket = analyticsRange == "today" ? ov.analytics.today : ov.analytics.week
        let scale = store.activeCompany.analyticsScale
        let visits = max(1, Int(Double(rawBucket.visits) * scale))
        let unique = max(1, Int(Double(rawBucket.uniqueVisitors) * scale))
        let locs = rawBucket.topLocations.prefix(5)
        let maxLoc = max(1, locs.map(\.count).max() ?? 1)
        let maxPage = max(1, rawBucket.topPages.map(\.count).max() ?? 1)

        return VStack(alignment: .leading, spacing: 14) {
            // Website Visitors Card with 24h / 7d Toggle + Bar Chart (Matches PWA!)
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Website Visitors")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text("\(unique) unique · \(visits) views")
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    Spacer()
                    HStack(spacing: 2) {
                        ForEach([("today", "24h"), ("week", "7d")], id: \.0) { key, label in
                            Button {
                                analyticsRange = key
                            } label: {
                                Text(label)
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(analyticsRange == key ? .white : TKTheme.secondaryInk)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 5)
                                    .background(analyticsRange == key ? TKTheme.ink : Color.clear)
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(3)
                    .background(TKTheme.surfaceSoft)
                    .clipShape(Capsule())
                }

                // Location Columns
                HStack(alignment: .bottom, spacing: 10) {
                    ForEach(Array(locs)) { loc in
                        let isPeak = loc.count == maxLoc
                        VStack(spacing: 5) {
                            Text("\(loc.count)")
                                .font(.system(size: 10, weight: .bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(isPeak ? TKTheme.ink : Color(hex: 0xDDDAD4))
                                .frame(height: max(22, 68 * CGFloat(loc.count) / CGFloat(maxLoc)))
                            Text(loc.label.components(separatedBy: " · ").first ?? loc.label)
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundStyle(TKTheme.secondaryInk)
                                .lineLimit(1)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
                .padding(14)
                .background(TKTheme.surfaceSoft)
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            }
            .tkCard()

            // Most Visited Pages Card
            if !rawBucket.topPages.isEmpty {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Most Visited Pages")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    ForEach(rawBucket.topPages.prefix(4)) { page in
                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(page.label)
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.ink)
                                    .lineLimit(1)
                                Spacer()
                                Text("\(page.count)")
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            GeometryReader { geo in
                                ZStack(alignment: .leading) {
                                    Capsule().fill(TKTheme.surfaceSoft)
                                    Capsule()
                                        .fill(TKTheme.ink)
                                        .frame(width: max(12, geo.size.width * CGFloat(page.count) / CGFloat(maxPage)))
                                }
                            }
                            .frame(height: 6)
                        }
                    }
                }
                .tkCard()
            }
        }
    }
}
