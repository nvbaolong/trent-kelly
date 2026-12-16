import SwiftUI

struct HomeSuggestItem: Identifiable {
    let id: String
    let tag: String
    let title: String
    let isUrgent: Bool
    let action: () -> Void
}

struct HomeView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @State private var selectedDate: Date = Calendar.current.startOfDay(for: Date())
    @State private var suggestIndex = 0
    @State private var analyticsRange: String = "week"

    private var selectedDateISO: String {
        let fmt = DateFormatter()
        fmt.dateFormat = "yyyy-MM-dd"
        return fmt.string(from: selectedDate)
    }

    private var activeDayTaskHeading: String {
        if Calendar.current.isDateInToday(selectedDate) {
            return "Today's Task"
        }
        let weekday = selectedDate.formatted(.dateTime.weekday(.wide))
        return "\(weekday)'s Task"
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    headerBar

                    if let ov = store.overview {
                        todaySummaryCard(ov)
                        compactCalendarCard(ov)
                        todayTasksSection(ov)
                        activeProjectsSection
                        if !store.isRentalWorkspace {
                            analyticsSection(ov)
                        }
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
                        Text("Morning, Trent")
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        HStack(spacing: 4) {
                            Text(store.activeCompany.name)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            WonderIcon(name: .chevronDown, size: 12, color: TKTheme.secondaryInk)
                        }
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
                        store.switchWorkspace(to: all[nextIdx])
                        store.showToast("Switched to \(all[nextIdx].name)")
                    }
            )

            Spacer()

            Button {
                store.showNotifications = true
            } label: {
                ZStack(alignment: .topTrailing) {
                    WonderIcon(name: .bell, size: 18, color: TKTheme.ink)
                        .frame(width: 40, height: 40)
                        .tkLiquidGlassCapsule(tint: .white, dark: false)

                    if store.unreadNotificationsCount > 0 {
                        Text("\(store.unreadNotificationsCount)")
                            .font(.system(size: 9, weight: .bold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 5)
                            .frame(minWidth: 18, minHeight: 18)
                            .background(TKTheme.accentRed)
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(TKTheme.canvas, lineWidth: 2))
                            .offset(x: 3, y: -3)
                    }
                }
            }
            .buttonStyle(.plain)
        }
    }

    private func buildSuggestions(_ ov: OverviewResponse) -> [HomeSuggestItem] {
        var list: [HomeSuggestItem] = []

        if store.isRentalWorkspace {
            if let overdue = store.workspaceProjects.first(where: { $0.rentStatus == "overdue" }) {
                let amt = Int(overdue.rentAmountAud ?? 0)
                let per = overdue.rentPeriod ?? "wk"
                list.append(
                    HomeSuggestItem(
                        id: "sug_rent_\(overdue.id)",
                        tag: "Rent Overdue",
                        title: "\(overdue.clientName) · $\(amt)/\(per) (\(overdue.venue))",
                        isUrgent: true,
                        action: {
                            store.activeTab = .projects
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                                store.deepLinkProjectId = overdue.id
                            }
                        }
                    )
                )
            }
            if let sms = store.workspaceTenantSms.first(where: { $0.status == "unread" }) {
                list.append(
                    HomeSuggestItem(
                        id: "sug_sms_\(sms.id)",
                        tag: "Tenant SMS",
                        title: "Message \(sms.tenantName) (\(sms.property))",
                        isUrgent: true,
                        action: {
                            store.selectedInboxChannel = .sms
                            store.activeTab = .inbox
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                                store.deepLinkTenantSms = sms
                            }
                        }
                    )
                )
            }
            if let em = store.workspaceEmails.first(where: { $0.status == "unread" }) {
                list.append(
                    HomeSuggestItem(
                        id: "sug_rem_\(em.id)",
                        tag: "Email",
                        title: "Reply to \(em.fromName) · \(em.subject)",
                        isUrgent: false,
                        action: {
                            store.selectedInboxChannel = .email
                            store.activeTab = .inbox
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                                store.deepLinkEmail = em
                            }
                        }
                    )
                )
            }
            if let bk = store.workspaceBookings.first(where: { $0.status == "confirmed" }) {
                list.append(
                    HomeSuggestItem(
                        id: "sug_rbk_\(bk.id)",
                        tag: "Calendar",
                        title: "\(bk.name) · \(bk.time)",
                        isUrgent: false,
                        action: {
                            store.activeTab = .schedule
                        }
                    )
                )
            }
            return list
        }

        if let em = store.workspaceEmails.first(where: { $0.status == "unread" }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_email_\(em.id)",
                    tag: em.isLiveGmail ? "Gmail" : "Email · Urgent",
                    title: "Answer \(em.fromName) (\(em.organization))",
                    isUrgent: true,
                    action: {
                        store.selectedInboxChannel = .email
                        store.activeTab = .inbox
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                            store.deepLinkEmail = em
                        }
                    }
                )
            )
        }

        if let chat = ov.conversations.first(where: { $0.unreadByTrent > 0 }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_chat_\(chat.id)",
                    tag: "Live Chat",
                    title: "Reply to \(chat.visitorName ?? "Visitor") in live chat",
                    isUrgent: true,
                    action: {
                        store.selectedInboxChannel = .chat
                        store.activeTab = .inbox
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                            store.deepLinkChat = chat
                        }
                    }
                )
            )
        }

        if let bk = store.workspaceBookings.first(where: { $0.status == "confirmed" }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_bk_\(bk.id)",
                    tag: "Schedule · Call",
                    title: "Prep brief before \(bk.name) call (\(bk.time))",
                    isUrgent: false,
                    action: {
                        store.activeTab = .schedule
                    }
                )
            )
        }

        if let proj = ov.projects.first(where: { $0.companyId != "tk_rentals" && $0.status == "active" && $0.milestones.contains(where: { !$0.done }) }),
           let ms = proj.milestones.first(where: { !$0.done }) {
            list.append(
                HomeSuggestItem(
                    id: "sug_proj_\(proj.id)",
                    tag: "Project",
                    title: "\(proj.clientName): \(ms.displayTitle)",
                    isUrgent: false,
                    action: {
                        if let cid = proj.companyId, let ws = CompanyWorkspaceID(rawValue: cid) {
                            store.activeCompany = ws
                        }
                        store.activeTab = .projects
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                            store.deepLinkProjectId = proj.id
                        }
                    }
                )
            )
        }

        return list
    }

    // 1. Warm Alabaster Monochrome Today Summary Card (Matches PWA Production 100%)
    private func todaySummaryCard(_ ov: OverviewResponse) -> some View {
        let suggestions = buildSuggestions(ov)
        let summary = store.workspaceChecklistSummary

        return VStack(alignment: .leading, spacing: 14) {
            Button {
                store.showTrentAI = true
            } label: {
                HStack(spacing: 12) {
                    AIAvatarBadge(size: 46)
                        .frame(width: 56, height: 56)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .stroke(TKTheme.border, lineWidth: 1)
                        )

                    VStack(alignment: .leading, spacing: 3) {
                        Text(summary.remaining > 0
                             ? "\(summary.remaining) tasks left today"
                             : "All tasks complete")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                            .lineLimit(1)
                        Text(summary.urgentRemaining > 0
                             ? (store.isRentalWorkspace
                                ? "\(summary.urgentRemaining) urgent · rent & messages"
                                : "\(summary.urgentRemaining) urgent across all businesses")
                             : (store.isRentalWorkspace
                                ? "All rents & properties on track"
                                : "All businesses on track"))
                            .font(.caption)
                            .foregroundStyle(TKTheme.secondaryInk)
                            .lineLimit(1)
                    }

                    Spacer(minLength: 0)
                }
            }
            .buttonStyle(.plain)

            // Swipeable AI Suggest Pill (Monochrome #F4F3F0 — Swipe + Tap to Action!)
            if !suggestions.isEmpty {
                VStack(spacing: 6) {
                    TabView(selection: $suggestIndex) {
                        ForEach(Array(suggestions.enumerated()), id: \.element.id) { idx, item in
                            Button {
                                item.action()
                            } label: {
                                VStack(alignment: .leading, spacing: 5) {
                                    HStack {
                                        HStack(spacing: 4) {
                                            WonderIcon(name: .star, size: 11, color: TKTheme.ink)
                                            Text("NEXT · \(item.tag.uppercased())")
                                                .font(.system(size: 10, weight: .bold))
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                        Spacer()
                                        HStack(spacing: 4) {
                                            ForEach(0..<suggestions.count, id: \.self) { dot in
                                                Capsule()
                                                    .fill(dot == suggestIndex ? TKTheme.ink : Color(hex: 0xCBC8C2))
                                                    .frame(width: dot == suggestIndex ? 14 : 5, height: 4)
                                            }
                                        }
                                    }

                                    HStack(spacing: 6) {
                                        Text(item.title)
                                            .font(.caption.weight(.semibold))
                                            .foregroundStyle(TKTheme.ink)
                                            .lineLimit(1)
                                        Spacer()
                                        WonderIcon(name: .chevronRight, size: 13, color: TKTheme.secondaryInk)
                                    }
                                }
                                .padding(.horizontal, 14)
                                .padding(.vertical, 10)
                                .background(TKTheme.surfaceSoft)
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            }
                            .buttonStyle(.plain)
                            .tag(idx)
                        }
                    }
                    .tabViewStyle(.page(indexDisplayMode: .never))
                    .frame(height: 64)
                }
            }

            // Compact Progress Bar (Left) Inline with Check now Button (Right)
            VStack(spacing: 10) {
                Divider().overlay(Color(hex: 0xF2F0EC))
                HStack(alignment: .center, spacing: 14) {
                    VStack(alignment: .leading, spacing: 5) {
                        GeometryReader { geo in
                            ZStack(alignment: .leading) {
                                Capsule().fill(TKTheme.canvas)
                                Capsule()
                                    .fill(TKTheme.ink)
                                    .frame(width: max(12, geo.size.width * CGFloat(summary.pct) / 100.0))
                            }
                        }
                        .frame(height: 6)

                        HStack {
                            Text("\(summary.done) of \(summary.total) done")
                                .font(.caption2.weight(.medium))
                                .foregroundStyle(TKTheme.secondaryInk)
                            Spacer()
                            Text("\(summary.pct)%")
                                .font(.caption2.monospaced().weight(.semibold))
                                .foregroundStyle(TKTheme.ink)
                        }
                    }

                    Button {
                        store.showTrentAI = true
                    } label: {
                        Text("Check now")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 9)
                            .background(TKTheme.ink)
                            .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .tkCard()
    }

    // 2. Borderless Minimal Calendar Section on Home (Matches Schedule Active/Inactive Strip + Meetings Only If Active Day Has Them)
    private func compactCalendarCard(_ ov: OverviewResponse) -> some View {
        let cal = Calendar.current
        let today = cal.startOfDay(for: Date())
        let days = (0..<7).compactMap { cal.date(byAdding: .day, value: $0, to: today) }
        let isoFmt = DateFormatter()
        isoFmt.dateFormat = "yyyy-MM-dd"
        let activeISO = selectedDateISO
        let activeDayMeetings = store.workspaceBookings.filter {
            $0.status == "confirmed" && $0.date == activeISO
        }

        return VStack(alignment: .leading, spacing: 12) {
            // Simple Section Header (No Card Background — Matches Today's Task!)
            HStack {
                Text("Calendar")
                    .font(.headline.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Button {
                    store.activeTab = .schedule
                } label: {
                    HStack(spacing: 3) {
                        Text("Full Calendar")
                            .font(.caption.weight(.semibold))
                        WonderIcon(name: .chevronRight, size: 12, color: TKTheme.secondaryInk)
                    }
                    .foregroundStyle(TKTheme.secondaryInk)
                }
                .buttonStyle(.plain)
            }

            // 7-Day Strip (Same Active White Pill / Transparent Inactive UI as Schedule!)
            HStack(spacing: 4) {
                ForEach(days, id: \.self) { date in
                    let isSelected = cal.isDate(date, inSameDayAs: selectedDate)
                    let isToday = cal.isDateInToday(date)
                    let dIso = isoFmt.string(from: date)
                    let hasMeeting = store.workspaceBookings.contains(where: { $0.status == "confirmed" && $0.date == dIso })
                    let isBlocked = ov.blackoutDates.contains(dIso)

                    Button {
                        withAnimation(.spring(response: 0.24, dampingFraction: 0.85)) {
                            selectedDate = date
                        }
                    } label: {
                        VStack(spacing: 5) {
                            VStack(spacing: 3) {
                                Text(date.formatted(.dateTime.weekday(.abbreviated)))
                                    .font(.system(size: 10, weight: .medium))
                                    .foregroundStyle(isSelected ? TKTheme.secondaryInk : TKTheme.mutedInk)
                                Text(date.formatted(.dateTime.day()))
                                    .font(.subheadline.weight(isSelected ? .bold : .semibold))
                                    .foregroundStyle(TKTheme.ink)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .background(isSelected ? Color.white : Color.clear)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 16, style: .continuous)
                                    .stroke(isSelected ? TKTheme.border : Color.clear, lineWidth: 1)
                            )
                            .shadow(color: isSelected ? Color.black.opacity(0.05) : .clear, radius: 8, y: 3)

                            Circle()
                                .fill(
                                    isBlocked
                                        ? TKTheme.accentRed
                                        : (hasMeeting ? TKTheme.ink : (isToday ? Color(hex: 0xE87A3E) : Color.clear))
                                )
                                .frame(width: 5, height: 5)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }

            // Show Meetings ONLY when the active selected day has meetings
            if !activeDayMeetings.isEmpty {
                VStack(spacing: 8) {
                    ForEach(activeDayMeetings) { b in
                        Button {
                            store.activeTab = .schedule
                        } label: {
                            HStack(spacing: 10) {
                                RoundedRectangle(cornerRadius: 2)
                                    .fill(TKTheme.accentBlue)
                                    .frame(width: 3.5, height: 34)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(b.name)
                                        .font(.subheadline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                    Text("\(b.organization) · \(b.time)")
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                }
                                Spacer()
                                WonderIcon(name: .chevronRight, size: 13, color: TKTheme.mutedInk)
                            }
                            .tkCard(cornerRadius: 18, padding: 13)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private func todayTasksSection(_ ov: OverviewResponse) -> some View {
        let items = Array(store.workspaceChecklist.prefix(4))
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(activeDayTaskHeading)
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
                            .frame(width: 3.5, height: 42)

                        VStack(alignment: .leading, spacing: 3) {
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
                                await store.toggleChecklistItem(item)
                            }
                        } label: {
                            Group {
                                if store.togglingIds.contains(item.id) {
                                    ProgressView()
                                        .controlSize(.small)
                                        .tint(TKTheme.ink)
                                } else {
                                    WonderIcon(
                                        name: item.done ? .circleCheckFilled : .circle,
                                        size: 22,
                                        color: item.done ? TKTheme.accentGreen : TKTheme.mutedInk
                                    )
                                }
                            }
                            .frame(width: 26, height: 26)
                        }
                        .buttonStyle(.plain)
                        .disabled(store.togglingIds.contains(item.id))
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
                Text(store.isRentalWorkspace ? "Tenants" : "Active Projects")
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
                Text(store.isRentalWorkspace ? "No tenants yet." : "No active projects in \(store.activeCompany.name).")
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
                                if store.isRentalWorkspace {
                                    VStack(alignment: .leading, spacing: 10) {
                                        HStack(alignment: .top) {
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(project.clientName)
                                                    .font(.subheadline.weight(.bold))
                                                    .foregroundStyle(TKTheme.ink)
                                                    .lineLimit(1)
                                                Text(project.venue.isEmpty ? project.name : project.venue)
                                                    .font(.caption)
                                                    .foregroundStyle(TKTheme.secondaryInk)
                                                    .lineLimit(1)
                                            }
                                            Spacer(minLength: 6)
                                            RentStatusGhostBadge(rentStatus: project.rentStatus)
                                        }

                                        Divider()

                                        HStack {
                                            Text("$\(Int(project.rentAmountAud ?? 0).formatted())/\(project.rentPeriod ?? "wk")")
                                                .font(.caption.monospaced().weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                            Spacer()
                                            Text("Due \(project.nextDueDate ?? "—")")
                                                .font(.caption2.monospaced())
                                                .foregroundStyle(TKTheme.secondaryInk)
                                        }
                                    }
                                    .frame(width: 224)
                                    .tkCard(cornerRadius: 22, padding: 15)
                                } else {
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
                                            ProjectStatusGhostBadge(status: project.status)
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
        let visits = max(1, Int(Double(rawBucket.pageViews) * scale))
        let unique = max(1, Int(Double(rawBucket.uniqueVisitors) * scale))
        let locs = rawBucket.topLocations.prefix(5)
        let maxLoc = max(1, locs.map(\.count).max() ?? 1)
        let maxPage = max(1, rawBucket.topPages.map(\.count).max() ?? 1)

        return VStack(alignment: .leading, spacing: 14) {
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
