import SwiftUI

struct ScheduleView: View {
    @Environment(AppStore.self) private var store
    @State private var selectedDate = Date()
    @State private var showFullMonth = false
    @State private var showBlackoutDrawer = false
    @State private var todoFilter = "all"
    @State private var aiAssistTask: DailyChecklistItem?

    private var filteredTasks: [DailyChecklistItem] {
        store.workspaceChecklist.filter { item in
            if item.source == "booking" { return false }
            switch todoFilter {
            case "pending": return !item.done
            case "urgent": return item.priority == "urgent" && !item.done
            case "done": return item.done
            default: return true
            }
        }
    }

    private var visibleBookings: [BookingRecord] {
        store.workspaceBookings.filter { b in
            if b.status == "cancelled" { return false }
            switch todoFilter {
            case "pending", "urgent": return b.status == "confirmed"
            case "done": return b.status == "completed"
            default: return true
            }
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    // Top Row: Workspace Logo + Schedule Title + Context-Aware AI Avatar
                    HStack(spacing: 10) {
                        Button {
                            withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                                store.showWorkspaceDrawer = true
                            }
                        } label: {
                            CompanyLogoBadge(company: store.activeCompany, size: 34)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Switch Workspace")

                        Text("Schedule")
                            .font(.title2.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Spacer()
                        PageAIAvatarButton(
                            title: "Schedule AI Assistant",
                            subtitle: "Prioritize tasks, calls & daily focus",
                            context: "The user is on the Schedule & To-Do page.",
                            suggestions: [
                                "Prioritize my remaining tasks for today",
                                "Summarize my upcoming calls this week",
                                "What should I tackle in the next hour?",
                            ]
                        )
                    }

                    // Month Dropdown + Block Dates Button (Matches PWA Production)
                    HStack {
                        Button {
                            withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                                showFullMonth.toggle()
                            }
                        } label: {
                            HStack(spacing: 8) {
                                Text(selectedDate.formatted(.dateTime.month(.wide).year()))
                                    .font(.headline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                WonderIcon(name: showFullMonth ? .chevronUp : .chevronDown, size: 13, color: TKTheme.secondaryInk)
                                    .frame(width: 24, height: 24)
                                    .background(Color.white)
                                    .clipShape(Circle())
                                    .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                            }
                        }
                        .buttonStyle(.plain)

                        Spacer()

                        Button {
                            withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                                showBlackoutDrawer.toggle()
                            }
                        } label: {
                            WonderIcon(
                                name: .clockBadge,
                                size: 17,
                                color: showBlackoutDrawer ? .white : TKTheme.ink
                            )
                            .frame(width: 38, height: 38)
                            .background(showBlackoutDrawer ? TKTheme.ink : Color.white)
                            .clipShape(Circle())
                            .overlay(Circle().stroke(TKTheme.border, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Block out dates")
                    }

                    // 7-Day Week Strip (Selected Day = Crisp White Vertical Pill on Warm Canvas, Matches PWA!)
                    if showFullMonth {
                        DatePicker(
                            "Select Date",
                            selection: $selectedDate,
                            displayedComponents: .date
                        )
                        .datePickerStyle(.graphical)
                        .tint(TKTheme.ink)
                        .tkCard(cornerRadius: 24, padding: 12)
                    } else {
                        weekStrip
                    }

                    // Collapsible Block Out Weekdays Drawer
                    if showBlackoutDrawer {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("TAP WEEKDAYS TO BLOCK / UNBLOCK")
                                .font(.system(size: 10, weight: .bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    ForEach(nextWeekdays(), id: \.iso) { day in
                                        let isBlocked = store.overview?.blackoutDates.contains(day.iso) == true
                                        Button {
                                            Task {
                                                _ = await store.performAction([
                                                    "action": "toggle_blackout",
                                                    "date": day.iso,
                                                ])
                                            }
                                        } label: {
                                            Text(day.label)
                                                .font(.caption.weight(.semibold))
                                                .strikethrough(isBlocked)
                                                .foregroundStyle(isBlocked ? .white : TKTheme.ink)
                                                .padding(.horizontal, 12)
                                                .padding(.vertical, 8)
                                                .background(isBlocked ? TKTheme.ink : TKTheme.surfaceSoft)
                                                .clipShape(Capsule())
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                            }
                        }
                        .tkCard(cornerRadius: 20, padding: 14)
                    }

                    // Agenda Header + Calls/Tasks Counters
                    HStack {
                        Text("Agenda")
                            .font(.headline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Spacer()
                        HStack(spacing: 6) {
                            Text("\(visibleBookings.count) \(store.isRentalWorkspace ? "Visits" : "Calls")")
                                .font(.caption2.weight(.semibold))
                                .foregroundStyle(TKTheme.secondaryInk)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(Color.white)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                            Text("\(filteredTasks.filter { !$0.done }.count) Tasks")
                                .font(.caption2.weight(.semibold))
                                .foregroundStyle(TKTheme.ink)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(Color.white)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                        }
                    }

                    // Quick Filter Chips (All / Pending / Urgent / Completed)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach([("all", "All"), ("pending", "Pending"), ("urgent", "Urgent"), ("done", "Completed")], id: \.0) { id, label in
                                Button {
                                    todoFilter = id
                                } label: {
                                    Text(label)
                                        .font(.caption.weight(.semibold))
                                        .foregroundStyle(todoFilter == id ? .white : TKTheme.secondaryInk)
                                        .padding(.horizontal, 14)
                                        .padding(.vertical, 7)
                                        .background(todoFilter == id ? TKTheme.ink : Color.white)
                                        .clipShape(Capsule())
                                        .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    // Unified Vertical Hourly Timeline Rail (Calls + Red Current-Time Line + All-day To-Do Tasks!)
                    VStack(spacing: 0) {
                        // Timed Calls on Vertical Rail
                        ForEach(Array(visibleBookings.enumerated()), id: \.element.id) { idx, booking in
                            HStack(alignment: .top, spacing: 0) {
                                // Left Time Label Column
                                Text(booking.time)
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .foregroundStyle(Color(hex: 0x9A958C))
                                    .frame(width: 58, alignment: .trailing)
                                    .padding(.trailing, 10)
                                    .padding(.top, 12)

                                // Vertical Hairline Rail + Slot Card
                                VStack(alignment: .leading, spacing: 8) {
                                    if idx == 0 {
                                        // Red Horizontal Current-Time Indicator Line near first task
                                        HStack(spacing: 0) {
                                            Circle()
                                                .fill(TKTheme.accentRed)
                                                .frame(width: 9, height: 9)
                                                .offset(x: -4.5)
                                            Rectangle()
                                                .fill(TKTheme.accentRed)
                                                .frame(height: 1.5)
                                            Text(Date().formatted(date: .omitted, time: .shortened))
                                                .font(.system(size: 9, weight: .bold, design: .monospaced))
                                                .foregroundStyle(.white)
                                                .padding(.horizontal, 6)
                                                .padding(.vertical, 2)
                                                .background(TKTheme.accentRed)
                                                .clipShape(Capsule())
                                        }
                                        .padding(.leading, -12)
                                    } else {
                                        Rectangle()
                                            .fill(Color(hex: 0xE6E2DA))
                                            .frame(height: 1)
                                    }

                                    // Booking Card with Left Accent Bar
                                    HStack(spacing: 10) {
                                        RoundedRectangle(cornerRadius: 2)
                                            .fill(booking.status == "completed" ? TKTheme.accentGreen : TKTheme.accentBlue)
                                            .frame(width: 3.5, height: 42)
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(booking.name)
                                                .font(.subheadline.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                            Text("\(booking.organization) · \(booking.date)")
                                                .font(.caption)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                                .lineLimit(1)
                                        }
                                        Spacer()
                                    }
                                    .tkCard(cornerRadius: 18, padding: 13)
                                }
                                .padding(.leading, 12)
                                .padding(.bottom, 12)
                                .overlay(alignment: .leading) {
                                    Rectangle()
                                        .fill(Color(hex: 0xDDD9D0))
                                        .frame(width: 1)
                                }
                            }
                        }

                        // All-Day To-Do Tasks on the Same Vertical Timeline Rail (Matches PWA!)
                        if !filteredTasks.isEmpty {
                            HStack(alignment: .top, spacing: 0) {
                                Text("All day")
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .foregroundStyle(Color(hex: 0x9A958C))
                                    .frame(width: 58, alignment: .trailing)
                                    .padding(.trailing, 10)
                                    .padding(.top, 14)

                                VStack(spacing: 10) {
                                    Rectangle()
                                        .fill(Color(hex: 0xE6E2DA))
                                        .frame(height: 1)

                                    ForEach(filteredTasks) { item in
                                        HStack(spacing: 10) {
                                            RoundedRectangle(cornerRadius: 2)
                                                .fill(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.accentGreen)
                                                .frame(width: 3.5, height: 44)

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

                                            Spacer(minLength: 4)

                                            if !item.done {
                                                Button {
                                                    aiAssistTask = item
                                                } label: {
                                                    Text("AI Assist")
                                                        .font(.system(size: 10, weight: .bold))
                                                        .foregroundStyle(Color(hex: 0x8A6412))
                                                        .padding(.horizontal, 8)
                                                        .padding(.vertical, 5)
                                                        .background(TKTheme.accentYellowSoft)
                                                        .clipShape(Capsule())
                                                        .overlay(Capsule().stroke(TKTheme.accentYellow.opacity(0.45), lineWidth: 1))
                                                }
                                                .buttonStyle(.plain)
                                            }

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
                                                            size: 21,
                                                            color: item.done ? TKTheme.accentGreen : TKTheme.mutedInk
                                                        )
                                                    }
                                                }
                                                .frame(width: 26, height: 26)
                                            }
                                            .buttonStyle(.plain)
                                            .disabled(store.togglingIds.contains(item.id))
                                        }
                                        .tkCard(cornerRadius: 18, padding: 13)
                                    }
                                }
                                .padding(.leading, 12)
                                .padding(.bottom, 10)
                                .overlay(alignment: .leading) {
                                    Rectangle()
                                        .fill(Color(hex: 0xDDD9D0))
                                        .frame(width: 1)
                                }
                            }
                        }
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
            .sheet(item: $aiAssistTask) { item in
                PageAIAssistantSheet(
                    title: "Task AI Assist",
                    subtitle: item.title,
                    context: "Help Trent handle this task: \(item.title) (\(item.subtitle)).",
                    suggestions: [
                        "Break this task into quick next steps",
                        "Draft a message or reply for this task",
                        "Suggest the best time to handle this today",
                    ]
                )
            }
        }
    }

    private var weekStrip: some View {
        let cal = Calendar.current
        let todayStart = cal.startOfDay(for: Date())
        let days = (-7...21).compactMap { cal.date(byAdding: .day, value: $0, to: todayStart) }

        return VStack(spacing: 8) {
            ScrollViewReader { proxy in
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(days, id: \.self) { date in
                            let isSelected = cal.isDate(date, inSameDayAs: selectedDate)
                            let isToday = cal.isDateInToday(date)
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
                                    .frame(width: 48)
                                    .padding(.vertical, 10)
                                    .background(isSelected ? Color.white : Color.clear)
                                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                                            .stroke(isSelected ? TKTheme.border : Color.clear, lineWidth: 1)
                                    )
                                    .shadow(color: isSelected ? Color.black.opacity(0.05) : .clear, radius: 8, y: 3)

                                    Circle()
                                        .fill(isToday ? Color(hex: 0xE87A3E) : (isSelected ? TKTheme.ink : Color.clear))
                                        .frame(width: 5, height: 5)
                                }
                            }
                            .buttonStyle(.plain)
                            .id(date)
                        }
                    }
                    .padding(.horizontal, 2)
                }
                .onAppear {
                    proxy.scrollTo(todayStart, anchor: .center)
                }
            }
            Divider().overlay(Color.black.opacity(0.05))
        }
    }

    private func nextWeekdays() -> [(iso: String, label: String)] {
        let cal = Calendar.current
        let fmtIso = DateFormatter()
        fmtIso.dateFormat = "yyyy-MM-dd"
        let fmtLbl = DateFormatter()
        fmtLbl.dateFormat = "EEE d"
        var out: [(String, String)] = []
        var d = Date()
        while out.count < 7 {
            let wd = cal.component(.weekday, from: d)
            if wd != 1 && wd != 7 {
                out.append((fmtIso.string(from: d), fmtLbl.string(from: d)))
            }
            d = cal.date(byAdding: .day, value: 1, to: d) ?? d
        }
        return out
    }
}

struct NewTaskFullPageView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var title = ""
    @State private var category = "Field Operations"
    @State private var priority = "later"
    @State private var dueDate = Date()
    @State private var isAllDay = false
    @State private var dueTime = Calendar.current.date(bySettingHour: 9, minute: 0, second: 0, of: Date()) ?? Date()
    @State private var notes = ""
    @State private var isSaving = false

    private var categories: [String] {
        store.isRentalWorkspace
            ? ["Rent & Bills", "Maintenance", "Inspections", "Tenants"]
            : ["Field Operations", "Urgent Replies", "Consultations", "Equipment Quotes"]
    }

    private var canCreate: Bool {
        !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !isSaving
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Task Details") {
                    TextField("What needs to get done? *", text: $title)
                    Picker("Category", selection: $category) {
                        ForEach(categories, id: \.self) { cat in
                            Text(cat).tag(cat)
                        }
                    }
                    Picker("Priority", selection: $priority) {
                        Text("Normal").tag("later")
                        Text("Urgent").tag("urgent")
                    }
                    .pickerStyle(.segmented)
                }

                Section("Date & Time") {
                    DatePicker("Date", selection: $dueDate, displayedComponents: .date)
                    Toggle("All Day", isOn: $isAllDay)
                    if !isAllDay {
                        DatePicker("Time", selection: $dueTime, displayedComponents: .hourAndMinute)
                    }
                }

                Section("Notes") {
                    TextField("Optional notes or field instructions...", text: $notes, axis: .vertical)
                        .lineLimit(2...4)
                }
            }
            .scrollContentBackground(.hidden)
            .background(TKTheme.canvas)
            .safeAreaInset(edge: .bottom) {
                Button {
                    Task { await save() }
                } label: {
                    HStack(spacing: 8) {
                        if isSaving {
                            ProgressView()
                                .controlSize(.small)
                                .tint(.white)
                        }
                        Text(isSaving ? "Creating..." : "Create Now")
                            .font(.subheadline.weight(.bold))
                    }
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .frame(height: 52)
                    .background(canCreate ? TKTheme.ink : TKTheme.mutedInk)
                    .clipShape(Capsule())
                }
                .disabled(!canCreate)
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 12)
                .background(TKTheme.canvas.opacity(0.95))
            }
            .onAppear {
                if store.isRentalWorkspace && !categories.contains(category) {
                    category = "Rent & Bills"
                }
            }
            .navigationTitle("New Task")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        dismiss()
                    } label: {
                        HStack(spacing: 4) {
                            WonderIcon(name: .chevronLeft, size: 15, color: TKTheme.ink)
                            Text("Back")
                                .foregroundStyle(TKTheme.ink)
                        }
                    }
                }
                if !title.isEmpty || !notes.isEmpty {
                    ToolbarItem(placement: .topBarTrailing) {
                        Menu {
                            Button(role: .destructive) {
                                title = ""
                                notes = ""
                                priority = "later"
                                category = "Field Operations"
                                isAllDay = false
                                store.showToast("Changes discarded")
                            } label: {
                                Label("Discard Changes", systemImage: "trash")
                            }
                        } label: {
                            Image(systemName: "ellipsis")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                                .frame(width: 32, height: 32)
                        }
                    }
                }
                if #available(iOS 26.0, *) {
                    ToolbarSpacer(.fixed, placement: .topBarTrailing)
                    ToolbarItem(placement: .topBarTrailing) {
                        FloatingAIAssistantButton(
                            title: "New Task AI",
                            subtitle: "Type or speak to fill task details",
                            context: "The user is creating a new task on TK Console. Help fill title, date, time, priority, and notes.",
                            suggestions: [
                                "Schedule a Clegg diagnostic tomorrow at 8:30 AM",
                                "Create urgent follow-up for Geelong MC26 quote",
                                "Plan pre-match rolling inspection for Friday",
                            ],
                            compactToolbar: true
                        ) { aiText in
                            if title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                                title = String(aiText.prefix(80))
                            } else {
                                notes = notes.isEmpty ? aiText : "\(notes)\n\(aiText)"
                            }
                            store.showToast("Applied AI text to task!")
                        }
                    }
                    .sharedBackgroundVisibility(.hidden)
                } else {
                    ToolbarItem(placement: .topBarTrailing) {
                        FloatingAIAssistantButton(
                            title: "New Task AI",
                            subtitle: "Type or speak to fill task details",
                            context: "The user is creating a new task on TK Console. Help fill title, date, time, priority, and notes.",
                            suggestions: [
                                "Schedule a Clegg diagnostic tomorrow at 8:30 AM",
                                "Create urgent follow-up for Geelong MC26 quote",
                                "Plan pre-match rolling inspection for Friday",
                            ],
                            compactToolbar: true
                        ) { aiText in
                            if title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                                title = String(aiText.prefix(80))
                            } else {
                                notes = notes.isEmpty ? aiText : "\(notes)\n\(aiText)"
                            }
                            store.showToast("Applied AI text to task!")
                        }
                    }
                }
            }
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        let dateFmt = DateFormatter()
        dateFmt.dateFormat = "d MMM"
        let timeFmt = DateFormatter()
        timeFmt.dateFormat = "h:mm a"
        let scheduleTag = isAllDay
            ? "\(dateFmt.string(from: dueDate)) · All day"
            : "\(dateFmt.string(from: dueDate)) · \(timeFmt.string(from: dueTime))"

        let ok = await store.performAction([
            "action": "create_custom_todo",
            "companyId": store.activeCompany.rawValue,
            "title": title.trimmingCharacters(in: .whitespacesAndNewlines),
            "category": "\(category) · \(scheduleTag)",
            "priority": priority,
        ])
        if ok {
            store.showToast("Task added for \(scheduleTag)!")
            dismiss()
        }
    }
}
