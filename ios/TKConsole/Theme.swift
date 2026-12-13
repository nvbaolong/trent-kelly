import SwiftUI

enum TKTheme {
    static let canvas = Color(hex: 0xEFECE8)
    static let surface = Color.white
    static let surfaceSoft = Color(hex: 0xF4F3F0)
    static let surfaceSubtle = Color(hex: 0xFAF9F7)
    static let ink = Color(hex: 0x1C1C1C)
    static let secondaryInk = Color(hex: 0x6E6A63)
    static let mutedInk = Color(hex: 0x8E8B85)
    static let border = Color.black.opacity(0.05)

    static let accentYellow = Color(hex: 0xF2C94C)
    static let accentYellowSoft = Color(hex: 0xFFF7DC)
    static let accentGreen = Color(hex: 0x1F7A4D)
    static let accentGreenSoft = Color(hex: 0xE8F6EE)
    static let accentRed = Color(hex: 0xE54D3E)
    static let accentRedSoft = Color(hex: 0xFDECEB)
    static let accentBlue = Color(hex: 0x2F6FDB)
    static let accentBlueSoft = Color(hex: 0xEAF1FE)
}

extension Color {
    init(hex: UInt, alpha: Double = 1.0) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255.0,
            green: Double((hex >> 8) & 0xFF) / 255.0,
            blue: Double(hex & 0xFF) / 255.0,
            opacity: alpha
        )
    }
}

enum CompanyWorkspaceID: String, CaseIterable, Identifiable, Codable {
    case tkTurf = "tk_turf"
    case tkMachinery = "tk_machinery"
    case tkAcademy = "tk_academy"

    var id: String { rawValue }

    var name: String {
        switch self {
        case .tkTurf: return "TK Turf Services"
        case .tkMachinery: return "TK Turf Machinery"
        case .tkAcademy: return "22 Yards Consulting"
        }
    }

    var shortName: String {
        switch self {
        case .tkTurf: return "TK"
        case .tkMachinery: return "TM"
        case .tkAcademy: return "22Y"
        }
    }

    var tagline: String {
        switch self {
        case .tkTurf: return "Turf Agronomy & Pitch Advisory"
        case .tkMachinery: return "Commercial Mowers & Fleet Supply"
        case .tkAcademy: return "Drop-In & Tournament Wickets"
        }
    }

    var badgeColor: Color {
        switch self {
        case .tkTurf: return Color(hex: 0x1E1D1B)
        case .tkMachinery: return Color(hex: 0x1F5E3B)
        case .tkAcademy: return Color(hex: 0x1F4A78)
        }
    }

    var accentColor: Color {
        switch self {
        case .tkTurf: return Color(hex: 0xF2C94C)
        case .tkMachinery: return Color(hex: 0xA3E6B8)
        case .tkAcademy: return Color(hex: 0xF8DC6C)
        }
    }

    var analyticsScale: Double {
        switch self {
        case .tkTurf: return 1.0
        case .tkMachinery: return 0.78
        case .tkAcademy: return 0.62
        }
    }
}

struct CompanyLogoBadge: View {
    let company: CompanyWorkspaceID
    var size: CGFloat = 40

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.34, style: .continuous)
                .fill(company.badgeColor)
            VStack(spacing: 1) {
                Text(company.shortName)
                    .font(.system(size: size * 0.32, weight: .black, design: .rounded))
                    .foregroundStyle(.white)
                Capsule()
                    .fill(company.accentColor)
                    .frame(width: size * 0.36, height: 2.5)
            }
        }
        .frame(width: size, height: size)
        .shadow(color: Color.black.opacity(0.08), radius: 6, y: 2)
    }
}

struct AIAvatarBadge: View {
    var size: CGFloat = 44

    var body: some View {
        ZStack {
            Circle()
                .fill(TKTheme.accentYellow)
            Circle()
                .stroke(TKTheme.ink.opacity(0.08), lineWidth: 1)
            VStack(spacing: 2) {
                HStack(spacing: size * 0.12) {
                    Circle().fill(TKTheme.ink).frame(width: size * 0.13, height: size * 0.13)
                    Circle().fill(TKTheme.ink).frame(width: size * 0.13, height: size * 0.13)
                }
                Capsule()
                    .fill(TKTheme.ink)
                    .frame(width: size * 0.24, height: size * 0.08)
            }
            .padding(size * 0.2)
            .background(
                RoundedRectangle(cornerRadius: size * 0.22, style: .continuous)
                    .fill(Color.white.opacity(0.92))
            )
        }
        .frame(width: size, height: size)
    }
}

struct TKCardModifier: ViewModifier {
    var cornerRadius: CGFloat = 24
    var padding: CGFloat = 16

    func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(TKTheme.surface)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(TKTheme.border, lineWidth: 1)
            )
            .shadow(color: Color(hex: 0x1C1A17).opacity(0.03), radius: 10, y: 3)
    }
}

extension View {
    func tkCard(cornerRadius: CGFloat = 24, padding: CGFloat = 16) -> some View {
        modifier(TKCardModifier(cornerRadius: cornerRadius, padding: padding))
    }
}
