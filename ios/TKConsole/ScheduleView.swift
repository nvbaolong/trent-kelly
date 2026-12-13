import SwiftUI

struct ScheduleView: View {
    @Environment(AppStore.self) private var store
    @State private var selectedDate = Date()
    @State private var showFullMonth = false
    @State private var todoFilter = "all"
    @State private var aiAssistTask: DailyChecklistItem?

    private var filteredTasks: [DailyChecklistItem] {
        (store.overview?.dailyChecklist ?? []).filter { item in
            switch todoFilter {
            case "urgent": return item.priority == "urgent" && !item.done
            case "done": return item.done
            default: return true
            }
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    // Header with Expandable Full Calendar + Context-Aware AI Avatar
                    HStack {
                        Button {
                            withAnimation(.spring(response: 0.3, dampingFraction: 0.85)) {
                                showFullMonth.toggle()
                            }
                        } label: {
                            HStack(spacing: 6) {
                                Text(selectedDate.formatted(.dateTime.month(.wide).year()))
                                    .font(.title2.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                WonderIcon(name: showFullMonth ? .chevronUp : .chevronDown, size: 15, color: TKTheme.secondaryInk)
                            }
                        }
                        .buttonStyle(.plain)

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

                    // Expandable Full Month Calendar or Compact 7-day Strip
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

                    // Compact Vertical Hourly Timeline (Only near scheduled calls + Red current-time line!)
                    if let bookings = store.overview?.bookings.filter({ $0.status != "cancelled" }), !bookings.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Text("Timeline")
                                    .font(.headline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Spacer()
                                Text("\(bookings.count) scheduled")
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }

                            VStack(spacing: 0) {
                                ForEach(Array(bookings.prefix(4).enumerated()), id: \.element.id) { idx, booking in
                                    if idx == 0 {
                                        // Red current-time line shown near first task
                                        HStack(spacing: 8) {
                                            Text(Date().formatted(date: .omitted, time: .shortened))
                                                .font(.system(size: 10, weight: .bold))
                                                .foregroundStyle(TKTheme.accentRed)
                                                .frame(width: 54, alignment: .trailing)
                                            Circle()
                                                .fill(TKTheme.accentRed)
                                                .frame(width: 8, height: 8)
                                            Rectangle()
                                                .fill(TKTheme.accentRed)
                                                .frame(height: 1.5)
                                        }
                                        .padding(.bottom, 8)
                                    }

                                    HStack(alignment: .top, spacing: 10) {
                                        Text(booking.time)
                                            .font(.system(size: 11, weight: .semibold))
                                            .foregroundStyle(TKTheme.secondaryInk)
                                            .frame(width: 54, alignment: .trailing)
                                            .padding(.top, 12)

                                        HStack(spacing: 10) {
                                            RoundedRectangle(cornerRadius: 3)
                                                .fill(TKTheme.accentBlue)
                                                .frame(width: 4, height: 42)
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(booking.name)
                                                    .font(.subheadline.weight(.bold))
                                                    .foregroundStyle(TKTheme.ink)
                                                Text("\(booking.organization) · \(booking.date)")
                                                    .font(.caption)
                                                    .foregroundStyle(TKTheme.secondaryInk)
                                                if let topic = booking.topic, !topic.isEmpty {
                                                    Text(topic)
                                                        .font(.caption2)
                                                        .foregroundStyle(TKTheme.mutedInk)
                                                        .lineLimit(1)
                                                }
                                            }
                                            Spacer()
                                        }
                                        .tkCard(cornerRadius: 18, padding: 13)
                                    }
                                    .padding(.bottom, 10)
                                }
                            }
                        }
                    }

                    // All-day To-Do List with Filter Pills, Left Label Bar & Yellow Ghost AI Assist
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text("To-Do List")
                                .font(.headline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                            Spacer()
                            if let summary = store.overview?.checklistSummary {
                                Text("\(summary.remaining) left")
                                    .font(.caption.weight(.semibold))
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                        }

                        // Filter pills matching PWA
                        HStack(spacing: 8) {
                            ForEach(["all", "urgent", "done"], id: \.self) { f in
                                Button {
                                    todoFilter = f
                                } label: {
                                    Text(f.capitalized)
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(todoFilter == f ? .white : TKTheme.secondaryInk)
                                        .padding(.horizontal, 14)
                                        .padding(.vertical, 7)
                                        .background(todoFilter == f ? TKTheme.ink : TKTheme.surface)
                                        .clipShape(Capsule())
                                        .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                                }
                                .buttonStyle(.plain)
                            }
                        }

                        ForEach(filteredTasks) { item in
                            HStack(spacing: 12) {
                                RoundedRectangle(cornerRadius: 3)
                                    .fill(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.accentGreen)
                                    .frame(width: 4, height: 44)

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

                                if !item.done {
                                    Button {
                                        aiAssistTask = item
                                    } label: {
                                        Text("AI Assist")
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(Color(hex: 0x8A6412))
                                            .padding(.horizontal, 9)
                                            .padding(.vertical, 5)
                                            .background(TKTheme.accentYellowSoft)
                                            .clipShape(Capsule())
                                            .overlay(Capsule().stroke(TKTheme.accentYellow.opacity(0.45), lineWidth: 1))
                                    }
                                    .buttonStyle(.plain)
                                }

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
        let days = (-1...5).compactMap { cal.date(byAdding: .day, value: $0, to: selectedDate) }

        return HStack(spacing: 6) {
            ForEach(days, id: \.self) { date in
                let isSelected = cal.isDate(date, inSameDayAs: selectedDate)
                Button {
                    selectedDate = date
                } label: {
                    VStack(spacing: 4) {
                        Text(date.formatted(.dateTime.weekday(.abbreviated)))
                            .font(.caption2.weight(.medium))
                            .foregroundStyle(isSelected ? .white.opacity(0.8) : TKTheme.secondaryInk)
                        Text(date.formatted(.dateTime.day()))
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(isSelected ? .white : TKTheme.ink)
                        Circle()
                            .fill(isSelected ? TKTheme.accentYellow : TKTheme.accentGreen.opacity(0.6))
                            .frame(width: 4, height: 4)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 10)
                    .background(isSelected ? TKTheme.ink : TKTheme.surface)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 16, style: .continuous)
                            .stroke(TKTheme.border, lineWidth: 1)
                    )
                }
                .buttonStyle(.plain)
            }
        }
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

    private let categories = ["Field Operations", "Urgent Replies", "Consultations", "Equipment Quotes"]

    var body: some View {
        NavigationStack {
            ZStack(alignment: .bottomTrailing) {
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

                // Single Floating AI Avatar Button (Type + Speak)
                FloatingAIAssistantButton(
                    title: "New Task AI",
                    subtitle: "Type or speak to fill task details",
                    context: "The user is creating a new task on TK Console. Help fill title, date, time, priority, and notes.",
                    suggestions: [
                        "Schedule a Clegg diagnostic tomorrow at 8:30 AM",
                        "Create urgent follow-up for Geelong MC26 quote",
                        "Plan pre-match rolling inspection for Friday",
                    ]
                ) { aiText in
                    if title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        title = String(aiText.prefix(80))
                    } else {
                        notes = notes.isEmpty ? aiText : "\(notes)\n\(aiText)"
                    }
                    store.showToast("Applied AI text to task!")
                }
                .padding(20)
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
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving..." : "Save") {
                        Task { await save() }
                    }
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSaving)
                    .fontWeight(.bold)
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
