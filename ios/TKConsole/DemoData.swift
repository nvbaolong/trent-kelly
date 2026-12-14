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
                    name: "Claire Donovan",
                    email: "claire@geelongturfclub.org.au",
                    organization: "Geelong District Cricket",
                    date: "2026-12-15",
                    time: "02:00 PM",
                    topic: "MC26 Fleet specification review",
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
                    ]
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
                    notes: []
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
                    notes: []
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
                    notes: []
                ),
            ],
            customTodos: [
                CustomTodoRecord(id: "todo_1", title: "Review Clegg 335 CIV log for St Peter's", category: "Field Operations", priority: "urgent", done: false),
                CustomTodoRecord(id: "todo_2", title: "Confirm MC26 freight quote to Geelong", category: "Equipment Quotes", priority: "later", done: false),
            ],
            dailyChecklist: [
                DailyChecklistItem(id: "email:demo_email_1", source: "email", sourceId: "demo_email_1", title: "Reply to Lachlan Reid", subtitle: "St Peter's College · Pre-season audit", priority: "urgent", done: false),
                DailyChecklistItem(id: "chat:demo_chat_1", source: "chat", sourceId: "demo_chat_1", title: "Website Chat: Lachlan Reid", subtitle: "Pre-season turf wicket rolling schedule", priority: "urgent", done: false),
                DailyChecklistItem(id: "email:demo_email_2", source: "email", sourceId: "demo_email_2", title: "Reply to Claire Donovan", subtitle: "Geelong District · MC26 Fleet Quote", priority: "urgent", done: false),
                DailyChecklistItem(id: "booking:demo_bk_1", source: "booking", sourceId: "demo_bk_1", title: "Call with Lachlan Reid", subtitle: "2026-12-14 · 10:30 AM", priority: "urgent", done: false),
                DailyChecklistItem(id: "custom:todo_1", source: "custom", sourceId: "todo_1", title: "Review Clegg 335 CIV log for St Peter's", subtitle: "Field Operations", priority: "urgent", done: false),
                DailyChecklistItem(id: "custom:todo_2", source: "custom", sourceId: "todo_2", title: "Confirm MC26 freight quote to Geelong", subtitle: "Equipment Quotes", priority: "later", done: true),
            ],
            checklistSummary: ChecklistSummary(total: 6, done: 1, remaining: 5, urgentRemaining: 4, pct: 17),
            counters: CountersPayload(
                totalContacts: 8,
                needsReply: 4,
                unreadChats: 2,
                unreadEmails: 2,
                unreadLinkedIn: 1,
                activeBookings: 2,
                newQuotes: 1
            )
        )
    }
}
