import Foundation

struct OverviewResponse: Codable {
    let analytics: AnalyticsPayload
    let conversations: [ConversationSession]
    let emails: [EmailThread]
    let tenantMessages: [TenantMessageThread]?
    let googleAuth: GoogleAuthStatus?
    let linkedin: [LinkedInThread]
    let bookings: [BookingRecord]
    let quotes: [QuoteRecord]
    let trentStatus: TrentStatus
    let blackoutDates: [String]
    let botControls: BotControls
    let siteContent: SiteContentConfig
    let siteEditRequests: [SiteEditRequest]
    let projects: [ProjectRecord]
    let rentalRepairs: [RentalRepairRecord]?
    let rentalExpenses: [RentalExpenseRecord]?
    let rentalUsers: [RentalUserRecord]?
    let customTodos: [CustomTodoRecord]?
    let dailyChecklist: [DailyChecklistItem]
    let checklistSummary: ChecklistSummary
    let counters: CountersPayload
}

struct GoogleAuthStatus: Codable {
    let configured: Bool
    let connected: Bool
    let email: String?
    let name: String?
    let picture: String?
    let connectedAt: String?
    let liveGmailCount: Int?
}

struct AnalyticsPayload: Codable {
    let storageMode: String
    let today: AnalyticsBucket
    let week: AnalyticsBucket
}

struct AnalyticsBucket: Codable {
    let pageViews: Int
    let uniqueVisitors: Int
    let topPages: [AnalyticsCountItem]
    let topLocations: [AnalyticsCountItem]
}

struct AnalyticsCountItem: Codable, Identifiable {
    var id: String { label }
    let label: String
    let count: Int
}

struct ConversationSession: Codable, Identifiable, Hashable {
    let id: String
    let visitorName: String?
    let organization: String?
    let updatedAt: String
    let unreadByTrent: Int
    let messages: [ChatMessage]
}

struct ChatMessage: Codable, Identifiable, Hashable {
    let id: String
    let role: String
    let content: String
    let timestamp: String?
}

struct EmailThread: Codable, Identifiable, Hashable {
    let id: String
    let companyId: String?
    let fromName: String
    let fromEmail: String
    let organization: String
    let subject: String
    let status: String
    let createdAt: String
    let updatedAt: String
    let messages: [ThreadMessage]

    var isLiveGmail: Bool {
        id.hasPrefix("gmail_")
    }
}

struct TenantMessageThread: Codable, Identifiable, Hashable {
    let id: String
    let companyId: String?
    let tenantName: String
    let phone: String
    let property: String
    let status: String
    let updatedAt: String
    let messages: [ThreadMessage]
}

struct LinkedInThread: Codable, Identifiable, Hashable {
    let id: String
    let senderName: String
    let senderTitle: String?
    let company: String
    let profileUrl: String?
    let status: String
    let updatedAt: String
    let messages: [ThreadMessage]
}

struct ThreadMessage: Codable, Identifiable, Hashable {
    let id: String
    let sender: String
    let body: String
    let timestamp: String
}

struct BookingRecord: Codable, Identifiable {
    let id: String
    let companyId: String?
    let name: String
    let email: String?
    let organization: String
    let date: String
    let time: String
    let topic: String?
    let status: String
}

struct QuoteRecord: Codable, Identifiable {
    let id: String
    let name: String
    let organization: String
    let items: [String]
    let status: String
    let createdAt: String
}

struct TrentStatus: Codable, Equatable {
    let id: String
    let label: String
    let detail: String
    let tone: String
}

struct BotControls: Codable {
    let approvedAnswers: [String]
    let blockedTopics: [String]
    let flaggedMessageIds: [String]?
    let aiCategories: [String]?
}

struct SiteContentConfig: Codable {
    let bio: String
    let contactEmail: String
    let contactLocation: String
    let heroTagline: String
}

struct SiteEditRequest: Codable, Identifiable {
    let id: String
    let section: String
    let request: String
    let status: String
    let createdAt: String
}

struct ProjectRecord: Codable, Identifiable, Hashable {
    let id: String
    let companyId: String?
    let code: String
    let name: String
    let clientName: String
    let contactName: String
    let venue: String
    let startDate: String
    let targetEndDate: String
    let contractType: String
    let contractValueAud: Double
    let invoicedAud: Double
    let status: String
    let scopeSummary: String
    let wicketsCount: Int
    let cleggCiv: Double
    let moisturePct: Double
    let cutHeightMm: Double
    let visitsCompleted: Int
    let visitsPlanned: Int
    let equipmentAssigned: String
    let photos: [String]?
    let milestones: [ProjectMilestone]
    let notes: [ProjectNote]
    let rentAmountAud: Double?
    let rentPeriod: String?
    let nextDueDate: String?
    let rentStatus: String?
    let bondAud: Double?
    let rentHistory: [RentPaymentRecord]?
}

struct RentPaymentRecord: Codable, Identifiable, Hashable {
    let id: String
    let date: String
    let amountAud: Double
    let method: String
    let status: String
}

struct RentalRepairRecord: Codable, Identifiable, Hashable {
    let id: String
    let property: String
    let tenantName: String
    let title: String
    let tradie: String
    let costAud: Double
    let status: String
    let createdAt: String
}

struct RentalExpenseRecord: Codable, Identifiable, Hashable {
    let id: String
    let property: String
    let category: String
    let title: String
    let amountAud: Double
    let date: String
}

struct RentalUserRecord: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let role: String
    let roleLabel: String
    let phone: String
    let email: String
    let property: String?
    let accessActive: Bool
}

struct ProjectMilestone: Codable, Identifiable, Hashable {
    let id: String
    let label: String?
    let title: String?
    let dueDate: String?
    let done: Bool

    var displayTitle: String {
        label ?? title ?? "Milestone"
    }
}

struct ProjectNote: Codable, Identifiable, Hashable {
    let id: String
    let author: String?
    let body: String
    let createdAt: String
}

struct CustomTodoRecord: Codable, Identifiable {
    let id: String
    let companyId: String?
    let title: String
    let category: String
    let priority: String
    let done: Bool
}

struct DailyChecklistItem: Codable, Identifiable {
    let id: String
    let companyId: String?
    let source: String
    let sourceId: String
    let title: String
    let subtitle: String
    let priority: String
    let done: Bool
}

struct ChecklistSummary: Codable {
    let total: Int
    let done: Int
    let remaining: Int
    let urgentRemaining: Int
    let pct: Int
}

struct CountersPayload: Codable {
    let totalContacts: Int
    let needsReply: Int
    let unreadChats: Int
    let unreadEmails: Int
    let unreadLinkedIn: Int
    let unreadTenantSms: Int?
    let activeBookings: Int
    let newQuotes: Int
}

struct AIAssistResponse: Codable {
    let ok: Bool?
    let reply: String
    let actionsExecuted: [String]?
}

struct ProjectDraftInput {
    var name: String = ""
    var clientName: String = ""
    var contactName: String = ""
    var venue: String = ""
    var startDate: Date = Date()
    var targetEndDate: Date = Calendar.current.date(byAdding: .month, value: 3, to: Date()) ?? Date()
    var contractType: String = "Season Retainer"
    var contractValueAud: String = "45000"
    var invoicedAud: String = "0"
    var status: String = "active"
    var scopeSummary: String = ""
    var wicketsCount: String = "4"
    var cleggCiv: String = "320"
    var moisturePct: String = "24"
    var cutHeightMm: String = "7.5"
    var visitsPlanned: String = "8"
    var equipmentAssigned: String = ""
    var photos: [String] = []
    var rentAmountAud: String = "580"
    var rentPeriod: String = "wk"
    var nextDueDate: Date = Date()
    var rentStatus: String = "paid"
    var bondAud: String = "2320"
}

struct AIMessageItem: Identifiable {
    let id = UUID().uuidString
    let role: String // "trent" | "ai"
    let text: String
    let actions: [String]
}

enum AppTab: String, CaseIterable, Identifiable {
    case home
    case inbox
    case schedule
    case projects
    case settings

    var id: String { rawValue }

    var label: String {
        switch self {
        case .home: return "Home"
        case .inbox: return "Inbox"
        case .schedule: return "Schedule"
        case .projects: return "Projects"
        case .settings: return "Settings"
        }
    }

    var wonderIcon: WonderIconName {
        switch self {
        case .home: return .grid
        case .inbox: return .mail
        case .schedule: return .clockBadge
        case .projects: return .folder
        case .settings: return .settings
        }
    }
}

enum InboxChannelTab: String, CaseIterable, Identifiable {
    case sms = "Messages"
    case chat = "Chat"
    case email = "Email"
    case linkedin = "LinkedIn"

    var id: String { rawValue }
}
