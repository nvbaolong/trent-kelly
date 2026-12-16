import Foundation

enum DemoData {
    static func makeOverview() -> OverviewResponse {
        let nowIso = ISO8601DateFormatter().string(from: Date())
        return OverviewResponse(
            analytics: AnalyticsPayload(
                storageMode: "demo-seed",
                today: AnalyticsBucket(
                    pageViews: 42,
                    uniqueVisitors: 31,
                    topPages: [
                        AnalyticsCountItem(label: "/", count: 16),
                        AnalyticsCountItem(label: "/machinery", count: 12),
                        AnalyticsCountItem(label: "/agronomy", count: 8),
                    ],
                    topLocations: [
                        AnalyticsCountItem(label: "SA · Adelaide", count: 14),
                        AnalyticsCountItem(label: "VIC · Melbourne", count: 9),
                    ]
                ),
                week: AnalyticsBucket(
                    pageViews: 284,
                    uniqueVisitors: 196,
                    topPages: [
                        AnalyticsCountItem(label: "/", count: 98),
                        AnalyticsCountItem(label: "/machinery", count: 74),
                        AnalyticsCountItem(label: "/agronomy", count: 52),
                        AnalyticsCountItem(label: "/contact", count: 34),
                    ],
                    topLocations: [
                        AnalyticsCountItem(label: "SA · Adelaide", count: 78),
                        AnalyticsCountItem(label: "VIC · Melbourne", count: 46),
                        AnalyticsCountItem(label: "NSW · Sydney", count: 38),
                        AnalyticsCountItem(label: "WA · Perth", count: 22),
                    ]
                )
            ),
            conversations: [
                ConversationSession(
                    id: "demo_chat_1",
                    visitorName: "Lachlan Reid",
                    organization: "St Peter's College Adelaide",
                    updatedAt: nowIso,
                    unreadByTrent: 2,
                    messages: [
                        ChatMessage(
                            id: "m1",
                            role: "user",
                            content: "Hi Trent, we're preparing 6 turf wickets for pre-season trials next month. Can you advise on rolling schedule & Clegg targets?",
                            timestamp: nowIso
                        ),
                        ChatMessage(
                            id: "m2",
                            role: "assistant",
                            content: "Thanks Lachlan! I've flagged this for Trent so he can share a tailored moisture & Clegg plan for your block.",
                            timestamp: nowIso
                        ),
                    ]
                ),
                ConversationSession(
                    id: "demo_chat_2",
                    visitorName: "Marcus Henderson",
                    organization: "Melbourne Grammar",
                    updatedAt: nowIso,
                    unreadByTrent: 1,
                    messages: [
                        ChatMessage(
                            id: "m3",
                            role: "user",
                            content: "Looking for POA pricing on two MC22 Pro wicket cylinder mowers delivered to Melbourne.",
                            timestamp: nowIso
                        ),
                    ]
                ),
            ],
            emails: [
                EmailThread(
                    id: "demo_email_1",
                    companyId: nil,
                    fromName: "Lachlan Reid",
                    fromEmail: "l.reid@stpeters.sa.edu.au",
                    organization: "St Peter's College Adelaide",
                    subject: "Pre-season turf wicket block moisture & Clegg audit",
                    status: "unread",
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "em1",
                            sender: "client",
                            body: "Hi Trent,\n\nWe're three weeks out from our intercollegiate fixtures and want to book an on-site soil moisture and Clegg Hammer diagnostic across the main oval table. Are you free Thursday morning?\n\nCheers,\nLachlan",
                            timestamp: nowIso
                        ),
                    ]
                ),
                EmailThread(
                    id: "demo_email_2",
                    companyId: nil,
                    fromName: "Claire Donovan",
                    fromEmail: "claire@geelongturfclub.org.au",
                    organization: "Geelong District Cricket",
                    subject: "MC26 Wide-Table Cylinder Mower — Fleet Quote",
                    status: "unread",
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "em2",
                            sender: "client",
                            body: "Hi Trent,\n\nCould you send through an updated quote for the MC26 with grooming reel and transport trailer? Committee meets Monday evening.\n\nKind regards,\nClaire",
                            timestamp: nowIso
                        ),
                    ]
                ),
                EmailThread(
                    id: "demo_email_3",
                    companyId: nil,
                    fromName: "David Whitaker",
                    fromEmail: "d.whitaker@perthovals.wa.gov.au",
                    organization: "Perth Turf Precinct",
                    subject: "Drop-in wicket tray conditioning schedule",
                    status: "replied",
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "em3",
                            sender: "client",
                            body: "Thanks for the updated rolling program — Clegg readings jumped to 335 CIV this morning.",
                            timestamp: nowIso
                        ),
                    ]
                ),
                EmailThread(
                    id: "demo_remail_1",
                    companyId: "tk_rentals",
                    fromName: "Emma Dawson",
                    fromEmail: "emma.dawson@outlook.com.au",
                    organization: "14 Osmond Tce, Norwood SA",
                    subject: "Lease renewal — happy to sign for another 12 months",
                    status: "unread",
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "rem1",
                            sender: "client",
                            body: "Hi Trent,\n\nLiam and I would love to renew our lease at 14 Osmond Tce, Norwood for another 12 months from July. Let us know when you send the SA Form 2 extension through.\n\nThanks,\nEmma",
                            timestamp: nowIso
                        ),
                    ]
                ),
                EmailThread(
                    id: "demo_remail_2",
                    companyId: "tk_rentals",
                    fromName: "CBS Bonds Online SA",
                    fromEmail: "bonds@sa.gov.au",
                    organization: "Consumer & Business Services SA",
                    subject: "Residential Tenancy Bond Lodgement Receipt — #SA-79104",
                    status: "replied",
                    createdAt: nowIso,
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "rem2",
                            sender: "client",
                            body: "Confirmation: Bond of $2,160.00 AUD for 8/42 Jetty Rd, Glenelg SA is active and held with CBS South Australia.",
                            timestamp: nowIso
                        ),
                    ]
                ),
            ],
            tenantMessages: [
                TenantMessageThread(
                    id: "sms_1",
                    companyId: "tk_rentals",
                    tenantName: "Noah Williams",
                    phone: "0423 519 840",
                    property: "27 King William Rd, Unley SA",
                    status: "unread",
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "sm1",
                            sender: "client",
                            body: "Hi Trent, sorry rent was 2 days late — transferring the $620 via PayID tonight after work.",
                            timestamp: nowIso
                        ),
                    ]
                ),
                TenantMessageThread(
                    id: "sms_2",
                    companyId: "tk_rentals",
                    tenantName: "Sophia Nguyen",
                    phone: "0411 742 308",
                    property: "8/42 Jetty Rd, Glenelg SA",
                    status: "unread",
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "sm2",
                            sender: "client",
                            body: "Morning Trent, the kitchen mixer tap has a slow drip. Happy for Adelaide Plumbing Co to pop by Thursday morning.",
                            timestamp: nowIso
                        ),
                    ]
                ),
                TenantMessageThread(
                    id: "sms_3",
                    companyId: "tk_rentals",
                    tenantName: "Emma & Liam Dawson",
                    phone: "0412 384 920",
                    property: "14 Osmond Tce, Norwood SA",
                    status: "replied",
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "sm3",
                            sender: "client",
                            body: "Weekly rent $680 sent through this morning via PayID. Thanks Trent!",
                            timestamp: nowIso
                        ),
                    ]
                ),
            ],
            googleAuth: GoogleAuthStatus(
                configured: true,
                connected: false,
                email: nil,
                name: nil,
                picture: nil,
                connectedAt: nil,
                liveGmailCount: 0
            ),
            linkedin: [
                LinkedInThread(
                    id: "demo_li_1",
                    senderName: "Callum Fraser",
                    senderTitle: "Head Curator · Sydney Oval Group",
                    company: "Sydney Oval Group",
                    profileUrl: "https://www.linkedin.com/messaging/",
                    status: "unread",
                    updatedAt: nowIso,
                    messages: [
                        ThreadMessage(
                            id: "li1",
                            sender: "client",
                            body: "Hey Trent — saw your recent drop-in wicket compaction breakdown. Would love to catch up when you're next in NSW.",
                            timestamp: nowIso
                        ),
                    ]
                ),
            ],
            bookings: [
                BookingRecord(
                    id: "demo_bk_1",
                    companyId: nil,
                    name: "Lachlan Reid",
                    email: "l.reid@stpeters.sa.edu.au",
                    organization: "St Peter's College Adelaide",
                    date: "2026-12-14",
                    time: "10:30 AM",
                    topic: "Pre-season wicket block audit",
                    status: "confirmed"
                ),
                BookingRecord(
                    id: "demo_bk_2",
                    companyId: nil,
                    name: "Claire Donovan",
                    email: "claire@geelongturfclub.org.au",
                    organization: "Geelong District Cricket",
                    date: "2026-12-15",
                    time: "02:00 PM",
                    topic: "MC26 Fleet specification review",
                    status: "confirmed"
                ),
                BookingRecord(
                    id: "demo_rbk_1",
                    companyId: "tk_rentals",
                    name: "Plumber Tap Check · Sophia Nguyen",
                    email: nil,
                    organization: "8/42 Jetty Rd, Glenelg SA",
                    date: "2026-12-17",
                    time: "01:30 PM",
                    topic: "Adelaide Plumbing Co — replace mixer cartridge",
                    status: "confirmed"
                ),
                BookingRecord(
                    id: "demo_rbk_2",
                    companyId: "tk_rentals",
                    name: "Routine Inspection · Emma Dawson",
                    email: nil,
                    organization: "14 Osmond Tce, Norwood SA",
                    date: "2026-12-19",
                    time: "10:30 AM",
                    topic: "14-day SA Form 3 notice sent",
                    status: "confirmed"
                ),
            ],
            quotes: [
                QuoteRecord(
                    id: "demo_q_1",
                    name: "Marcus Henderson",
                    organization: "Melbourne Grammar",
                    items: ["2x MC22 Pro Wicket Cylinder Mower", "SC18 Scarifier"],
                    status: "new",
                    createdAt: nowIso
                ),
            ],
            trentStatus: TrentStatus(
                id: "adelaide",
                label: "In Adelaide, SA",
                detail: "Available for consultations",
                tone: "available"
            ),
            blackoutDates: [],
            botControls: BotControls(
                approvedAnswers: [
                    "All machinery pricing is POA — Trent responds personally within 24 hours.",
                    "Available for interstate & international turf wicket diagnostics.",
                ],
                blockedTopics: ["Competitor pricing"],
                flaggedMessageIds: [],
                aiCategories: ["Urgent Replies", "Consultations", "Equipment Quotes", "Field Operations"]
            ),
            siteContent: SiteContentConfig(
                bio: "Master cricket turf curator & agronomy consultant with 25+ years preparing international-grade wickets.",
                contactEmail: "trent@tkturfservices.com.au",
                contactLocation: "Adelaide, South Australia",
                heroTagline: "The Science Beneath 22 Yards"
            ),
            siteEditRequests: [
                SiteEditRequest(
                    id: "demo_edit_1",
                    section: "Machinery",
                    request: "Add new 2026 MC26 Wide-Table spec sheet PDF link.",
                    status: "sent",
                    createdAt: nowIso
                ),
            ],
            projects: [
                ProjectRecord(
                    id: "demo_proj_1",
                    companyId: "tk_turf",
                    code: "TK-2026-01",
                    name: "St Peter's Main Oval Wicket Renovation",
                    clientName: "St Peter's College Adelaide",
                    contactName: "Lachlan Reid",
                    venue: "Main Oval · Adelaide, SA",
                    startDate: "2026-10-01",
                    targetEndDate: "2027-03-30",
                    contractType: "Season Retainer",
                    contractValueAud: 48500,
                    invoicedAud: 24250,
                    status: "active",
                    scopeSummary: "Full 6-wicket clay profile conditioning, weekly moisture & Clegg Hammer diagnostics, and pre-match rolling program.",
                    wicketsCount: 6,
                    cleggCiv: 335,
                    moisturePct: 23.5,
                    cutHeightMm: 4.5,
                    visitsCompleted: 5,
                    visitsPlanned: 12,
                    equipmentAssigned: "MC22 Pro · 1,000kg Roller · Clegg 2.25kg",
                    photos: ["pitch-tournament.png", "pitch-close.png"],
                    milestones: [
                        ProjectMilestone(id: "ms1", label: "Baseline soil & moisture audit", title: nil, dueDate: "2026-10-15", done: true),
                        ProjectMilestone(id: "ms2", label: "Pre-season Clegg 330+ CIV sign-off", title: nil, dueDate: "2026-12-18", done: false),
                    ],
                    notes: [
                        ProjectNote(id: "n1", author: "Trent Kelly", body: "Center strip holding 23.5% moisture at 40mm depth. Ready for heavy rolling pass.", createdAt: nowIso),
                    ],
                    rentAmountAud: nil,
                    rentPeriod: nil,
                    nextDueDate: nil,
                    rentStatus: nil,
                    bondAud: nil,
                    rentHistory: nil
                ),
                ProjectRecord(
                    id: "demo_proj_2",
                    companyId: "tk_turf",
                    code: "TK-2026-02",
                    name: "Barossa Regional Turf Precinct",
                    clientName: "Barossa Valley Cricket",
                    contactName: "Sam Gallagher",
                    venue: "Nuriootpa Oval, SA",
                    startDate: "2026-11-10",
                    targetEndDate: "2027-04-15",
                    contractType: "Consultancy",
                    contractValueAud: 32000,
                    invoicedAud: 16000,
                    status: "active",
                    scopeSummary: "Outfield drainage grading and 4-pitch turf table establishment for regional carnival.",
                    wicketsCount: 4,
                    cleggCiv: 310,
                    moisturePct: 25.0,
                    cutHeightMm: 6.0,
                    visitsCompleted: 3,
                    visitsPlanned: 8,
                    equipmentAssigned: "SC18 Scarifier · Moisture Probe",
                    photos: ["oval-aerial.png"],
                    milestones: [
                        ProjectMilestone(id: "ms3", label: "Top-dressing & laser level check", title: nil, dueDate: "2026-12-20", done: false),
                    ],
                    notes: [],
                    rentAmountAud: nil,
                    rentPeriod: nil,
                    nextDueDate: nil,
                    rentStatus: nil,
                    bondAud: nil,
                    rentHistory: nil
                ),
                ProjectRecord(
                    id: "demo_proj_3",
                    companyId: "tk_machinery",
                    code: "TM-2026-04",
                    name: "Geelong Turf Fleet Delivery",
                    clientName: "Geelong District Cricket",
                    contactName: "Claire Donovan",
                    venue: "Geelong, VIC",
                    startDate: "2026-11-20",
                    targetEndDate: "2027-01-30",
                    contractType: "Fleet Supply",
                    contractValueAud: 64000,
                    invoicedAud: 32000,
                    status: "active",
                    scopeSummary: "Supply, commissioning, and curator training for MC26 Wide-Table Cylinder Mower & trailer package.",
                    wicketsCount: 8,
                    cleggCiv: 320,
                    moisturePct: 24.0,
                    cutHeightMm: 5.0,
                    visitsCompleted: 2,
                    visitsPlanned: 4,
                    equipmentAssigned: "MC26 Wide-Table · Transport Trailer",
                    photos: ["stadium-1.png"],
                    milestones: [
                        ProjectMilestone(id: "ms4", label: "Pre-delivery blade calibration", title: nil, dueDate: "2026-12-19", done: false),
                    ],
                    notes: [],
                    rentAmountAud: nil,
                    rentPeriod: nil,
                    nextDueDate: nil,
                    rentStatus: nil,
                    bondAud: nil,
                    rentHistory: nil
                ),
                ProjectRecord(
                    id: "demo_proj_4",
                    companyId: "tk_academy",
                    code: "22Y-2026-02",
                    name: "Perth Drop-In Wicket Program",
                    clientName: "Perth Turf Precinct",
                    contactName: "David Whitaker",
                    venue: "Perth, WA",
                    startDate: "2026-09-15",
                    targetEndDate: "2027-02-28",
                    contractType: "Fixed Build",
                    contractValueAud: 89000,
                    invoicedAud: 54000,
                    status: "active",
                    scopeSummary: "Portable steel-tray drop-in wicket conditioning, root-zone aeration, and tournament pitch readiness.",
                    wicketsCount: 5,
                    cleggCiv: 350,
                    moisturePct: 22.0,
                    cutHeightMm: 3.8,
                    visitsCompleted: 6,
                    visitsPlanned: 10,
                    equipmentAssigned: "Clegg Lab · Tray Crane Spec",
                    photos: ["pitch-tournament.png", "stadium-1.png"],
                    milestones: [
                        ProjectMilestone(id: "ms5", label: "Tournament Tray #3 installation audit", title: nil, dueDate: "2026-12-22", done: false),
                    ],
                    notes: [],
                    rentAmountAud: nil,
                    rentPeriod: nil,
                    nextDueDate: nil,
                    rentStatus: nil,
                    bondAud: nil,
                    rentHistory: nil
                ),
                ProjectRecord(
                    id: "proj_rent_1",
                    companyId: "tk_rentals",
                    code: "KR-01",
                    name: "14 Osmond Tce, Norwood SA",
                    clientName: "Emma & Liam Dawson",
                    contactName: "0412 384 920",
                    venue: "14 Osmond Tce, Norwood SA",
                    startDate: "2026-07-01",
                    targetEndDate: "2027-06-30",
                    contractType: "Fixed Lease",
                    contractValueAud: 680,
                    invoicedAud: 2720,
                    status: "active",
                    scopeSummary: "$680 / wk · Paid via PayID",
                    wicketsCount: 3,
                    cleggCiv: 0,
                    moisturePct: 0,
                    cutHeightMm: 0,
                    visitsCompleted: 2,
                    visitsPlanned: 4,
                    equipmentAssigned: "CBS Bond #SA-88412",
                    photos: [],
                    milestones: [
                        ProjectMilestone(id: "rms1", label: "CBS SA Bond lodged ($2,720)", title: nil, dueDate: nil, done: true),
                        ProjectMilestone(id: "rms2", label: "Send 12-month Form 2 renewal", title: nil, dueDate: "2026-12-22", done: false),
                    ],
                    notes: [],
                    rentAmountAud: 680,
                    rentPeriod: "wk",
                    nextDueDate: "2026-12-22",
                    rentStatus: "paid",
                    bondAud: 2720,
                    rentHistory: [
                        RentPaymentRecord(id: "rh1", date: "2026-12-15", amountAud: 680, method: "PayID", status: "paid"),
                        RentPaymentRecord(id: "rh2", date: "2026-12-08", amountAud: 680, method: "PayID", status: "paid"),
                        RentPaymentRecord(id: "rh3", date: "2026-12-01", amountAud: 680, method: "PayID", status: "paid"),
                    ]
                ),
                ProjectRecord(
                    id: "proj_rent_2",
                    companyId: "tk_rentals",
                    code: "KR-02",
                    name: "8/42 Jetty Rd, Glenelg SA",
                    clientName: "Sophia Nguyen",
                    contactName: "0411 742 308",
                    venue: "8/42 Jetty Rd, Glenelg SA",
                    startDate: "2026-04-15",
                    targetEndDate: "2027-04-15",
                    contractType: "Fixed Lease",
                    contractValueAud: 540,
                    invoicedAud: 2160,
                    status: "active",
                    scopeSummary: "$540 / wk · Due in 2 days",
                    wicketsCount: 2,
                    cleggCiv: 0,
                    moisturePct: 0,
                    cutHeightMm: 0,
                    visitsCompleted: 2,
                    visitsPlanned: 4,
                    equipmentAssigned: "CBS Bond #SA-79104",
                    photos: [],
                    milestones: [
                        ProjectMilestone(id: "rms3", label: "CBS SA Bond lodged ($2,160)", title: nil, dueDate: nil, done: true),
                        ProjectMilestone(id: "rms4", label: "Fix kitchen mixer tap drip", title: nil, dueDate: "2026-12-17", done: false),
                    ],
                    notes: [],
                    rentAmountAud: 540,
                    rentPeriod: "wk",
                    nextDueDate: "2026-12-18",
                    rentStatus: "due_soon",
                    bondAud: 2160,
                    rentHistory: [
                        RentPaymentRecord(id: "rh4", date: "2026-12-11", amountAud: 540, method: "Bank Transfer", status: "paid"),
                        RentPaymentRecord(id: "rh5", date: "2026-12-04", amountAud: 540, method: "Bank Transfer", status: "paid"),
                    ]
                ),
                ProjectRecord(
                    id: "proj_rent_3",
                    companyId: "tk_rentals",
                    code: "KR-03",
                    name: "27 King William Rd, Unley SA",
                    clientName: "Noah Williams",
                    contactName: "0423 519 840",
                    venue: "27 King William Rd, Unley SA",
                    startDate: "2026-09-01",
                    targetEndDate: "2027-08-31",
                    contractType: "Fixed Lease",
                    contractValueAud: 620,
                    invoicedAud: 2480,
                    status: "active",
                    scopeSummary: "$620 / wk · 2 days overdue",
                    wicketsCount: 2,
                    cleggCiv: 0,
                    moisturePct: 0,
                    cutHeightMm: 0,
                    visitsCompleted: 1,
                    visitsPlanned: 4,
                    equipmentAssigned: "CBS Bond #SA-90315",
                    photos: [],
                    milestones: [
                        ProjectMilestone(id: "rms5", label: "Check overdue $620 PayID transfer", title: nil, dueDate: "2026-12-16", done: false),
                    ],
                    notes: [],
                    rentAmountAud: 620,
                    rentPeriod: "wk",
                    nextDueDate: "2026-12-14",
                    rentStatus: "overdue",
                    bondAud: 2480,
                    rentHistory: [
                        RentPaymentRecord(id: "rh6", date: "2026-12-07", amountAud: 620, method: "PayID", status: "paid"),
                        RentPaymentRecord(id: "rh7", date: "2026-11-30", amountAud: 620, method: "PayID", status: "paid"),
                    ]
                ),
            ],
            rentalRepairs: [
                RentalRepairRecord(id: "rep_1", property: "8/42 Jetty Rd, Glenelg SA", tenantName: "Sophia Nguyen", title: "Kitchen mixer tap slow drip", tradie: "Adelaide Plumbing Co", costAud: 185, status: "booked", createdAt: nowIso),
                RentalRepairRecord(id: "rep_2", property: "14 Osmond Tce, Norwood SA", tenantName: "Emma & Liam Dawson", title: "Side gate latch alignment", tradie: "Eastside Handyman SA", costAud: 120, status: "open", createdAt: nowIso),
                RentalRepairRecord(id: "rep_3", property: "27 King William Rd, Unley SA", tenantName: "Noah Williams", title: "Annual smoke alarm compliance check", tradie: "Eastside Electrical SA", costAud: 110, status: "done", createdAt: nowIso),
            ],
            rentalExpenses: [
                RentalExpenseRecord(id: "exp_1", property: "14 Osmond Tce, Norwood SA", category: "SA Water", title: "Q4 SA Water supply & usage", amountAud: 264, date: "2026-12-12"),
                RentalExpenseRecord(id: "exp_2", property: "8/42 Jetty Rd, Glenelg SA", category: "Council Rates", title: "City of Holdfast Bay Q2 Rates", amountAud: 412, date: "2026-12-05"),
                RentalExpenseRecord(id: "exp_3", property: "All Properties", category: "Insurance", title: "Terri Scheer Landlord Insurance (Monthly)", amountAud: 195, date: "2026-11-28"),
                RentalExpenseRecord(id: "exp_4", property: "27 King William Rd, Unley SA", category: "Repairs", title: "Smoke alarm compliance certificate", amountAud: 110, date: "2026-12-02"),
            ],
            rentalUsers: [
                RentalUserRecord(id: "ru_1", name: "Trent Kelly", role: "owner", roleLabel: "Owner · Full Access", phone: "0418 820 100", email: "trent@tkturfservices.com.au", property: nil, accessActive: true),
                RentalUserRecord(id: "ru_2", name: "Sarah Kelly", role: "owner", roleLabel: "Co-Owner · Full Access", phone: "0418 820 101", email: "sarah@kellyrentals.com.au", property: nil, accessActive: true),
                RentalUserRecord(id: "ru_3", name: "David Chen CPA", role: "accountant", roleLabel: "Accountant · Tax & Ledger Only", phone: "08 8223 4410", email: "d.chen@adelaidecpa.com.au", property: nil, accessActive: true),
                RentalUserRecord(id: "ru_4", name: "Adelaide Plumbing Co", role: "tradie", roleLabel: "Plumber · Norwood & Glenelg", phone: "0419 552 800", email: "jobs@adelaideplumbing.com.au", property: nil, accessActive: true),
                RentalUserRecord(id: "ru_5", name: "Eastside Electrical SA", role: "tradie", roleLabel: "Electrician · Smoke Alarms", phone: "0402 331 940", email: "service@eastsideelectrical.com.au", property: nil, accessActive: true),
                RentalUserRecord(id: "ru_6", name: "Emma & Liam Dawson", role: "tenant", roleLabel: "Tenant Portal · 14 Osmond Tce", phone: "0412 384 920", email: "emma.dawson@outlook.com.au", property: "14 Osmond Tce, Norwood SA", accessActive: true),
                RentalUserRecord(id: "ru_7", name: "Sophia Nguyen", role: "tenant", roleLabel: "Tenant Portal · 8/42 Jetty Rd", phone: "0411 742 308", email: "sophia.nguyen@gmail.com", property: "8/42 Jetty Rd, Glenelg SA", accessActive: true),
                RentalUserRecord(id: "ru_8", name: "Noah Williams", role: "tenant", roleLabel: "Tenant Portal · 27 King William Rd", phone: "0423 519 840", email: "noah.williams@icloud.com", property: "27 King William Rd, Unley SA", accessActive: false),
            ],
            customTodos: [
                CustomTodoRecord(id: "todo_1", companyId: nil, title: "Review Clegg 335 CIV log for St Peter's", category: "Field Operations", priority: "urgent", done: false),
                CustomTodoRecord(id: "todo_2", companyId: nil, title: "Confirm MC26 freight quote to Geelong", category: "Equipment Quotes", priority: "later", done: false),
                CustomTodoRecord(id: "rtodo_1", companyId: "tk_rentals", title: "Confirm Noah Williams $620 rent transfer", category: "Rent & Bills", priority: "urgent", done: false),
                CustomTodoRecord(id: "rtodo_2", companyId: "tk_rentals", title: "Pay SA Water quarterly bill — Unley", category: "Rent & Bills", priority: "later", done: false),
            ],
            dailyChecklist: [
                DailyChecklistItem(id: "email:demo_email_1", companyId: nil, source: "email", sourceId: "demo_email_1", title: "Reply to Lachlan Reid", subtitle: "St Peter's College · Pre-season audit", priority: "urgent", done: false),
                DailyChecklistItem(id: "chat:demo_chat_1", companyId: nil, source: "chat", sourceId: "demo_chat_1", title: "Website Chat: Lachlan Reid", subtitle: "Pre-season turf wicket rolling schedule", priority: "urgent", done: false),
                DailyChecklistItem(id: "email:demo_email_2", companyId: nil, source: "email", sourceId: "demo_email_2", title: "Reply to Claire Donovan", subtitle: "Geelong District · MC26 Fleet Quote", priority: "urgent", done: false),
                DailyChecklistItem(id: "booking:demo_bk_1", companyId: nil, source: "booking", sourceId: "demo_bk_1", title: "Call with Lachlan Reid", subtitle: "2026-12-14 · 10:30 AM", priority: "urgent", done: false),
                DailyChecklistItem(id: "custom:todo_1", companyId: nil, source: "custom", sourceId: "todo_1", title: "Review Clegg 335 CIV log for St Peter's", subtitle: "Field Operations", priority: "urgent", done: false),
                DailyChecklistItem(id: "custom:todo_2", companyId: nil, source: "custom", sourceId: "todo_2", title: "Confirm MC26 freight quote to Geelong", subtitle: "Equipment Quotes", priority: "later", done: true),
                DailyChecklistItem(id: "sms:sms_1", companyId: "tk_rentals", source: "sms", sourceId: "sms_1", title: "SMS from Noah Williams", subtitle: "27 King William Rd, Unley SA · Rent $620 tonight", priority: "urgent", done: false),
                DailyChecklistItem(id: "sms:sms_2", companyId: "tk_rentals", source: "sms", sourceId: "sms_2", title: "SMS from Sophia Nguyen", subtitle: "8/42 Jetty Rd, Glenelg SA · Kitchen tap drip", priority: "urgent", done: false),
                DailyChecklistItem(id: "email:demo_remail_1", companyId: "tk_rentals", source: "email", sourceId: "demo_remail_1", title: "Email from Emma Dawson", subtitle: "14 Osmond Tce, Norwood SA · 12-month lease renewal", priority: "later", done: false),
                DailyChecklistItem(id: "custom:rtodo_1", companyId: "tk_rentals", source: "custom", sourceId: "rtodo_1", title: "Confirm Noah Williams $620 rent transfer", subtitle: "Rent & Bills", priority: "urgent", done: false),
            ],
            checklistSummary: ChecklistSummary(total: 6, done: 1, remaining: 5, urgentRemaining: 4, pct: 17),
            counters: CountersPayload(
                totalContacts: 8,
                needsReply: 4,
                unreadChats: 2,
                unreadEmails: 2,
                unreadLinkedIn: 1,
                unreadTenantSms: 2,
                activeBookings: 2,
                newQuotes: 1
            )
        )
    }
}
