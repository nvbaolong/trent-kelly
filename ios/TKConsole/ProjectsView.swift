import AVFoundation
import CoreImage.CIFilterBuiltins
import PhotosUI
import SwiftUI

enum RentalHubSubTab: String, CaseIterable, Identifiable {
    case leases = "Leases"
    case tenants = "Tenants"
    case repairs = "Repairs"
    case finance = "Finance"
    var id: String { rawValue }
}

struct ProjectsView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.openURL) private var openURL
    @Binding var hideBottomDock: Bool
    @State private var statusFilter = "all"
    @State private var rentalSubTab: RentalHubSubTab = .leases
    @State private var marginalTaxRate: Double = 0.37
    @State private var rentalFy: String = "FY2026-27"
    @State private var showTaxInputs = false
    @State private var loanInterestStr = "0"
    @State private var depreciationStr = "0"
    @State private var saSiteValueStr = "720000"
    @State private var showAddRepair = false
    @State private var showAddExpense = false
    @State private var showAddUser = false
    @State private var invoiceTenant: ProjectRecord?

    private var filteredProjects: [ProjectRecord] {
        if store.isRentalWorkspace {
            return store.workspaceProjects.filter { p in
                if statusFilter == "paid" || statusFilter == "due_soon" || statusFilter == "overdue" {
                    return (p.rentStatus ?? "paid") == statusFilter
                }
                return true
            }
        }
        return store.workspaceProjects.filter { p in
            (statusFilter == "all" || statusFilter == "paid" || statusFilter == "due_soon" || statusFilter == "overdue")
                ? true
                : p.status == statusFilter
        }
    }

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    // Header with Workspace Logo + Title + Top-Right Context-Aware AI Avatar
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

                        Text(store.isRentalWorkspace ? "Rentals" : "Projects")
                            .font(.title2.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Spacer()
                        PageAIAvatarButton(
                            title: store.isRentalWorkspace ? "Tenants AI Assistant" : "Projects AI Assistant",
                            subtitle: store.isRentalWorkspace
                                ? "Rent due dates, overdue check & bonds"
                                : "\(store.activeCompany.name) · Contracts, KPIs & health",
                            context: store.isRentalWorkspace
                                ? "The user is on the Kelly Rentals Tenants page managing residential leases, weekly rent, due dates, and CBS SA bonds."
                                : "The user is on the Projects page for \(store.activeCompany.name).",
                            suggestions: store.isRentalWorkspace
                                ? [
                                    "Who has overdue or upcoming rent this week?",
                                    "Summarize weekly rental income across all properties",
                                    "Any leases expiring soon?",
                                ]
                                : [
                                    "Summarize active project health & blockers",
                                    "Review total contract value vs invoiced",
                                    "Which project needs my attention next?",
                                ]
                        )
                    }

                    // Calm KPI Strip — Uniform Height, Flexible Width per Card
                    if store.isRentalWorkspace {
                        let repairs = store.overview?.rentalRepairs ?? []
                        let openRepairs = repairs.filter { $0.status != "done" }.count

                        // PA 1: 4 Clean Sub-Tabs inside Tenants (Leases · Repairs · Finance · Users)
                        HStack(spacing: 4) {
                            ForEach(RentalHubSubTab.allCases) { tab in
                                let active = rentalSubTab == tab
                                Button {
                                    withAnimation(.spring(response: 0.25, dampingFraction: 0.86)) {
                                        rentalSubTab = tab
                                    }
                                } label: {
                                    HStack(spacing: 4) {
                                        Text(tab.rawValue)
                                            .font(.caption.weight(.bold))
                                            .lineLimit(1)
                                        if tab == .repairs && openRepairs > 0 {
                                            Text("\(openRepairs)")
                                                .font(.system(size: 9, weight: .bold))
                                                .foregroundStyle(.white)
                                                .padding(.horizontal, 5)
                                                .padding(.vertical, 1.5)
                                                .background(active ? Color.white.opacity(0.25) : TKTheme.accentRed)
                                                .clipShape(Capsule())
                                        }
                                    }
                                    .foregroundStyle(active ? .white : TKTheme.secondaryInk)
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 36)
                                    .background(active ? TKTheme.ink : Color.clear)
                                    .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(4)
                        .background(TKTheme.surface)
                        .clipShape(Capsule())
                        .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))

                        switch rentalSubTab {
                        case .leases:
                            let weeklyTotal = store.workspaceProjects.reduce(0.0) { acc, p in
                                let amt = p.rentAmountAud ?? 0
                                if p.rentPeriod == "fn" { return acc + amt / 2.0 }
                                if p.rentPeriod == "mo" { return acc + (amt * 12.0 / 52.0) }
                                return acc + amt
                            }
                            let overdueCount = store.workspaceProjects.filter { $0.rentStatus == "overdue" }.count
                            HStack(spacing: 10) {
                                kpiBox(label: "Tenants", value: "\(store.workspaceProjects.count)", expand: false)
                                kpiBox(label: "Weekly Rent", value: "$\(Int(round(weeklyTotal)).formatted())", expand: true)
                                kpiBox(
                                    label: "Overdue",
                                    value: "\(overdueCount)",
                                    valueColor: overdueCount > 0 ? TKTheme.accentRed : TKTheme.accentGreen,
                                    expand: false
                                )
                            }

                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    ForEach([("all", "All"), ("paid", "Paid"), ("due_soon", "Due Soon"), ("overdue", "Overdue")], id: \.0) { f, lbl in
                                        Button {
                                            statusFilter = f
                                        } label: {
                                            Text(lbl)
                                                .font(.caption.weight(.bold))
                                                .foregroundStyle(statusFilter == f ? .white : TKTheme.secondaryInk)
                                                .padding(.horizontal, 14)
                                                .padding(.vertical, 8)
                                                .background(statusFilter == f ? TKTheme.ink : TKTheme.surface)
                                                .clipShape(Capsule())
                                                .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                            }

                            if filteredProjects.isEmpty {
                                ContentUnavailableView(
                                    "No Tenants Here",
                                    systemImage: "house",
                                    description: Text("Tap + below to add a tenant.")
                                )
                                .padding(.vertical, 40)
                            } else {
                                LazyVStack(spacing: 12) {
                                    ForEach(filteredProjects) { project in
                                        NavigationLink {
                                            ProjectDetailView(projectId: project.id, hideBottomDock: $hideBottomDock)
                                        } label: {
                                            tenantCard(project)
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                            }

                        case .tenants:
                            tenantsDirectorySection

                        case .repairs:
                            repairsTabSection(repairs)

                        case .finance:
                            financeTabSection
                        }
                    } else {
                        let totalValue = store.workspaceProjects.reduce(0) { $0 + $1.contractValueAud }
                        let activeCount = store.workspaceProjects.filter { $0.status == "active" }.count
                        HStack(spacing: 10) {
                            kpiBox(label: "Active", value: "\(activeCount)", expand: false)
                            kpiBox(label: "Contract Value", value: "$\(Int(totalValue / 1000))k", expand: true)
                            kpiBox(label: "Total", value: "\(store.workspaceProjects.count)", expand: false)
                        }

                        // Filter Pills
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                ForEach(["all", "active", "planning", "completed"], id: \.self) { f in
                                    Button {
                                        statusFilter = f
                                    } label: {
                                        Text(f.capitalized)
                                            .font(.caption.weight(.bold))
                                            .foregroundStyle(statusFilter == f ? .white : TKTheme.secondaryInk)
                                            .padding(.horizontal, 14)
                                            .padding(.vertical, 8)
                                            .background(statusFilter == f ? TKTheme.ink : TKTheme.surface)
                                            .clipShape(Capsule())
                                            .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                        }

                        if filteredProjects.isEmpty {
                            ContentUnavailableView(
                                "No Projects Yet",
                                systemImage: "briefcase",
                                description: Text("Tap + below to add one for \(store.activeCompany.name).")
                            )
                            .padding(.vertical, 40)
                        } else {
                            LazyVStack(spacing: 12) {
                                ForEach(filteredProjects) { project in
                                    NavigationLink {
                                        ProjectDetailView(projectId: project.id, hideBottomDock: $hideBottomDock)
                                    } label: {
                                        projectCard(project)
                                    }
                                    .buttonStyle(.plain)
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
            .navigationDestination(item: $bindableStore.deepLinkProjectId) { pid in
                ProjectDetailView(projectId: pid, hideBottomDock: $hideBottomDock)
            }
            .sheet(isPresented: $showAddRepair) { AddRentalRepairSheet() }
            .sheet(isPresented: $showAddExpense) { AddRentalExpenseSheet() }
            .sheet(isPresented: $showAddUser) { AddRentalUserSheet() }
            .sheet(item: $invoiceTenant) { tenant in
                RentInvoiceQRSheet(tenant: tenant)
            }
            .onAppear { hideBottomDock = false }
        }
    }

    private func repairsTabSection(_ repairs: [RentalRepairRecord]) -> some View {
        let openCount = repairs.filter { $0.status != "done" }.count
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("\(openCount) open · \(repairs.count) total")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(TKTheme.secondaryInk)
                Spacer()
                Button {
                    showAddRepair = true
                } label: {
                    Text("+ Add Repair")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(TKTheme.ink)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }

            if repairs.isEmpty {
                ContentUnavailableView("No Repairs", systemImage: "wrench.and.screwdriver", description: Text("All properties are in good shape."))
                    .padding(.vertical, 32)
            } else {
                LazyVStack(spacing: 10) {
                    ForEach(repairs) { rep in
                        let nextStatus = rep.status == "open" ? "booked" : (rep.status == "booked" ? "done" : "open")
                        VStack(alignment: .leading, spacing: 10) {
                            HStack(alignment: .top) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(rep.title)
                                        .font(.subheadline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                    Text(rep.property)
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                }
                                Spacer(minLength: 8)
                                Button {
                                    Task {
                                        _ = await store.performAction([
                                            "action": "update_rental_repair_status",
                                            "repairId": rep.id,
                                            "status": nextStatus,
                                        ])
                                        store.showToast("Repair marked \(nextStatus.capitalized)")
                                    }
                                } label: {
                                    RepairStatusGhostBadge(status: rep.status)
                                }
                                .buttonStyle(.plain)
                            }
                            Divider()
                            HStack {
                                Text(rep.tradie)
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.secondaryInk)
                                Spacer()
                                Text(rep.costAud > 0 ? "$\(Int(rep.costAud).formatted())" : "Quote TBD")
                                    .font(.caption.monospaced().weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                            }
                        }
                        .tkCard(cornerRadius: 20, padding: 14)
                    }
                }
            }
        }
    }

    private var financeTabSection: some View {
        let expenses = store.overview?.rentalExpenses ?? []
        let weeklyTotal = store.workspaceProjects.reduce(0.0) { acc, p in
            let amt = p.rentAmountAud ?? 0
            if p.rentPeriod == "fn" { return acc + amt / 2.0 }
            if p.rentPeriod == "mo" { return acc + (amt * 12.0 / 52.0) }
            return acc + amt
        }
        let rentMonth = Int(round(weeklyTotal * 52.0 / 12.0))
        let expTotal = Int(round(expenses.reduce(0.0) { $0 + $1.amountAud }))
        let net = rentMonth - expTotal

        return VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                kpiBox(label: "Rent / Mo", value: "$\(rentMonth.formatted())", valueColor: TKTheme.accentGreen, expand: true)
                kpiBox(label: "Expenses", value: "$\(expTotal.formatted())", expand: true)
                kpiBox(label: "Net", value: "$\(net.formatted())", expand: true)
            }

            // Ultra-Simple 1-Row Tax Summary Card -> Tap to open dedicated Tax Sub-Page
            let annualGross = Int(round(weeklyTotal * 52.0))
            let loanInt = max(0, Int(Double(loanInterestStr) ?? 0))
            let dep = max(0, Int(Double(depreciationStr) ?? 0))
            let siteVal = max(0, Int(Double(saSiteValueStr) ?? 0))
            let saLandTax: Int = {
                if siteVal <= 787_000 { return 0 }
                if siteVal <= 1_198_000 { return Int(round(Double(siteVal - 787_000) * 0.005)) }
                if siteVal <= 1_550_000 { return Int(round(2055.0 + Double(siteVal - 1_198_000) * 0.0165)) }
                return Int(round(7863.0 + Double(siteVal - 1_550_000) * 0.024))
            }()
            let netTaxable = annualGross - (expTotal + loanInt + dep + saLandTax)
            let isNegGeared = netTaxable < 0
            let estAnnualImpact = Int(round(Double(abs(netTaxable)) * (marginalTaxRate + 0.02)))
            let estMonthlySetAside = Int(round(Double(estAnnualImpact) / 12.0))

            NavigationLink {
                RentalTaxSubPageView(
                    hideBottomDock: $hideBottomDock,
                    rentalFy: $rentalFy,
                    marginalTaxRate: $marginalTaxRate,
                    loanInterestStr: $loanInterestStr,
                    depreciationStr: $depreciationStr,
                    saSiteValueStr: $saSiteValueStr
                )
            } label: {
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("ATO & SA Tax")
                            .font(.subheadline.weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                        Text("\(rentalFy) · Calculator & export")
                            .font(.caption2)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    Spacer()
                    VStack(alignment: .trailing, spacing: 1) {
                        Text(isNegGeared ? "+$\(estAnnualImpact.formatted())" : "$\(estMonthlySetAside.formatted())/mo")
                            .font(.subheadline.monospaced().weight(.bold))
                            .foregroundStyle(isNegGeared ? TKTheme.accentGreen : TKTheme.ink)
                        Text(isNegGeared ? "Est. refund" : "Est. tax")
                            .font(.caption2)
                            .foregroundStyle(TKTheme.secondaryInk)
                    }
                    WonderIcon(name: .chevronRight, size: 14, color: TKTheme.mutedInk)
                }
                .tkCard(cornerRadius: 20, padding: 14)
            }
            .buttonStyle(.plain)

            HStack {
                Text("Deductions (\(expenses.count))")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(TKTheme.secondaryInk)

                Spacer()

                Button {
                    showAddExpense = true
                } label: {
                    Text("+ Add Expense")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(TKTheme.ink)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }

            VStack(spacing: 0) {
                ForEach(Array(expenses.enumerated()), id: \.element.id) { idx, exp in
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(exp.title)
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                                .lineLimit(1)
                            Text("\(exp.category) · \(exp.date)")
                                .font(.caption2)
                                .foregroundStyle(TKTheme.secondaryInk)
                        }
                        Spacer()
                        Text("-$\(Int(exp.amountAud).formatted())")
                            .font(.subheadline.monospaced().weight(.bold))
                            .foregroundStyle(TKTheme.ink)
                    }
                    .padding(.vertical, 10)
                    if idx < expenses.count - 1 {
                        Divider()
                    }
                }
            }
            .tkCard(cornerRadius: 20, padding: 14)
        }
    }

    private func taxMiniField(label: String, text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(label)
                .font(.system(size: 10, weight: .bold))
                .foregroundStyle(TKTheme.secondaryInk)
            TextField("0", text: text)
                .keyboardType(.numberPad)
                .font(.caption.monospaced().weight(.semibold))
                .padding(.horizontal, 8)
                .padding(.vertical, 7)
                .background(TKTheme.surfaceSoft)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
        .frame(maxWidth: .infinity)
    }

    private func buildAtoCsvFile(
        fy: String,
        annualGross: Int,
        loanInt: Int,
        dep: Int,
        siteVal: Int,
        saLandTax: Int,
        netTaxable: Int,
        expenses: [RentalExpenseRecord]
    ) -> URL? {
        let props = store.workspaceProjects
        let propCount = max(1, props.count)
        var lines: [String] = [
            "ATO ITEM 21 RENTAL PROPERTY SCHEDULE (\(fy) - SOUTH AUSTRALIA)",
            "Prepared For,Trent Kelly (Kelly Rentals),GST Status,GST-Free Residential Rent",
            "Marginal Rate,\(Int(round(marginalTaxRate * 100)))% + 2% Medicare,RevenueSA Site Value,$\(siteVal),RevenueSA Land Tax,$\(saLandTax)",
            "",
            "SECTION 1: PER-PROPERTY ATO ITEM 21 SUMMARY (AUD)",
            "Property Address,Tenant,Gross Rent,Loan Interest,Council Rates,SA Water,Insurance,Repairs,RevenueSA Land Tax,Depreciation,Net Rent",
        ]
        for p in props {
            let addr = p.venue.isEmpty ? p.name : p.venue
            let wk: Double = {
                let amt = p.rentAmountAud ?? 0
                if p.rentPeriod == "fn" { return amt / 2.0 }
                if p.rentPeriod == "mo" { return amt * 12.0 / 52.0 }
                return amt
            }()
            let gross = Int(round(wk * 52.0))
            let prefix = addr.components(separatedBy: ",").first?.lowercased() ?? ""
            let matched = expenses.filter { $0.property.lowercased().contains(prefix) || $0.property == "All Properties" }
            func sumCat(_ cat: String) -> Int {
                Int(round(matched.filter { $0.category == cat }.reduce(0.0) { $0 + ($1.property == "All Properties" ? $1.amountAud / Double(propCount) : $1.amountAud) }))
            }
            let council = sumCat("Council Rates")
            let water = sumCat("SA Water")
            let ins = sumCat("Insurance")
            let rep = sumCat("Repairs")
            let pInt = loanInt / propCount
            let pDep = dep / propCount
            let pLand = saLandTax / propCount
            let pNet = gross - (council + water + ins + rep + pInt + pDep + pLand)
            lines.append("\"\(addr)\",\"\(p.clientName)\",\(gross),\(pInt),\(council),\(water),\(ins),\(rep),\(pLand),\(pDep),\(pNet)")
        }
        lines.append("\"TOTAL PORTFOLIO\",\"\",\(annualGross),\(loanInt),,,,,\(saLandTax),\(dep),\(netTaxable)")
        lines.append("")
        lines.append("SECTION 2: ITEMISED DEDUCTIONS LEDGER (ATO 5-YEAR RECORD)")
        lines.append("Date,Category,Property,Description,Amount AUD")
        for e in expenses {
            lines.append("\(e.date),\"\(e.category)\",\"\(e.property)\",\"\(e.title)\",\(Int(e.amountAud))")
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("ATO_Item21_Rental_Schedule_\(fy).csv")
        try? lines.joined(separator: "\n").write(to: url, atomically: true, encoding: .utf8)
        return url
    }

    private func buildAtoPdfFile(
        fy: String,
        annualGross: Int,
        totalDeductions: Int,
        netTaxable: Int,
        isNegGeared: Bool,
        estAnnualImpact: Int,
        siteVal: Int,
        saLandTax: Int,
        expenses: [RentalExpenseRecord]
    ) -> URL? {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("ATO_Tax_Declaration_\(fy).pdf")
        let pageRect = CGRect(x: 0, y: 0, width: 595, height: 842)
        let renderer = UIGraphicsPDFRenderer(bounds: pageRect)
        let data = renderer.pdfData { ctx in
            ctx.beginPage()
            let titleAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 18), .foregroundColor: UIColor(red: 0.11, green: 0.11, blue: 0.11, alpha: 1)]
            let subAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 11), .foregroundColor: UIColor.darkGray]
            let headAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 12), .foregroundColor: UIColor.black]
            let bodyAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.monospacedSystemFont(ofSize: 10.5, weight: .regular), .foregroundColor: UIColor.black]

            var y: CGFloat = 44
            "ATO Item 21 · Rental Tax Declaration (\(fy))".draw(at: CGPoint(x: 40, y: y), withAttributes: titleAttrs)
            y += 26
            "Kelly Rentals · South Australia · Residential Rent (GST-Free) · Marginal Rate \(Int(round(marginalTaxRate * 100)))% + 2% Medicare".draw(at: CGPoint(x: 40, y: y), withAttributes: subAttrs)
            y += 28

            "PORTFOLIO SUMMARY (AUD)".draw(at: CGPoint(x: 40, y: y), withAttributes: headAttrs)
            y += 20
            "Gross Annual Rent:          $\(annualGross.formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "Total Deductions:          -$\(totalDeductions.formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "Net Taxable Rent:           \(netTaxable < 0 ? "-" : "")$\(abs(netTaxable).formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "\(isNegGeared ? "Est. ATO Tax Refund:" : "Est. ATO Tax Payable:")       \(isNegGeared ? "+" : "")$\(estAnnualImpact.formatted()) / yr".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "RevenueSA Land Tax:         $\(saLandTax.formatted()) (Site Value $\(siteVal.formatted()) · Threshold $787,000)".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 30

            "PROPERTIES (\(store.workspaceProjects.count))".draw(at: CGPoint(x: 40, y: y), withAttributes: headAttrs)
            y += 20
            for p in store.workspaceProjects {
                let addr = p.venue.isEmpty ? p.name : p.venue
                let amt = Int(p.rentAmountAud ?? 0)
                "• \(addr) — \(p.clientName) ($\(amt)/\(p.rentPeriod ?? "wk"))".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs)
                y += 17
            }

            y += 16
            "ITEMISED DEDUCTIONS (\(expenses.count))".draw(at: CGPoint(x: 40, y: y), withAttributes: headAttrs)
            y += 20
            for e in expenses.prefix(20) {
                "• \(e.date)  [\(e.category)]  \(e.title)  —  $\(Int(e.amountAud).formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs)
                y += 16
            }
        }
        try? data.write(to: url)
        return url
    }

    private var tenantsDirectorySection: some View {
        let tenants = store.workspaceProjects
        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("\(tenants.count) active \(tenants.count == 1 ? "tenant" : "tenants")")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(TKTheme.secondaryInk)
                Spacer()
                Button {
                    store.editingProject = nil
                    store.showNewProjectSheet = true
                } label: {
                    Text("+ New Tenant")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(TKTheme.ink)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }

            if tenants.isEmpty {
                ContentUnavailableView("No Tenants Yet", systemImage: "person.2", description: Text("Tap + New Tenant to add one."))
                    .padding(.vertical, 32)
            } else {
                LazyVStack(spacing: 12) {
                    ForEach(tenants) { tenant in
                        let initial = String(tenant.clientName.prefix(1)).uppercased()
                        let phoneClean = tenant.contactName.replacingOccurrences(of: " ", with: "")
                        let matchedSms = store.workspaceTenantSms.first(where: {
                            $0.tenantName.lowercased() == tenant.clientName.lowercased() ||
                            $0.phone.replacingOccurrences(of: " ", with: "") == phoneClean
                        })

                        VStack(alignment: .leading, spacing: 12) {
                            NavigationLink {
                                ProjectDetailView(projectId: tenant.id, hideBottomDock: $hideBottomDock)
                            } label: {
                                VStack(alignment: .leading, spacing: 10) {
                                    HStack(spacing: 12) {
                                        Text(initial)
                                            .font(.subheadline.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                            .frame(width: 40, height: 40)
                                            .background(TKTheme.surfaceSoft)
                                            .clipShape(Circle())

                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(tenant.clientName)
                                                .font(.subheadline.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                                .lineLimit(1)
                                            Text(tenant.venue.isEmpty ? tenant.name : tenant.venue)
                                                .font(.caption)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                                .lineLimit(1)
                                        }

                                        Spacer(minLength: 6)

                                        RentStatusGhostBadge(rentStatus: tenant.rentStatus)
                                    }

                                    HStack {
                                        Text(tenant.contactName.isEmpty ? "No phone" : tenant.contactName)
                                            .font(.caption.monospaced())
                                            .foregroundStyle(TKTheme.secondaryInk)
                                        Spacer()
                                        Text("Lease ends \(tenant.targetEndDate.isEmpty ? "Periodic" : tenant.targetEndDate)")
                                            .font(.caption2.monospaced())
                                            .foregroundStyle(TKTheme.mutedInk)
                                    }
                                }
                            }
                            .buttonStyle(.plain)

                            Divider()

                            HStack(spacing: 8) {
                                Button {
                                    if !phoneClean.isEmpty, let url = URL(string: "tel://\(phoneClean)") {
                                        openURL(url)
                                    } else {
                                        store.showToast("No phone number saved")
                                    }
                                } label: {
                                    Label("Call", systemImage: "phone.fill")
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                        .frame(maxWidth: .infinity)
                                        .frame(height: 36)
                                        .background(TKTheme.surfaceSoft)
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)

                                Button {
                                    invoiceTenant = tenant
                                } label: {
                                    Label("Invoice", systemImage: "qrcode")
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                        .frame(maxWidth: .infinity)
                                        .frame(height: 36)
                                        .background(TKTheme.surfaceSoft)
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)

                                Button {
                                    if let sms = matchedSms {
                                        store.selectedInboxChannel = .sms
                                        store.activeTab = .inbox
                                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                                            store.deepLinkTenantSms = sms
                                        }
                                    } else {
                                        store.selectedInboxChannel = .sms
                                        store.activeTab = .inbox
                                    }
                                } label: {
                                    Label("Message", systemImage: "message.fill")
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(.white)
                                        .frame(maxWidth: .infinity)
                                        .frame(height: 36)
                                        .background(TKTheme.ink)
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .tkCard(cornerRadius: 22, padding: 15)
                    }
                }
            }
        }
    }

    private func kpiBox(label: String, value: String, valueColor: Color = TKTheme.ink, expand: Bool = true) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label)
                .font(.caption2.weight(.semibold))
                .foregroundStyle(TKTheme.secondaryInk)
                .lineLimit(1)
                .fixedSize(horizontal: true, vertical: false)
            Text(value)
                .font(.headline.weight(.bold))
                .foregroundStyle(valueColor)
                .lineLimit(1)
                .minimumScaleFactor(0.85)
        }
        .frame(
            minWidth: expand ? nil : 72,
            maxWidth: expand ? .infinity : nil,
            minHeight: 44,
            maxHeight: 44,
            alignment: .leading
        )
        .tkCard(cornerRadius: 18, padding: 12)
    }

    private func tenantCard(_ p: ProjectRecord) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(p.clientName)
                        .font(.headline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                        .lineLimit(1)
                    Text(p.venue.isEmpty ? p.name : p.venue)
                        .font(.caption)
                        .foregroundStyle(TKTheme.secondaryInk)
                        .lineLimit(1)
                }
                Spacer(minLength: 8)
                RentStatusGhostBadge(rentStatus: p.rentStatus)
            }

            Divider()

            HStack {
                Text("$\(Int(p.rentAmountAud ?? 0).formatted())/\(p.rentPeriod ?? "wk")")
                    .font(.subheadline.monospaced().weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Text("Due \(p.nextDueDate ?? "—")")
                    .font(.caption.monospaced())
                    .foregroundStyle(TKTheme.secondaryInk)
            }

            if p.rentStatus == "overdue" {
                Button {
                    openRentReminder(for: p)
                } label: {
                    Label("Send Rent Reminder", systemImage: "paperplane.fill")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(Color(hex: 0xD93D2E))
                        .frame(maxWidth: .infinity)
                        .frame(height: 34)
                        .background(Color(hex: 0xD93D2E).opacity(0.09))
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }
        }
        .tkCard(cornerRadius: 22, padding: 16)
    }

    private func openRentReminder(for p: ProjectRecord) {
        let amt = Int(p.rentAmountAud ?? 0)
        let firstName = p.clientName.components(separatedBy: " ").first ?? p.clientName
        let due = p.nextDueDate ?? "this week"
        var daysLate = 2
        if let nd = p.nextDueDate {
            let fmt = DateFormatter()
            fmt.dateFormat = "yyyy-MM-dd"
            if let dueDate = fmt.date(from: nd) {
                daysLate = max(1, Calendar.current.dateComponents([.day], from: dueDate, to: Date()).day ?? 2)
            }
        }
        let msg = daysLate >= 14
            ? "Hi \(firstName), rent of $\(amt) for \(p.venue) is now \(daysLate) days overdue (due \(due)). Under SA tenancy law I'll need to issue a Form 2 notice unless payment is cleared today. Please let me know. — Trent"
            : "Hi \(firstName), just a quick reminder that rent of $\(amt) for \(p.venue) was due on \(due). Could you please send it through via PayID when you get a chance? Thanks! — Trent"

        let phoneClean = p.contactName.replacingOccurrences(of: " ", with: "")
        let matched = store.workspaceTenantSms.first(where: {
            $0.tenantName.lowercased() == p.clientName.lowercased() ||
            $0.phone.replacingOccurrences(of: " ", with: "") == phoneClean
        })
        store.pendingSmsDraft = msg
        store.selectedInboxChannel = .sms
        store.activeTab = .inbox
        if let sms = matched {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                store.deepLinkTenantSms = sms
            }
        }
    }

    private func projectCard(_ p: ProjectRecord) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            if let photo = p.photos?.first, !photo.isEmpty {
                BundleImageView(filename: photo, contentMode: .fill)
                    .frame(height: 120)
                    .frame(maxWidth: .infinity)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
            }

            HStack {
                Text(p.code)
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(TKTheme.mutedInk)
                Spacer()
                ProjectStatusGhostBadge(status: p.status)
            }

            Text(p.name)
                .font(.headline.weight(.bold))
                .foregroundStyle(TKTheme.ink)
                .multilineTextAlignment(.leading)

            Text("\(p.clientName) · \(p.venue.isEmpty ? p.contractType : p.venue)")
                .font(.caption)
                .foregroundStyle(TKTheme.secondaryInk)

            Divider()

            HStack {
                Text("$\(Int(p.contractValueAud).formatted()) AUD")
                    .font(.caption.weight(.bold))
                    .foregroundStyle(TKTheme.ink)
                Spacer()
                Text("Start \(p.startDate)")
                    .font(.caption2)
                    .foregroundStyle(TKTheme.secondaryInk)
            }
        }
        .tkCard(cornerRadius: 22, padding: 16)
    }
}

struct RepairStatusGhostBadge: View {
    let status: String

    private var style: (label: String, fg: Color, bg: Color, border: Color) {
        switch status.lowercased() {
        case "done":
            let c = Color(hex: 0x1F7A47)
            return ("Done", c, c.opacity(0.11), c.opacity(0.28))
        case "booked":
            let c = Color(hex: 0xA36A00)
            let fill = Color(hex: 0xE59F1A)
            return ("Booked", c, fill.opacity(0.14), fill.opacity(0.32))
        default:
            let c = Color(hex: 0xD93D2E)
            return ("Open", c, c.opacity(0.11), c.opacity(0.28))
        }
    }

    var body: some View {
        let s = style
        Text(s.label)
            .font(.caption2.weight(.bold))
            .foregroundStyle(s.fg)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(s.bg)
            .clipShape(Capsule())
            .overlay(Capsule().stroke(s.border, lineWidth: 1))
    }
}

struct RentStatusGhostBadge: View {
    let rentStatus: String?

    private var style: (label: String, fg: Color, bg: Color, border: Color) {
        switch (rentStatus ?? "paid").lowercased() {
        case "overdue":
            let c = Color(hex: 0xD93D2E)
            return ("Overdue", c, c.opacity(0.11), c.opacity(0.28))
        case "due_soon":
            let c = Color(hex: 0xA36A00)
            let fill = Color(hex: 0xE59F1A)
            return ("Due Soon", c, fill.opacity(0.14), fill.opacity(0.32))
        default:
            let c = Color(hex: 0x1F7A47)
            return ("Paid", c, c.opacity(0.11), c.opacity(0.28))
        }
    }

    var body: some View {
        let s = style
        Text(s.label)
            .font(.caption2.weight(.bold))
            .foregroundStyle(s.fg)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(s.bg)
            .clipShape(Capsule())
            .overlay(Capsule().stroke(s.border, lineWidth: 1))
    }
}

struct ProjectStatusGhostBadge: View {
    let status: String

    private var style: (label: String, fg: Color, bg: Color, border: Color) {
        switch status.lowercased() {
        case "active":
            let c = Color(hex: 0x1F7A47)
            return ("Active", c, c.opacity(0.11), c.opacity(0.28))
        case "proposal", "planning":
            let c = Color(hex: 0xA36A00)
            let fill = Color(hex: 0xE59F1A)
            return (status.lowercased() == "proposal" ? "Proposal" : "Planning", c, fill.opacity(0.14), fill.opacity(0.32))
        case "on_hold":
            let c = Color(hex: 0xC43E32)
            return ("On Hold", c, c.opacity(0.11), c.opacity(0.28))
        case "completed", "done":
            let c = Color(hex: 0x3B6291)
            return ("Done", c, c.opacity(0.10), c.opacity(0.26))
        default:
            let c = TKTheme.secondaryInk
            return (status.replacingOccurrences(of: "_", with: " ").capitalized, c, c.opacity(0.10), c.opacity(0.22))
        }
    }

    var body: some View {
        let s = style
        Text(s.label)
            .font(.caption2.weight(.bold))
            .foregroundStyle(s.fg)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(s.bg)
            .clipShape(Capsule())
            .overlay(
                Capsule().stroke(s.border, lineWidth: 1)
            )
    }
}

struct ProjectDetailView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let projectId: String
    @Binding var hideBottomDock: Bool

    @State private var showDeleteConfirm = false
    @State private var showVoiceSheet = false
    @State private var showInvoiceSheet = false
    @State private var newNoteText = ""

    private var project: ProjectRecord? {
        store.overview?.projects.first(where: { $0.id == projectId })
    }

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            ScrollView {
                if let p = project {
                    let isRental = (p.companyId == "tk_rentals") || store.isRentalWorkspace
                    VStack(alignment: .leading, spacing: 16) {
                        if isRental {
                            // Ultra-Simple Tenant Overview Card
                            VStack(alignment: .leading, spacing: 12) {
                                HStack(alignment: .top) {
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(p.clientName)
                                            .font(.title3.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                        Text(p.venue.isEmpty ? p.name : p.venue)
                                            .font(.subheadline)
                                            .foregroundStyle(TKTheme.secondaryInk)
                                        if !p.contactName.isEmpty {
                                            Text(p.contactName)
                                                .font(.caption.monospaced())
                                                .foregroundStyle(TKTheme.mutedInk)
                                        }
                                    }
                                    Spacer()
                                    RentStatusGhostBadge(rentStatus: p.rentStatus)
                                }

                                let rentLoading = store.togglingIds.contains("rent:\(p.id)")
                                Button {
                                    Task { _ = await store.markRentPaid(projectId: p.id) }
                                } label: {
                                    HStack(spacing: 8) {
                                        if rentLoading {
                                            ProgressView()
                                                .controlSize(.small)
                                                .tint(.white)
                                        } else {
                                            WonderIcon(name: .circleCheckFilled, size: 17, color: .white)
                                        }
                                        Text(rentLoading ? "Updating..." : "Mark Rent Paid")
                                            .font(.subheadline.weight(.bold))
                                    }
                                    .foregroundStyle(.white)
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 46)
                                    .background(TKTheme.ink)
                                    .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                                .disabled(rentLoading)

                                // Quick SA Actions: Send Invoice & QR, Overdue Reminder & 60-Day Renewal Notice
                                HStack(spacing: 8) {
                                    Button {
                                        showInvoiceSheet = true
                                    } label: {
                                        Label("Invoice & QR", systemImage: "qrcode")
                                            .font(.caption.weight(.bold))
                                            .foregroundStyle(TKTheme.ink)
                                            .frame(maxWidth: .infinity)
                                            .frame(height: 38)
                                            .background(TKTheme.surfaceSoft)
                                            .clipShape(Capsule())
                                    }
                                    .buttonStyle(.plain)

                                    if p.rentStatus == "overdue" {
                                        Button {
                                            let amt = Int(p.rentAmountAud ?? 0)
                                            let firstName = p.clientName.components(separatedBy: " ").first ?? p.clientName
                                            let msg = "Hi \(firstName), quick reminder that rent of $\(amt) for \(p.venue) was due on \(p.nextDueDate ?? "this week"). Please transfer via PayID when you can. Thanks! — Trent"
                                            openTenantSms(for: p, prefill: msg)
                                        } label: {
                                            Label("Reminder", systemImage: "bell.badge.fill")
                                                .font(.caption.weight(.bold))
                                                .foregroundStyle(Color(hex: 0xD93D2E))
                                                .frame(maxWidth: .infinity)
                                                .frame(height: 38)
                                                .background(Color(hex: 0xD93D2E).opacity(0.10))
                                                .clipShape(Capsule())
                                        }
                                        .buttonStyle(.plain)
                                    } else {
                                        Button {
                                            let firstName = p.clientName.components(separatedBy: " ").first ?? p.clientName
                                            let msg = "Hi \(firstName), your lease at \(p.venue) ends on \(p.targetEndDate.isEmpty ? "the upcoming term" : p.targetEndDate). Reaching out with 60+ days notice under SA tenancy rules — would you like to renew for another 12 months? — Trent"
                                            openTenantSms(for: p, prefill: msg)
                                        } label: {
                                            Label("60d Renewal", systemImage: "doc.text.fill")
                                                .font(.caption.weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                                .frame(maxWidth: .infinity)
                                                .frame(height: 38)
                                                .background(TKTheme.surfaceSoft)
                                                .clipShape(Capsule())
                                        }
                                        .buttonStyle(.plain)
                                    }
                                }
                            }
                            .tkCard()

                            // 2x2 Money & Dates Grid
                            let perLabel = p.rentPeriod == "fn" ? "fn" : (p.rentPeriod == "mo" ? "mo" : "wk")
                            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                                metricCard(title: "Rent", value: "$\(Int(p.rentAmountAud ?? 0).formatted())/\(perLabel)")
                                metricCard(title: "Next Due", value: p.nextDueDate ?? "—")
                                metricCard(title: "Bond (CBS)", value: "$\(Int(p.bondAud ?? 0).formatted())")
                                metricCard(title: "Lease Ends", value: p.targetEndDate.isEmpty ? "Periodic" : p.targetEndDate)
                            }

                            // Rent History (SA Ledger)
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Text("Rent History")
                                        .font(.headline.weight(.bold))
                                        .foregroundStyle(TKTheme.ink)
                                    Spacer()
                                    Button("Export CSV") {
                                        let rows = (["Date,Tenant,Property,Amount AUD,Method,Status"] + (p.rentHistory ?? []).map {
                                            "\($0.date),\"\(p.clientName)\",\"\(p.venue)\",\($0.amountAud),\($0.method),\($0.status)"
                                        }).joined(separator: "\n")
                                        UIPasteboard.general.string = rows
                                        store.showToast("Rent ledger CSV copied ✓")
                                    }
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 5)
                                    .background(TKTheme.surfaceSoft)
                                    .clipShape(Capsule())
                                }

                                let history = p.rentHistory ?? []
                                if history.isEmpty {
                                    Text("Tap Mark Rent Paid to log payments.")
                                        .font(.caption)
                                        .foregroundStyle(TKTheme.secondaryInk)
                                } else {
                                    ForEach(history.prefix(6)) { rh in
                                        HStack {
                                            Text(rh.date)
                                                .font(.caption.monospaced().weight(.semibold))
                                                .foregroundStyle(TKTheme.ink)
                                            Text(rh.method)
                                                .font(.caption2)
                                                .foregroundStyle(TKTheme.secondaryInk)
                                            Spacer()
                                            Text("$\(Int(rh.amountAud).formatted())")
                                                .font(.caption.monospaced().weight(.bold))
                                                .foregroundStyle(TKTheme.ink)
                                            RentStatusGhostBadge(rentStatus: "paid")
                                        }
                                        .padding(.vertical, 2)
                                    }
                                }
                            }
                            .tkCard()

                            // Core SA Lease Docs
                            VStack(alignment: .leading, spacing: 10) {
                                Text("Lease Docs · SA")
                                    .font(.headline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                                    docTile(title: "SA Form 2 Lease", status: "Signed")
                                    docTile(title: "CBS Bond Receipt", status: p.equipmentAssigned.isEmpty ? "Lodged" : p.equipmentAssigned)
                                    docTile(title: "Entry Report", status: "On file")
                                    docTile(title: "Landlord Insurance", status: "Active")
                                }
                            }
                            .tkCard()
                        } else {
                            // Header Info + Bundled PWA Site Photos
                            VStack(alignment: .leading, spacing: 8) {
                                if let photos = p.photos, !photos.isEmpty {
                                    ScrollView(.horizontal, showsIndicators: false) {
                                        HStack(spacing: 8) {
                                            ForEach(photos, id: \.self) { imgName in
                                                BundleImageView(filename: imgName, contentMode: .fill)
                                                    .frame(width: 220, height: 132)
                                                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                            }
                                        }
                                    }
                                    .padding(.bottom, 4)
                                }

                                HStack {
                                    Text(p.code)
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(TKTheme.secondaryInk)
                                    Spacer()
                                    ProjectStatusGhostBadge(status: p.status)
                                }
                                Text(p.name)
                                    .font(.title3.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Text("\(p.clientName) · \(p.venue)")
                                    .font(.subheadline)
                                    .foregroundStyle(TKTheme.secondaryInk)
                                Text("Contract: \(p.contractType) · Start \(p.startDate)")
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.mutedInk)
                            }
                            .tkCard()

                            // Financial & Turf Metrics
                            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                                metricCard(title: "Contract Value", value: "$\(Int(p.contractValueAud).formatted())")
                                metricCard(title: "Invoiced", value: "$\(Int(p.invoicedAud).formatted())")
                                metricCard(title: "Clegg Impact", value: "\(Int(p.cleggCiv)) CIV")
                                metricCard(title: "Moisture / Cut", value: "\(Int(p.moisturePct))% · \(p.cutHeightMm)mm")
                            }
                        }

                        // Milestones
                        if !p.milestones.isEmpty {
                            VStack(alignment: .leading, spacing: 10) {
                                Text("Milestones")
                                    .font(.headline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                ForEach(p.milestones) { m in
                                    let msKey = "ms:\(p.id):\(m.id)"
                                    Button {
                                        Task {
                                            await store.toggleMilestone(projectId: p.id, milestone: m)
                                        }
                                    } label: {
                                        HStack(spacing: 10) {
                                            Group {
                                                if store.togglingIds.contains(msKey) {
                                                    ProgressView()
                                                        .controlSize(.small)
                                                        .tint(TKTheme.ink)
                                                } else {
                                                    WonderIcon(
                                                        name: m.done ? .circleCheckFilled : .circle,
                                                        size: 20,
                                                        color: m.done ? TKTheme.accentGreen : TKTheme.mutedInk
                                                    )
                                                }
                                            }
                                            .frame(width: 24, height: 24)
                                            VStack(alignment: .leading, spacing: 2) {
                                                Text(m.displayTitle)
                                                    .font(.subheadline.weight(.semibold))
                                                    .foregroundStyle(TKTheme.ink)
                                                    .strikethrough(m.done)
                                                if let due = m.dueDate, !due.isEmpty {
                                                    Text("Due \(due)")
                                                        .font(.caption2)
                                                        .foregroundStyle(TKTheme.secondaryInk)
                                                }
                                            }
                                            Spacer()
                                        }
                                    }
                                    .buttonStyle(.plain)
                                    .disabled(store.togglingIds.contains(msKey))
                                }
                            }
                            .tkCard()
                        }

                        // Site Notes
                        VStack(alignment: .leading, spacing: 10) {
                            Text("Field Notes")
                                .font(.headline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                            ForEach(p.notes) { note in
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(note.body)
                                        .font(.subheadline)
                                        .foregroundStyle(TKTheme.ink)
                                    Text(note.author ?? "Trent Kelly")
                                        .font(.caption2)
                                        .foregroundStyle(TKTheme.mutedInk)
                                }
                                .padding(.vertical, 4)
                            }
                            HStack(spacing: 8) {
                                TextField("Add site note...", text: $newNoteText)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 9)
                                    .background(TKTheme.surfaceSoft)
                                    .clipShape(Capsule())
                                Button("Add") {
                                    let body = newNoteText.trimmingCharacters(in: .whitespacesAndNewlines)
                                    guard !body.isEmpty else { return }
                                    Task {
                                        if await store.performAction([
                                            "action": "add_project_note",
                                            "projectId": p.id,
                                            "body": body,
                                        ]) {
                                            newNoteText = ""
                                        }
                                    }
                                }
                                .font(.caption.weight(.bold))
                                .padding(.horizontal, 14)
                                .padding(.vertical, 9)
                                .background(TKTheme.ink)
                                .foregroundStyle(.white)
                                .clipShape(Capsule())
                            }
                        }
                        .tkCard()
                    }
                    .padding(16)
                    .padding(.bottom, 84)
                }
            }
            .background(TKTheme.canvas)

            // Single Floating AI Avatar Button (Type + Speak)
            FloatingAIAssistantButton(
                title: store.isRentalWorkspace ? "Tenant AI" : "Project AI",
                subtitle: store.isRentalWorkspace ? (project?.clientName ?? "Tenant Assistant") : (project?.name ?? "Project Assistant"),
                context: store.isRentalWorkspace
                    ? "The user is viewing tenant '\(project?.clientName ?? "")' at '\(project?.venue ?? "")' ($\(Int(project?.rentAmountAud ?? 0))/\(project?.rentPeriod ?? "wk"), due \(project?.nextDueDate ?? ""))."
                    : "The user is viewing project '\(project?.name ?? "")' for \(project?.clientName ?? ""). Help add field notes or analyze turf metrics.",
                suggestions: store.isRentalWorkspace
                    ? [
                        "Draft a friendly rent reminder SMS",
                        "Draft a 7-day SA routine inspection notice",
                        "Add a maintenance note",
                    ]
                    : [
                        "Summarize current turf & contract metrics",
                        "Draft a client progress update",
                        "Add a Clegg & moisture field note",
                    ]
            ) { spokenNote in
                Task {
                    _ = await store.performAction([
                        "action": "add_project_note",
                        "projectId": projectId,
                        "body": spokenNote,
                    ])
                    store.showToast("Saved AI note to project!")
                }
            }
            .padding(20)
        }
        .navigationTitle(store.isRentalWorkspace ? (project?.clientName ?? "Tenant") : (project?.code ?? "Project"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    if store.isRentalWorkspace {
                        Button {
                            Task { _ = await store.markRentPaid(projectId: projectId) }
                        } label: {
                            Label("Mark Rent Paid", systemImage: "checkmark.circle")
                        }
                    }
                    Button {
                        if let p = project {
                            store.editingProject = p
                            store.showNewProjectSheet = true
                        }
                    } label: {
                        Label(store.isRentalWorkspace ? "Edit Tenant" : "Edit Project", systemImage: "pencil")
                    }
                    Button(role: .destructive) {
                        showDeleteConfirm = true
                    } label: {
                        Label(store.isRentalWorkspace ? "Remove Tenant" : "Delete Project", systemImage: "trash")
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                        .font(.title3)
                        .foregroundStyle(TKTheme.ink)
                }
            }
        }
        .confirmationDialog(store.isRentalWorkspace ? "Remove this tenant?" : "Delete this project?", isPresented: $showDeleteConfirm, titleVisibility: .visible) {
            Button(store.isRentalWorkspace ? "Remove Tenant" : "Delete Project", role: .destructive) {
                Task {
                    if await store.performAction(["action": "delete_project", "projectId": projectId]) {
                        store.showToast(store.isRentalWorkspace ? "Tenant removed." : "Project deleted.")
                        dismiss()
                    }
                }
            }
        }
        .sheet(isPresented: $showVoiceSheet) {
            VoiceListeningSheet(contextTitle: project?.name ?? "Project") { spokenNote in
                Task {
                    _ = await store.performAction([
                        "action": "add_project_note",
                        "projectId": projectId,
                        "body": spokenNote,
                    ])
                    store.showToast("Voice note saved to project!")
                }
            }
        }
        .sheet(isPresented: $showInvoiceSheet) {
            if let p = project {
                RentInvoiceQRSheet(tenant: p)
            }
        }
        .onAppear { hideBottomDock = true }
    }

    private func openTenantSms(for p: ProjectRecord, prefill: String) {
        let phoneClean = p.contactName.replacingOccurrences(of: " ", with: "")
        let matched = store.workspaceTenantSms.first(where: {
            $0.tenantName.lowercased() == p.clientName.lowercased() ||
            $0.phone.replacingOccurrences(of: " ", with: "") == phoneClean
        })
        store.pendingSmsDraft = prefill
        store.selectedInboxChannel = .sms
        store.activeTab = .inbox
        dismiss()
        if let sms = matched {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                store.deepLinkTenantSms = sms
            }
        }
    }

    private func docTile(title: String, status: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title)
                .font(.caption.weight(.bold))
                .foregroundStyle(TKTheme.ink)
                .lineLimit(1)
            Text(status)
                .font(.caption2.weight(.semibold))
                .foregroundStyle(TKTheme.accentGreen)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(10)
        .background(TKTheme.surfaceSoft)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func metricCard(title: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(TKTheme.secondaryInk)
                .lineLimit(1)
            Text(value)
                .font(.headline.weight(.bold))
                .foregroundStyle(TKTheme.ink)
                .lineLimit(1)
                .minimumScaleFactor(0.85)
        }
        .frame(maxWidth: .infinity, minHeight: 46, maxHeight: 46, alignment: .leading)
        .tkCard(cornerRadius: 18, padding: 14)
    }
}

struct ProjectFormView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    let existingProject: ProjectRecord?
    @State private var draft = ProjectDraftInput()
    @State private var selectedPhotos: [PhotosPickerItem] = []
    @State private var attachedThumbnails: [UIImage] = []
    @State private var isSaving = false
    @State private var showVoiceSheet = false

    private let contractTypes = ["Season Retainer", "Fixed Build", "Consultancy", "Fleet Supply"]
    private let statuses = ["active", "planning", "on_hold", "completed"]

    private var canSubmit: Bool {
        if store.isRentalWorkspace {
            let addr = draft.venue.trimmingCharacters(in: .whitespacesAndNewlines)
            return !draft.clientName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
                !addr.isEmpty && !isSaving
        }
        return !draft.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
            !draft.clientName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
            !isSaving
    }

    var body: some View {
        @Bindable var bindableStore = store

        NavigationStack {
            Form {
                if store.isRentalWorkspace {
                    Section("Tenant & Property") {
                        TextField("Tenant Name *", text: $draft.clientName)
                        TextField("Property Address *", text: $draft.venue)
                        TextField("Mobile Phone", text: $draft.contactName)
                            .keyboardType(.phonePad)
                    }

                    Section("Rent & Dates") {
                        HStack {
                            Text("Rent ($ AUD)")
                            Spacer()
                            TextField("680", text: $draft.rentAmountAud)
                                .keyboardType(.decimalPad)
                                .multilineTextAlignment(.trailing)
                        }
                        Picker("Cycle", selection: $draft.rentPeriod) {
                            Text("Weekly").tag("wk")
                            Text("Fortnightly").tag("fn")
                            Text("Monthly").tag("mo")
                        }
                        .pickerStyle(.segmented)

                        DatePicker("Next Due Date", selection: $draft.nextDueDate, displayedComponents: .date)

                        Picker("Status", selection: $draft.rentStatus) {
                            Text("Paid").tag("paid")
                            Text("Due Soon").tag("due_soon")
                            Text("Overdue").tag("overdue")
                        }
                        .pickerStyle(.segmented)

                        HStack {
                            Text("Bond ($ AUD)")
                            Spacer()
                            TextField("2720", text: $draft.bondAud)
                                .keyboardType(.decimalPad)
                                .multilineTextAlignment(.trailing)
                        }
                        DatePicker("Lease Ends", selection: $draft.targetEndDate, displayedComponents: .date)
                    }
                } else {
                Section("Client & Overview") {
                    TextField("Project Name *", text: $draft.name)
                    TextField("Client / Club Name *", text: $draft.clientName)
                    TextField("Primary Contact", text: $draft.contactName)
                    TextField("Venue / Ground", text: $draft.venue)
                    if existingProject != nil {
                        Picker("Status", selection: $draft.status) {
                            ForEach(statuses, id: \.self) { st in
                                Text(st.replacingOccurrences(of: "_", with: " ").capitalized).tag(st)
                            }
                        }
                    }
                }

                Section("Schedule & Contract") {
                    DatePicker("Start Date", selection: $draft.startDate, displayedComponents: .date)
                    DatePicker("Target End", selection: $draft.targetEndDate, displayedComponents: .date)
                    Picker("Contract Type", selection: $draft.contractType) {
                        ForEach(contractTypes, id: \.self) { ct in
                            Text(ct).tag(ct)
                        }
                    }
                    TextField("Contract Value (AUD)", text: $draft.contractValueAud)
                        .keyboardType(.decimalPad)
                    TextField("Invoiced (AUD)", text: $draft.invoicedAud)
                        .keyboardType(.decimalPad)
                }

                Section("Turf & Pitch Metrics") {
                    TextField("Wickets Count", text: $draft.wicketsCount)
                        .keyboardType(.numberPad)
                    TextField("Clegg Target (CIV)", text: $draft.cleggCiv)
                        .keyboardType(.decimalPad)
                    TextField("Moisture (%)", text: $draft.moisturePct)
                        .keyboardType(.decimalPad)
                    TextField("Cut Height (mm)", text: $draft.cutHeightMm)
                        .keyboardType(.decimalPad)
                    TextField("Planned Site Visits", text: $draft.visitsPlanned)
                        .keyboardType(.numberPad)
                    TextField("Scope Summary", text: $draft.scopeSummary, axis: .vertical)
                        .lineLimit(2...4)
                }

                Section("Site Photos") {
                    PhotosPicker(selection: $selectedPhotos, maxSelectionCount: 4, matching: .images) {
                        Label("Attach Turf & Site Photos", systemImage: "photo.on.rectangle.angled")
                    }
                    if !attachedThumbnails.isEmpty {
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                ForEach(Array(attachedThumbnails.enumerated()), id: \.offset) { _, img in
                                    Image(uiImage: img)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 72, height: 72)
                                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                                }
                            }
                            .padding(.vertical, 4)
                        }
                    }
                }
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
                        Text(isSaving ? (existingProject == nil ? "Creating..." : "Saving...") : (existingProject == nil ? "Create Now" : "Save Changes"))
                            .font(.subheadline.weight(.bold))
                    }
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .frame(height: 52)
                    .background(canSubmit ? TKTheme.ink : TKTheme.mutedInk)
                    .clipShape(Capsule())
                }
                .disabled(!canSubmit)
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 12)
                .background(TKTheme.canvas.opacity(0.95))
            }
            .navigationTitle(
                store.isRentalWorkspace
                    ? (existingProject == nil ? "New Tenant" : "Edit Tenant")
                    : (existingProject == nil ? "New Project" : "Edit Project")
            )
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
                if !draft.name.isEmpty || !draft.clientName.isEmpty || !draft.scopeSummary.isEmpty {
                    ToolbarItem(placement: .topBarTrailing) {
                        Menu {
                            Button(role: .destructive) {
                                draft = ProjectDraftInput()
                                attachedThumbnails = []
                                selectedPhotos = []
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
                            title: store.isRentalWorkspace
                                ? (existingProject == nil ? "New Tenant AI" : "Edit Tenant AI")
                                : (existingProject == nil ? "New Project AI" : "Edit Project AI"),
                            subtitle: store.isRentalWorkspace
                                ? "Type or speak tenant, address, rent & due date"
                                : "Type or speak client, contract & turf specs",
                            context: "The user is creating/editing a \(store.isRentalWorkspace ? "tenant lease" : "project") for \(store.activeCompany.name).",
                            suggestions: store.isRentalWorkspace
                                ? [
                                    "Olivia Chen, 8 King St Norwood, $590/wk due 24 Dec",
                                    "Bond $2360, fortnightly rent $1180",
                                    "Phone 0421 550 198, status Paid",
                                ]
                                : [
                                    "Scotch College, $45k Season Retainer, 6 wickets",
                                    "Set Clegg 330 CIV, moisture 23%, cut 7mm",
                                    "Assign MC22 mower and 1.5T roller",
                                ],
                            compactToolbar: true
                        ) { text in
                            applyExtractedFields(from: text)
                        }
                    }
                    .sharedBackgroundVisibility(.hidden)
                } else {
                    ToolbarItem(placement: .topBarTrailing) {
                        FloatingAIAssistantButton(
                            title: store.isRentalWorkspace
                                ? (existingProject == nil ? "New Tenant AI" : "Edit Tenant AI")
                                : (existingProject == nil ? "New Project AI" : "Edit Project AI"),
                            subtitle: store.isRentalWorkspace
                                ? "Type or speak tenant, address, rent & due date"
                                : "Type or speak client, contract & turf specs",
                            context: "The user is creating/editing a \(store.isRentalWorkspace ? "tenant lease" : "project") for \(store.activeCompany.name).",
                            suggestions: store.isRentalWorkspace
                                ? [
                                    "Olivia Chen, 8 King St Norwood, $590/wk due 24 Dec",
                                    "Bond $2360, fortnightly rent $1180",
                                    "Phone 0421 550 198, status Paid",
                                ]
                                : [
                                    "Scotch College, $45k Season Retainer, 6 wickets",
                                    "Set Clegg 330 CIV, moisture 23%, cut 7mm",
                                    "Assign MC22 mower and 1.5T roller",
                                ],
                            compactToolbar: true
                        ) { text in
                            applyExtractedFields(from: text)
                        }
                    }
                }
            }
            .onChange(of: selectedPhotos) { _, items in
                Task {
                    var loaded: [UIImage] = []
                    for item in items {
                        if let data = try? await item.loadTransferable(type: Data.self),
                           let uiImg = UIImage(data: data) {
                            loaded.append(uiImg)
                        }
                    }
                    attachedThumbnails = loaded
                }
            }
            .sheet(isPresented: $showVoiceSheet) {
                VoiceListeningSheet(contextTitle: "Auto-Fill Project") { transcript in
                    if draft.scopeSummary.isEmpty {
                        draft.scopeSummary = transcript
                    } else {
                        draft.scopeSummary += "\n" + transcript
                    }
                    store.showToast("Added voice note to scope!")
                }
            }
            .onAppear {
                if let p = existingProject {
                    draft.name = p.name
                    draft.clientName = p.clientName
                    draft.contactName = p.contactName
                    draft.venue = p.venue
                    draft.contractType = p.contractType
                    draft.contractValueAud = String(Int(p.contractValueAud))
                    draft.invoicedAud = String(Int(p.invoicedAud))
                    draft.status = p.status
                    draft.scopeSummary = p.scopeSummary
                    draft.wicketsCount = String(p.wicketsCount)
                    draft.cleggCiv = String(Int(p.cleggCiv))
                    draft.moisturePct = String(Int(p.moisturePct))
                    draft.cutHeightMm = String(p.cutHeightMm)
                    draft.visitsPlanned = String(p.visitsPlanned)
                    draft.equipmentAssigned = p.equipmentAssigned
                    if let r = p.rentAmountAud { draft.rentAmountAud = String(Int(r)) }
                    if let per = p.rentPeriod { draft.rentPeriod = per }
                    if let rs = p.rentStatus { draft.rentStatus = rs }
                    if let b = p.bondAud { draft.bondAud = String(Int(b)) }
                    if let nd = p.nextDueDate {
                        let fmt = DateFormatter()
                        fmt.dateFormat = "yyyy-MM-dd"
                        if let d = fmt.date(from: nd) { draft.nextDueDate = d }
                    }
                }
            }
        }
    }

    private func applyExtractedFields(from text: String) {
        Task {
            let (_, fields) = await store.extractProjectFields(from: text)
            if let v = fields["name"], !v.isEmpty {
                draft.name = v
                if store.isRentalWorkspace && draft.venue.isEmpty { draft.venue = v }
            }
            if let v = fields["clientName"], !v.isEmpty { draft.clientName = v }
            if let v = fields["contactName"], !v.isEmpty { draft.contactName = v }
            if let v = fields["venue"], !v.isEmpty { draft.venue = v }
            if let v = fields["contractValueAud"], !v.isEmpty { draft.contractValueAud = v }
            if let v = fields["invoicedAud"], !v.isEmpty { draft.invoicedAud = v }
            if let v = fields["wicketsCount"], !v.isEmpty { draft.wicketsCount = v }
            if let v = fields["cleggCiv"], !v.isEmpty { draft.cleggCiv = v }
            if let v = fields["moisturePct"], !v.isEmpty { draft.moisturePct = v }
            if let v = fields["cutHeightMm"], !v.isEmpty { draft.cutHeightMm = v }
            if let v = fields["equipmentAssigned"], !v.isEmpty { draft.equipmentAssigned = v }
            if let v = fields["rentAmountAud"], !v.isEmpty { draft.rentAmountAud = v }
            if let v = fields["rentPeriod"], ["wk", "fn", "mo"].contains(v) { draft.rentPeriod = v }
            if let v = fields["rentStatus"], ["paid", "due_soon", "overdue"].contains(v) { draft.rentStatus = v }
            if let v = fields["bondAud"], !v.isEmpty { draft.bondAud = v }
            if let v = fields["nextDueDate"], !v.isEmpty {
                let fmt = DateFormatter()
                fmt.dateFormat = "yyyy-MM-dd"
                if let d = fmt.date(from: v) { draft.nextDueDate = d }
            }
            if fields.isEmpty {
                draft.scopeSummary = draft.scopeSummary.isEmpty ? text : "\(draft.scopeSummary)\n\(text)"
            }
            store.showToast(store.isRentalWorkspace ? "AI filled tenant details!" : "AI filled \(max(1, fields.count)) project fields!")
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        let ok: Bool
        if let p = existingProject {
            ok = await store.updateProject(p.id, from: draft)
        } else {
            ok = await store.createProject(from: draft)
        }
        if ok {
            store.showToast(
                store.isRentalWorkspace
                    ? (existingProject == nil ? "Tenant added!" : "Tenant updated!")
                    : (existingProject == nil ? "Project created!" : "Project updated!")
            )
            dismiss()
        } else {
            store.showToast(store.isRentalWorkspace ? "Could not save tenant." : "Could not save project.")
        }
    }
}

struct VoiceListeningSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let contextTitle: String
    let onCommit: (String) -> Void

    @State private var pulse = false
    @State private var showKeyboard = false
    @State private var spokenText = ""
    @State private var isRecording = false
    @State private var isTranscribing = false
    @State private var recorder: AVAudioRecorder?
    @State private var recordingURL: URL?

    var body: some View {
        ZStack {
            Color.black.opacity(0.22)
                .ignoresSafeArea()
                .onTapGesture {
                    stopRecordingOnly()
                    dismiss()
                }

            VStack(spacing: 22) {
                // Header: Voice Assistant + Dark Circular Close Button
                HStack {
                    Text(isTranscribing ? "Transcribing..." : "Voice Assistant")
                        .font(.title3.weight(.semibold))
                        .foregroundStyle(Color(hex: 0x1E1E1E))
                        .padding(.leading, 6)
                    Spacer()
                    Button {
                        stopRecordingOnly()
                        dismiss()
                    } label: {
                        WonderIcon(name: .close, size: 16, color: .white)
                            .frame(width: 36, height: 36)
                            .background(Color(hex: 0x3D3D3D))
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                }

                // 4 Concentric Monochrome Ripple Rings + Center Dark Waveform Orb
                ZStack {
                    Circle()
                        .fill(Color(hex: 0xE8E8E8))
                        .frame(width: 248, height: 248)
                        .scaleEffect(pulse ? 1.06 : 0.97)
                        .animation(.easeInOut(duration: 1.8).repeatForever(autoreverses: true), value: pulse)

                    Circle()
                        .fill(Color(hex: 0xD5D5D5))
                        .frame(width: 190, height: 190)
                        .scaleEffect(pulse ? 1.07 : 0.96)
                        .animation(.easeInOut(duration: 1.45).repeatForever(autoreverses: true), value: pulse)

                    Circle()
                        .fill(Color(hex: 0xBFBFBF))
                        .frame(width: 130, height: 130)
                        .scaleEffect(pulse ? 1.09 : 0.95)
                        .animation(.easeInOut(duration: 1.15).repeatForever(autoreverses: true), value: pulse)

                    Circle()
                        .fill(Color(hex: 0xA8A8A8))
                        .frame(width: 78, height: 78)
                        .scaleEffect(pulse ? 1.1 : 0.95)
                        .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: pulse)

                    Button {
                        Task { await finishAndTranscribe() }
                    } label: {
                        Group {
                            if isTranscribing {
                                ProgressView()
                                    .tint(.white)
                            } else {
                                Image(systemName: "waveform")
                                    .font(.title3.weight(.semibold))
                                    .foregroundStyle(.white)
                            }
                        }
                        .frame(width: 48, height: 48)
                        .background(Color(hex: 0x3D3D3D))
                        .clipShape(Circle())
                        .overlay(Circle().stroke(Color(hex: 0xE7E7E7), lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                    .disabled(isTranscribing)
                }
                .frame(height: 256)

                // Contextual Fading-Tone Quote Text (or inline keyboard field)
                if showKeyboard {
                    TextField("Type note for \(contextTitle)...", text: $spokenText, axis: .vertical)
                        .lineLimit(2...3)
                        .padding(12)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                } else {
                    (
                        Text(isTranscribing ? "“Transcribing via " : "“Speak field note, ").foregroundColor(Color(hex: 0x1E1E1E)) +
                        Text(isTranscribing ? "Google AI Studio " : "Clegg CIV, ").foregroundColor(Color(hex: 0x888888)) +
                        Text(isTranscribing ? "Gemini" : "moisture ").foregroundColor(Color(hex: 0x5D5D5D)) +
                        Text(isTranscribing ? "...”" : "or update”").foregroundColor(Color(hex: 0xCCCCCC))
                    )
                    .font(.body.weight(.light))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 12)
                }

                // Footer: Left Keyboard Toggle + Center Tap Hint + Right Restart
                HStack {
                    Button {
                        stopRecordingOnly()
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                            showKeyboard.toggle()
                        }
                    } label: {
                        WonderIcon(name: .keyboard, size: 17, color: .white)
                            .frame(width: 36, height: 36)
                            .background(Color(hex: 0x3D3D3D))
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)

                    Spacer()

                    if !spokenText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        Button("Apply Note") {
                            onCommit(spokenText.trimmingCharacters(in: .whitespacesAndNewlines))
                            dismiss()
                        }
                        .font(.caption.weight(.bold))
                        .foregroundStyle(Color(hex: 0x1E1E1E))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(Capsule())
                    } else if isRecording {
                        Button("Tap orb when done") {
                            Task { await finishAndTranscribe() }
                        }
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(TKTheme.secondaryInk)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(Capsule())
                    }

                    Spacer()

                    Button {
                        spokenText = ""
                        stopRecordingOnly()
                        startRecording()
                    } label: {
                        WonderIcon(name: .refresh, size: 16, color: .white)
                            .frame(width: 36, height: 36)
                            .background(Color(hex: 0x3D3D3D))
                            .clipShape(Circle())
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(16)
            .tkLiquidGlass(cornerRadius: 24, tint: .white, opacity: 0.86)
            .padding(.horizontal, 18)
        }
        .presentationBackground(.clear)
        .onAppear {
            pulse = true
            startRecording()
        }
        .onDisappear {
            stopRecordingOnly()
        }
    }

    private func startRecording() {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
            try session.setActive(true)
            let url = FileManager.default.temporaryDirectory.appendingPathComponent("tk_voice_\(UUID().uuidString).m4a")
            let settings: [String: Any] = [
                AVFormatIDKey: Int(kAudioFormatMPEG4AAC),
                AVSampleRateKey: 16000,
                AVNumberOfChannelsKey: 1,
                AVEncoderAudioQualityKey: AVAudioQuality.medium.rawValue,
            ]
            let rec = try AVAudioRecorder(url: url, settings: settings)
            rec.record()
            recorder = rec
            recordingURL = url
            isRecording = true
        } catch {
            isRecording = false
        }
    }

    private func stopRecordingOnly() {
        recorder?.stop()
        recorder = nil
        isRecording = false
    }

    private func finishAndTranscribe() async {
        let typed = spokenText.trimmingCharacters(in: .whitespacesAndNewlines)
        if !typed.isEmpty {
            stopRecordingOnly()
            onCommit(typed)
            dismiss()
            return
        }
        let url = recordingURL
        stopRecordingOnly()
        guard let url else {
            dismiss()
            return
        }
        isTranscribing = true
        defer { isTranscribing = false }
        if let transcript = await store.transcribeAudio(fileURL: url) {
            onCommit(transcript)
            dismiss()
        } else {
            store.showToast("No speech detected — tap keyboard to type.")
        }
    }
}

struct AddRentalRepairSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var property = ""
    @State private var tradie = ""
    @State private var cost = ""
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Repair Issue") {
                    TextField("Issue (e.g. Leaking kitchen tap) *", text: $title)
                    TextField("Property Address", text: $property)
                    TextField("Tradie (optional)", text: $tradie)
                    TextField("Estimated Cost ($ AUD)", text: $cost)
                        .keyboardType(.decimalPad)
                }
            }
            .navigationTitle("New Repair")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving..." : "Save") {
                        Task {
                            isSaving = true
                            defer { isSaving = false }
                            let ok = await store.performAction([
                                "action": "create_rental_repair",
                                "title": title.trimmingCharacters(in: .whitespacesAndNewlines),
                                "property": property.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                                    ? (store.workspaceProjects.first?.venue ?? "All Properties")
                                    : property.trimmingCharacters(in: .whitespacesAndNewlines),
                                "tradie": tradie.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? "Unassigned" : tradie.trimmingCharacters(in: .whitespacesAndNewlines),
                                "costAud": Double(cost) ?? 0,
                            ])
                            if ok {
                                store.showToast("Repair added ✓")
                                dismiss()
                            }
                        }
                    }
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSaving)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct AddRentalExpenseSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var category = "SA Water"
    @State private var property = "All Properties"
    @State private var amount = ""
    @State private var isSaving = false

    private let categories = ["SA Water", "Council Rates", "Insurance", "Repairs", "Strata / ESL", "Other"]

    var body: some View {
        NavigationStack {
            Form {
                Section("ATO Rental Expense") {
                    TextField("Description (e.g. Q1 SA Water) *", text: $title)
                    Picker("Category", selection: $category) {
                        ForEach(categories, id: \.self) { Text($0).tag($0) }
                    }
                    TextField("Amount ($ AUD) *", text: $amount)
                        .keyboardType(.decimalPad)
                    TextField("Property", text: $property)
                }
            }
            .navigationTitle("New Expense")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving..." : "Save") {
                        Task {
                            isSaving = true
                            defer { isSaving = false }
                            let ok = await store.performAction([
                                "action": "create_rental_expense",
                                "title": title.trimmingCharacters(in: .whitespacesAndNewlines),
                                "category": category,
                                "property": property.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? "All Properties" : property.trimmingCharacters(in: .whitespacesAndNewlines),
                                "amountAud": Double(amount) ?? 0,
                            ])
                            if ok {
                                store.showToast("Expense logged ✓")
                                dismiss()
                            }
                        }
                    }
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || (Double(amount) ?? 0) <= 0 || isSaving)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct AddRentalUserSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var role = "tradie"
    @State private var phone = ""
    @State private var email = ""
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                Section("User & Role") {
                    TextField("Full Name or Business *", text: $name)
                    Picker("Role", selection: $role) {
                        Text("Owner").tag("owner")
                        Text("Accountant").tag("accountant")
                        Text("Tradie").tag("tradie")
                        Text("Tenant").tag("tenant")
                    }
                    .pickerStyle(.segmented)
                    TextField("Phone", text: $phone)
                        .keyboardType(.phonePad)
                    TextField("Email", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                }
            }
            .navigationTitle("Add User")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving..." : "Add") {
                        Task {
                            isSaving = true
                            defer { isSaving = false }
                            let ok = await store.performAction([
                                "action": "create_rental_user",
                                "name": name.trimmingCharacters(in: .whitespacesAndNewlines),
                                "role": role,
                                "phone": phone.trimmingCharacters(in: .whitespacesAndNewlines),
                                "email": email.trimmingCharacters(in: .whitespacesAndNewlines),
                            ])
                            if ok {
                                store.showToast("User added ✓")
                                dismiss()
                            }
                        }
                    }
                    .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSaving)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct RentalTaxSubPageView: View {
    @Environment(AppStore.self) private var store
    @Binding var hideBottomDock: Bool
    @Binding var rentalFy: String
    @Binding var marginalTaxRate: Double
    @Binding var loanInterestStr: String
    @Binding var depreciationStr: String
    @Binding var saSiteValueStr: String

    var body: some View {
        let expenses = store.overview?.rentalExpenses ?? []
        let weeklyTotal = store.workspaceProjects.reduce(0.0) { acc, p in
            let amt = p.rentAmountAud ?? 0
            if p.rentPeriod == "fn" { return acc + amt / 2.0 }
            if p.rentPeriod == "mo" { return acc + (amt * 12.0 / 52.0) }
            return acc + amt
        }
        let annualGross = Int(round(weeklyTotal * 52.0))
        let expTotal = Int(round(expenses.reduce(0.0) { $0 + $1.amountAud }))
        let loanInt = max(0, Int(Double(loanInterestStr) ?? 0))
        let dep = max(0, Int(Double(depreciationStr) ?? 0))
        let siteVal = max(0, Int(Double(saSiteValueStr) ?? 0))
        let saLandTax: Int = {
            if siteVal <= 787_000 { return 0 }
            if siteVal <= 1_198_000 { return Int(round(Double(siteVal - 787_000) * 0.005)) }
            if siteVal <= 1_550_000 { return Int(round(2055.0 + Double(siteVal - 1_198_000) * 0.0165)) }
            return Int(round(7863.0 + Double(siteVal - 1_550_000) * 0.024))
        }()
        let totalDeductions = expTotal + loanInt + dep + saLandTax
        let netTaxable = annualGross - totalDeductions
        let isNegGeared = netTaxable < 0
        let estAnnualImpact = Int(round(Double(abs(netTaxable)) * (marginalTaxRate + 0.02)))
        let estMonthlySetAside = Int(round(Double(estAnnualImpact) / 12.0))
        let csvURL = buildCsv(annualGross: annualGross, loanInt: loanInt, dep: dep, siteVal: siteVal, saLandTax: saLandTax, netTaxable: netTaxable, expenses: expenses)
        let pdfURL = buildPdf(annualGross: annualGross, totalDeductions: totalDeductions, netTaxable: netTaxable, isNegGeared: isNegGeared, estAnnualImpact: estAnnualImpact, siteVal: siteVal, saLandTax: saLandTax, expenses: expenses)

        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                // Tax Result Card
                VStack(alignment: .leading, spacing: 12) {
                    HStack(alignment: .top) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(isNegGeared ? "Est. ATO Refund" : "Est. Tax Set-Aside")
                                .font(.caption.weight(.bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            Text(isNegGeared ? "+$\(estAnnualImpact.formatted())/yr" : "$\(estMonthlySetAside.formatted())/mo")
                                .font(.title2.monospaced().weight(.bold))
                                .foregroundStyle(isNegGeared ? TKTheme.accentGreen : TKTheme.ink)
                        }
                        Spacer()
                        Text(isNegGeared ? "Neg. Geared" : "~$\(estAnnualImpact.formatted())/yr")
                            .font(.caption2.weight(.bold))
                            .foregroundStyle(isNegGeared ? TKTheme.accentGreen : TKTheme.secondaryInk)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(isNegGeared ? TKTheme.accentGreen.opacity(0.12) : TKTheme.surfaceSoft)
                            .clipShape(Capsule())
                    }

                    Divider()

                    HStack {
                        taxStat(label: "Gross Rent", value: "$\(annualGross.formatted())")
                        taxStat(label: "Deductions", value: "-$\(totalDeductions.formatted())")
                        taxStat(label: "SA Land Tax", value: "$\(saLandTax.formatted())")
                    }
                }
                .tkCard(cornerRadius: 22, padding: 16)

                // Financial Year & Marginal Rate
                VStack(alignment: .leading, spacing: 12) {
                    Text("Tax Settings (ATO · SA)")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)

                    HStack {
                        Text("Financial Year")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(TKTheme.secondaryInk)
                        Spacer()
                        HStack(spacing: 6) {
                            ForEach(["FY2025-26", "FY2026-27"], id: \.self) { fy in
                                Button {
                                    rentalFy = fy
                                } label: {
                                    Text(fy.replacingOccurrences(of: "FY", with: ""))
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(rentalFy == fy ? .white : TKTheme.ink)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .background(rentalFy == fy ? TKTheme.ink : TKTheme.surfaceSoft)
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    HStack {
                        Text("Marginal Rate")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(TKTheme.secondaryInk)
                        Spacer()
                        HStack(spacing: 6) {
                            ForEach([(0.30, "30%"), (0.37, "37%"), (0.45, "45%")], id: \.0) { rate, label in
                                Button {
                                    marginalTaxRate = rate
                                } label: {
                                    Text(label)
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(marginalTaxRate == rate ? .white : TKTheme.ink)
                                        .padding(.horizontal, 12)
                                        .padding(.vertical, 6)
                                        .background(marginalTaxRate == rate ? TKTheme.ink : TKTheme.surfaceSoft)
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    Text("Includes 2% Medicare Levy. Residential rent is GST-free in Australia.")
                        .font(.caption2)
                        .foregroundStyle(TKTheme.mutedInk)
                }
                .tkCard(cornerRadius: 22, padding: 16)

                // Optional Loan Interest, Depreciation & SA Site Value
                VStack(alignment: .leading, spacing: 12) {
                    Text("Loan, Depreciation & SA Land")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)

                    taxInputRow(label: "Loan Interest / yr ($)", text: $loanInterestStr)
                    taxInputRow(label: "Depreciation / yr ($)", text: $depreciationStr)
                    taxInputRow(label: "Combined SA Site Value ($)", text: $saSiteValueStr)

                    Text("RevenueSA Land Tax threshold: $787,000 (exempt below threshold).")
                        .font(.caption2)
                        .foregroundStyle(TKTheme.mutedInk)
                }
                .tkCard(cornerRadius: 22, padding: 16)

                // Per-Property Breakdown
                VStack(alignment: .leading, spacing: 10) {
                    Text("Properties Included (\(store.workspaceProjects.count))")
                        .font(.subheadline.weight(.bold))
                        .foregroundStyle(TKTheme.ink)
                    ForEach(store.workspaceProjects) { p in
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(p.venue.isEmpty ? p.name : p.venue)
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Text(p.clientName)
                                    .font(.caption2)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            Spacer()
                            Text("$\(Int(p.rentAmountAud ?? 0).formatted())/\(p.rentPeriod ?? "wk")")
                                .font(.caption.monospaced().weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                        }
                    }
                }
                .tkCard(cornerRadius: 22, padding: 16)

                // Export Declaration Files
                VStack(spacing: 10) {
                    if let pdfURL {
                        ShareLink(item: pdfURL) {
                            Label("Export Tax Declaration PDF", systemImage: "doc.richtext")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity)
                                .frame(height: 48)
                                .background(TKTheme.ink)
                                .clipShape(Capsule())
                        }
                    }
                    if let csvURL {
                        ShareLink(item: csvURL) {
                            Label("Export ATO Item 21 CSV", systemImage: "tablecells")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(TKTheme.ink)
                                .frame(maxWidth: .infinity)
                                .frame(height: 46)
                                .background(TKTheme.surface)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                        }
                    }
                }
            }
            .padding(16)
            .padding(.bottom, 32)
        }
        .background(TKTheme.canvas)
        .navigationTitle("ATO & SA Tax")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear { hideBottomDock = true }
    }

    private func taxStat(label: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label)
                .font(.caption2)
                .foregroundStyle(TKTheme.secondaryInk)
            Text(value)
                .font(.caption.monospaced().weight(.bold))
                .foregroundStyle(TKTheme.ink)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func taxInputRow(label: String, text: Binding<String>) -> some View {
        HStack {
            Text(label)
                .font(.caption.weight(.semibold))
                .foregroundStyle(TKTheme.secondaryInk)
            Spacer()
            TextField("0", text: text)
                .keyboardType(.numberPad)
                .font(.subheadline.monospaced().weight(.bold))
                .multilineTextAlignment(.trailing)
                .frame(width: 112)
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .background(TKTheme.surfaceSoft)
                .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        }
    }

    private func buildCsv(annualGross: Int, loanInt: Int, dep: Int, siteVal: Int, saLandTax: Int, netTaxable: Int, expenses: [RentalExpenseRecord]) -> URL? {
        let props = store.workspaceProjects
        let propCount = max(1, props.count)
        var lines: [String] = [
            "ATO ITEM 21 RENTAL PROPERTY SCHEDULE (\(rentalFy) - SOUTH AUSTRALIA)",
            "Prepared For,Trent Kelly (Kelly Rentals),GST Status,GST-Free Residential Rent",
            "Marginal Rate,\(Int(round(marginalTaxRate * 100)))% + 2% Medicare,RevenueSA Site Value,$\(siteVal),RevenueSA Land Tax,$\(saLandTax)",
            "",
            "Property Address,Tenant,Gross Rent,Loan Interest,Council Rates,SA Water,Insurance,Repairs,RevenueSA Land Tax,Depreciation,Net Rent",
        ]
        for p in props {
            let addr = p.venue.isEmpty ? p.name : p.venue
            let wk: Double = {
                let amt = p.rentAmountAud ?? 0
                if p.rentPeriod == "fn" { return amt / 2.0 }
                if p.rentPeriod == "mo" { return amt * 12.0 / 52.0 }
                return amt
            }()
            let gross = Int(round(wk * 52.0))
            let prefix = addr.components(separatedBy: ",").first?.lowercased() ?? ""
            let matched = expenses.filter { $0.property.lowercased().contains(prefix) || $0.property == "All Properties" }
            func sumCat(_ cat: String) -> Int {
                Int(round(matched.filter { $0.category == cat }.reduce(0.0) { $0 + ($1.property == "All Properties" ? $1.amountAud / Double(propCount) : $1.amountAud) }))
            }
            let council = sumCat("Council Rates")
            let water = sumCat("SA Water")
            let ins = sumCat("Insurance")
            let rep = sumCat("Repairs")
            let pInt = loanInt / propCount
            let pDep = dep / propCount
            let pLand = saLandTax / propCount
            let pNet = gross - (council + water + ins + rep + pInt + pDep + pLand)
            lines.append("\"\(addr)\",\"\(p.clientName)\",\(gross),\(pInt),\(council),\(water),\(ins),\(rep),\(pLand),\(pDep),\(pNet)")
        }
        lines.append("\"TOTAL PORTFOLIO\",\"\",\(annualGross),\(loanInt),,,,,\(saLandTax),\(dep),\(netTaxable)")
        lines.append("")
        lines.append("Date,Category,Property,Description,Amount AUD")
        for e in expenses {
            lines.append("\(e.date),\"\(e.category)\",\"\(e.property)\",\"\(e.title)\",\(Int(e.amountAud))")
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("ATO_Item21_Rental_Schedule_\(rentalFy).csv")
        try? lines.joined(separator: "\n").write(to: url, atomically: true, encoding: .utf8)
        return url
    }

    private func buildPdf(annualGross: Int, totalDeductions: Int, netTaxable: Int, isNegGeared: Bool, estAnnualImpact: Int, siteVal: Int, saLandTax: Int, expenses: [RentalExpenseRecord]) -> URL? {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("ATO_Tax_Declaration_\(rentalFy).pdf")
        let pageRect = CGRect(x: 0, y: 0, width: 595, height: 842)
        let renderer = UIGraphicsPDFRenderer(bounds: pageRect)
        let data = renderer.pdfData { ctx in
            ctx.beginPage()
            let titleAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 18), .foregroundColor: UIColor.black]
            let subAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 11), .foregroundColor: UIColor.darkGray]
            let headAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 12), .foregroundColor: UIColor.black]
            let bodyAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.monospacedSystemFont(ofSize: 10.5, weight: .regular), .foregroundColor: UIColor.black]

            var y: CGFloat = 44
            "ATO Item 21 · Rental Tax Declaration (\(rentalFy))".draw(at: CGPoint(x: 40, y: y), withAttributes: titleAttrs); y += 26
            "Kelly Rentals · South Australia · GST-Free Residential Rent · Rate \(Int(round(marginalTaxRate * 100)))% + 2% Medicare".draw(at: CGPoint(x: 40, y: y), withAttributes: subAttrs); y += 28
            "PORTFOLIO SUMMARY (AUD)".draw(at: CGPoint(x: 40, y: y), withAttributes: headAttrs); y += 20
            "Gross Annual Rent:     $\(annualGross.formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "Total Deductions:     -$\(totalDeductions.formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "Net Taxable Rent:      \(netTaxable < 0 ? "-" : "")$\(abs(netTaxable).formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "\(isNegGeared ? "Est. ATO Refund:" : "Est. Tax Payable:")      \(isNegGeared ? "+" : "")$\(estAnnualImpact.formatted()) / yr".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 17
            "RevenueSA Land Tax:    $\(saLandTax.formatted()) (Site Value $\(siteVal.formatted()))".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 28
            "ITEMISED DEDUCTIONS (\(expenses.count))".draw(at: CGPoint(x: 40, y: y), withAttributes: headAttrs); y += 20
            for e in expenses.prefix(20) {
                "• \(e.date)  [\(e.category)]  \(e.title)  —  $\(Int(e.amountAud).formatted())".draw(at: CGPoint(x: 40, y: y), withAttributes: bodyAttrs); y += 16
            }
        }
        try? data.write(to: url)
        return url
    }
}

struct RentInvoiceQRSheet: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let tenant: ProjectRecord

    @State private var invoiceKind = "rent" // "rent" | "water"
    @State private var amountText = ""
    @State private var isSending = false

    private var invoiceCode: String {
        "INV-\(tenant.code.replacingOccurrences(of: "-", with: ""))-\(invoiceKind == "water" ? "WTR" : "RNT")"
    }

    private var activeAmount: Int {
        if let v = Int(amountText), v > 0 { return v }
        return invoiceKind == "water" ? 185 : Int(tenant.rentAmountAud ?? 580)
    }

    private var paymentPayload: String {
        let addr = tenant.venue.isEmpty ? tenant.name : tenant.venue
        return "PAYID:rent@kellyrentals.com.au|BSB:065-000|ACC:10489210|AMT:\(activeAmount)AUD|REF:\(invoiceCode)|PROP:\(addr)"
    }

    private func makeQRCodeImage(from string: String) -> UIImage? {
        let context = CIContext()
        let filter = CIFilter.qrCodeGenerator()
        filter.message = Data(string.utf8)
        filter.correctionLevel = "M"
        guard let output = filter.outputImage else { return nil }
        let scaled = output.transformed(by: CGAffineTransform(scaleX: 10, y: 10))
        guard let cgImg = context.createCGImage(scaled, from: scaled.extent) else { return nil }
        return UIImage(cgImage: cgImg)
    }

    private func buildInvoicePdf(qrImage: UIImage?) -> URL? {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("\(invoiceCode).pdf")
        let pageRect = CGRect(x: 0, y: 0, width: 595, height: 842)
        let renderer = UIGraphicsPDFRenderer(bounds: pageRect)
        let addr = tenant.venue.isEmpty ? tenant.name : tenant.venue
        let itemLabel = invoiceKind == "water" ? "SA Water Usage Recharge" : "Residential Rent (\(tenant.rentPeriod ?? "wk"))"
        let data = renderer.pdfData { ctx in
            ctx.beginPage()
            let titleAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 20), .foregroundColor: UIColor.black]
            let subAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 12), .foregroundColor: UIColor.darkGray]
            let bodyAttrs: [NSAttributedString.Key: Any] = [.font: UIFont.monospacedSystemFont(ofSize: 12, weight: .regular), .foregroundColor: UIColor.black]

            "Kelly Rentals · Tax-Free Rent Invoice".draw(at: CGPoint(x: 44, y: 48), withAttributes: titleAttrs)
            "Invoice #\(invoiceCode)  ·  Due \(tenant.nextDueDate ?? "On receipt")".draw(at: CGPoint(x: 44, y: 76), withAttributes: subAttrs)
            "Tenant:   \(tenant.clientName)".draw(at: CGPoint(x: 44, y: 118), withAttributes: bodyAttrs)
            "Property: \(addr)".draw(at: CGPoint(x: 44, y: 138), withAttributes: bodyAttrs)
            "Item:     \(itemLabel)".draw(at: CGPoint(x: 44, y: 158), withAttributes: bodyAttrs)
            "Amount:   $\(activeAmount.formatted()).00 AUD (GST-Free)".draw(at: CGPoint(x: 44, y: 184), withAttributes: titleAttrs)

            "PAY VIA PAYID / NPP BANK TRANSFER".draw(at: CGPoint(x: 44, y: 240), withAttributes: subAttrs)
            "PayID: rent@kellyrentals.com.au".draw(at: CGPoint(x: 44, y: 262), withAttributes: bodyAttrs)
            "BSB: 065-000   Acc: 1048 9210   Ref: \(invoiceCode)".draw(at: CGPoint(x: 44, y: 282), withAttributes: bodyAttrs)

            if let qrImage {
                qrImage.draw(in: CGRect(x: 44, y: 320, width: 170, height: 170))
                "Scan QR to pay via PayID (Demo)".draw(at: CGPoint(x: 44, y: 500), withAttributes: subAttrs)
            }
        }
        try? data.write(to: url)
        return url
    }

    var body: some View {
        let qrImg = makeQRCodeImage(from: paymentPayload)
        let pdfURL = buildInvoicePdf(qrImage: qrImg)
        let addr = tenant.venue.isEmpty ? tenant.name : tenant.venue

        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    // Invoice Type Toggle (Rent vs SA Water)
                    Picker("Invoice Type", selection: $invoiceKind) {
                        Text("Rent").tag("rent")
                        Text("SA Water").tag("water")
                    }
                    .pickerStyle(.segmented)
                    .onChange(of: invoiceKind) { _, newKind in
                        amountText = newKind == "water" ? "185" : "\(Int(tenant.rentAmountAud ?? 580))"
                    }

                    // Clean Invoice + Scannable QR Card
                    VStack(spacing: 14) {
                        HStack(alignment: .top) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(tenant.clientName)
                                    .font(.headline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                Text(addr)
                                    .font(.caption)
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                            Spacer()
                            Text(invoiceCode)
                                .font(.caption2.monospaced().weight(.bold))
                                .foregroundStyle(TKTheme.secondaryInk)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(TKTheme.surfaceSoft)
                                .clipShape(Capsule())
                        }

                        HStack {
                            Text("Amount ($ AUD)")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(TKTheme.secondaryInk)
                            Spacer()
                            TextField("\(activeAmount)", text: $amountText)
                                .keyboardType(.numberPad)
                                .font(.title3.monospaced().weight(.bold))
                                .multilineTextAlignment(.trailing)
                                .frame(width: 110)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .background(TKTheme.surfaceSoft)
                                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                        }

                        Divider()

                        // Native CoreImage QR Code (Simulated PayID / NPP)
                        if let qrImg {
                            VStack(spacing: 8) {
                                Image(uiImage: qrImg)
                                    .interpolation(.none)
                                    .resizable()
                                    .scaledToFit()
                                    .frame(width: 172, height: 172)
                                    .padding(12)
                                    .background(Color.white)
                                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                                            .stroke(TKTheme.border, lineWidth: 1)
                                    )

                                Text("Scan to pay $\(activeAmount.formatted()) via PayID (Demo)")
                                    .font(.caption2.weight(.semibold))
                                    .foregroundStyle(TKTheme.secondaryInk)
                            }
                        }

                        // PayID & Bank Details
                        VStack(spacing: 6) {
                            HStack {
                                Text("PayID")
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(TKTheme.mutedInk)
                                Spacer()
                                Button {
                                    UIPasteboard.general.string = "rent@kellyrentals.com.au"
                                    store.showToast("PayID copied ✓")
                                } label: {
                                    Text("rent@kellyrentals.com.au  Copy")
                                        .font(.caption.monospaced().weight(.semibold))
                                        .foregroundStyle(TKTheme.ink)
                                }
                                .buttonStyle(.plain)
                            }
                            HStack {
                                Text("BSB / Acc")
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(TKTheme.mutedInk)
                                Spacer()
                                Text("065-000 · 1048 9210")
                                    .font(.caption.monospaced().weight(.semibold))
                                    .foregroundStyle(TKTheme.ink)
                            }
                            HStack {
                                Text("Reference")
                                    .font(.caption2.weight(.bold))
                                    .foregroundStyle(TKTheme.mutedInk)
                                Spacer()
                                Text(invoiceCode)
                                    .font(.caption.monospaced().weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                            }
                        }
                        .padding(12)
                        .background(TKTheme.surfaceSoft)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                    .tkCard(cornerRadius: 24, padding: 16)

                    // Action Buttons: Send via SMS + Share Invoice PDF
                    VStack(spacing: 10) {
                        Button {
                            let firstName = tenant.clientName.components(separatedBy: " ").first ?? tenant.clientName
                            let label = invoiceKind == "water" ? "SA Water usage" : "rent"
                            let msg = "Hi \(firstName), here is your \(label) invoice (\(invoiceCode)) for \(addr): $\(activeAmount) AUD due \(tenant.nextDueDate ?? "this week"). Pay via PayID: rent@kellyrentals.com.au (Ref: \(invoiceCode)) or BSB 065-000 Acc 1048 9210. Thanks! — Trent"
                            let phoneClean = tenant.contactName.replacingOccurrences(of: " ", with: "")
                            let matched = store.workspaceTenantSms.first(where: {
                                $0.tenantName.lowercased() == tenant.clientName.lowercased() ||
                                $0.phone.replacingOccurrences(of: " ", with: "") == phoneClean
                            })
                            store.pendingSmsDraft = msg
                            store.selectedInboxChannel = .sms
                            store.activeTab = .inbox
                            dismiss()
                            if let sms = matched {
                                DispatchQueue.main.asyncAfter(deadline: .now() + 0.18) {
                                    store.deepLinkTenantSms = sms
                                }
                            }
                        } label: {
                            Label("Send Invoice via SMS", systemImage: "paperplane.fill")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(.white)
                                .frame(maxWidth: .infinity)
                                .frame(height: 48)
                                .background(TKTheme.ink)
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)

                        if let pdfURL {
                            ShareLink(item: pdfURL) {
                                Label("Share Invoice & QR PDF", systemImage: "square.and.arrow.up")
                                    .font(.subheadline.weight(.bold))
                                    .foregroundStyle(TKTheme.ink)
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 46)
                                    .background(TKTheme.surface)
                                    .clipShape(Capsule())
                                    .overlay(Capsule().stroke(TKTheme.border, lineWidth: 1))
                            }
                        }
                    }
                }
                .padding(16)
            }
            .background(TKTheme.canvas)
            .navigationTitle("Invoice & Payment QR")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
            .onAppear {
                amountText = "\(Int(tenant.rentAmountAud ?? 580))"
            }
        }
        .presentationDetents([.large])
    }
}
