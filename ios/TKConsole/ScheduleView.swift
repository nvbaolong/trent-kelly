import SwiftUI

struct ScheduleView: View {
    @Environment(AppStore.self) private var store
    @State private var selectedDate = Date()
    @State private var showFullMonth = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    // Header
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
                                Image(systemName: showFullMonth ? "chevron.up" : "chevron.down")
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                        }
                        .buttonStyle(.plain)

                        Spacer()

                        Button {
                            store.showNewTaskSheet = true
                        } label: {
                            Label("New Task", systemImage: "plus")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(.white)
                                .padding(.horizontal, 14)
                                .frame(height: 36)
                                .background(TKTheme.ink)
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                    }

                    // Expandable Native Calendar or Compact 7-day Strip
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

                    // Compact Timeline for Scheduled Bookings
                    if let bookings = store.overview?.bookings.filter({ $0.status != "cancelled" }), !bookings.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("Scheduled Calls")
                                .font(.headline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)

                            // Red current-time indicator near tasks
                            HStack(spacing: 8) {
                                Circle()
                                    .fill(TKTheme.accentRed)
                                    .frame(width: 8, height: 8)
                                Rectangle()
                                    .fill(TKTheme.accentRed)
                                    .frame(height: 1.5)
                                Text(Date().formatted(date: .omitted, time: .shortened))
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(TKTheme.accentRed)
                            }

                            ForEach(bookings.prefix(4)) { booking in
                                HStack(spacing: 12) {
                                    RoundedRectangle(cornerRadius: 3)
                                        .fill(TKTheme.accentBlue)
                                        .frame(width: 4, height: 42)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(booking.name)
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                        Text("\(booking.organization) · \(booking.date) · \(booking.time)")
                                            .font(.caption)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                    }
                                    Spacer()
                                }
                                .tkCard(cornerRadius: 18, padding: 14)
                            }
                        }
                    }

                    // All-day Tasks with Left Label Bar & Yellow Ghost AI Assist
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

                        ForEach(store.overview?.dailyChecklist ?? []) { item in
                            HStack(spacing: 12) {
                                RoundedRectangle(cornerRadius: 3)
                                    .fill(item.priority == "urgent" ? TKTheme.accentRed : TKTheme.accentGreen)
                                    .frame(width: 4, height: 44)

                                VStack(alignment: .leading, spacing: 4) {
                                    HStack(spacing: 6) {
                                        Text(item.title)
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(item.done ? TKTheme.mutedInk : TKTheme.ink)
                                            .strikethrough(item.done)
                                            .lineLimit(1)
                                    }
                                    Text(item.subtitle)
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                        .lineLimit(1)
                                }

                                Spacer()

                                if !item.done {
                                    Button {
                                        store.showTrentAI = true
                                    } label: {
                                        Text("AI Assist")
                                            .font(.caption2.weight(.bold))
                                            .foregroundStyle(Color(hex: 0x8A6412))
                                            .padding(.horizontal, 9)
                                            .padding(.vertical, 5)
                                            .background(TKTheme.accentYellowSoft)
                                            .clipShape(Capsule())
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
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 108)
            }
            .background(TKTheme.canvas)
            .refreshable {
                await store.loadOverview(silent: true)
            }
            .navigationBarHidden(true)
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

struct NewTaskSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var title = ""
    @State private var category = "Field Operations"
    @State private var priority = "later"
    @State private var isSaving = false

    private let categories = ["Field Operations", "Urgent Replies", "Consultations", "Equipment Quotes"]

    var body: some View {
        NavigationStack {
            Form {
                Section("Task Details") {
                    TextField("What needs to get done?", text: $title)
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
            }
            .navigationTitle("New Task")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving..." : "Add") {
                        Task { await save() }
                    }
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSaving)
                    .fontWeight(.bold)
                }
            }
        }
        .presentationDetents([.medium])
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        let ok = await store.performAction([
            "action": "create_custom_todo",
            "title": title.trimmingCharacters(in: .whitespacesAndNewlines),
            "category": category,
            "priority": priority,
        ])
        if ok {
            store.showToast("Task added!")
            dismiss()
        }
    }
}
