import SwiftUI
import UIKit

enum TKTheme {
    static let canvas = Color(hex: 0xEFECE8)
    static let surface = Color.white
    static let surfaceSoft = Color(hex: 0xF4F3F0)
    static let surfaceSubtle = Color(hex: 0xFAF9F7)
    static let ink = Color(hex: 0x1C1C1C)
    static let secondaryInk = Color(hex: 0x6E6A63)
    static let mutedInk = Color(hex: 0x8E8B85)
    static let border = Color.black.opacity(0.06)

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

/// Loads bundled PWA PNG/JPG images directly from Bundle.main
struct BundleImageView: View {
    let filename: String
    var contentMode: ContentMode = .fill

    private var uiImage: UIImage? {
        let base = (filename as NSString).lastPathComponent
        let name = (base as NSString).deletingPathExtension
        let ext = (base as NSString).pathExtension
        if let url = Bundle.main.url(forResource: name, withExtension: ext.isEmpty ? "png" : ext),
           let img = UIImage(contentsOfFile: url.path) {
            return img
        }
        return nil
    }

    var body: some View {
        if let img = uiImage {
            Image(uiImage: img)
                .resizable()
                .aspectRatio(contentMode: contentMode)
        } else {
            Color(hex: 0xE8E4DE)
        }
    }
}

enum CompanyWorkspaceID: String, CaseIterable, Identifiable, Codable {
    case tkTurf = "tk_turf"
    case tkMachinery = "tk_machinery"
    case tkAcademy = "tk_academy"
    case tkRentals = "tk_rentals"

    var id: String { rawValue }

    var name: String {
        switch self {
        case .tkTurf: return "TK Turf Services"
        case .tkMachinery: return "TK Turf Machinery"
        case .tkAcademy: return "22 Yards Consulting"
        case .tkRentals: return "Kelly Rentals"
        }
    }

    var shortName: String {
        switch self {
        case .tkTurf: return "TK"
        case .tkMachinery: return "TM"
        case .tkAcademy: return "22Y"
        case .tkRentals: return "KR"
        }
    }

    var tagline: String {
        switch self {
        case .tkTurf: return "Turf Agronomy & Pitch Advisory"
        case .tkMachinery: return "Commercial Mowers & Fleet Supply"
        case .tkAcademy: return "Drop-In & Tournament Wickets"
        case .tkRentals: return "Property & Tenants · SA"
        }
    }

    var badgeColor: Color {
        switch self {
        case .tkTurf: return Color(hex: 0x1E1D1B)
        case .tkMachinery: return Color(hex: 0x1F5E3B)
        case .tkAcademy: return Color(hex: 0x1F4A78)
        case .tkRentals: return Color(hex: 0x6B3520)
        }
    }

    var accentColor: Color {
        switch self {
        case .tkTurf: return Color(hex: 0xF2C94C)
        case .tkMachinery: return Color(hex: 0xA3E6B8)
        case .tkAcademy: return Color(hex: 0xF8DC6C)
        case .tkRentals: return Color(hex: 0xF5D28A)
        }
    }

    var analyticsScale: Double {
        switch self {
        case .tkTurf: return 1.0
        case .tkMachinery: return 0.78
        case .tkAcademy: return 0.62
        case .tkRentals: return 0.0
        }
    }
    var logoFilename: String {
        switch self {
        case .tkTurf: return "logo-tk-turf.png"
        case .tkMachinery: return "logo-tk-machinery.png"
        case .tkAcademy: return "logo-22-yards.png"
        case .tkRentals: return "logo-tk-rentals.png"
        }
    }
}

struct CompanyLogoBadge: View {
    let company: CompanyWorkspaceID
    var size: CGFloat = 40

    var body: some View {
        BundleImageView(filename: company.logoFilename, contentMode: .fill)
            .frame(width: size, height: size)
            .clipShape(RoundedRectangle(cornerRadius: size * 0.26, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
                    .stroke(Color.white.opacity(0.32), lineWidth: 1)
            )
            .shadow(color: Color.black.opacity(0.12), radius: 8, y: 3)
    }
}

/// Real PWA Cricket AI Mascot Avatar (loaded from bundled trent-ai-avatar.png)
struct AIAvatarBadge: View {
    var size: CGFloat = 44
    var lookingDown: Bool = false

    var body: some View {
        BundleImageView(
            filename: lookingDown ? "trent-ai-avatar-down.png" : "trent-ai-avatar.png",
            contentMode: .fit
        )
        .frame(width: size, height: size)
    }
}

// MARK: - Apple Liquid Glass Modifiers (Native iOS 26 .glassEffect + Specular Glass Fallback for iOS 17/18)

struct TKLiquidGlassRectModifier: ViewModifier {
    var cornerRadius: CGFloat = 24
    var tint: Color = .white
    var opacity: Double = 0.62

    func body(content: Content) -> some View {
        #if compiler(>=6.2)
        if #available(iOS 26.0, *) {
            content
                .glassEffect(.regular.tint(tint.opacity(0.18)).interactive(), in: .rect(cornerRadius: cornerRadius))
        } else {
            fallbackGlass(content)
        }
        #else
        fallbackGlass(content)
        #endif
    }

    @ViewBuilder
    private func fallbackGlass(_ content: Content) -> some View {
        content
            .background(
                ZStack {
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(.ultraThinMaterial)
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(
                            LinearGradient(
                                colors: [
                                    tint.opacity(opacity + 0.14),
                                    tint.opacity(opacity * 0.72),
                                ],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                }
            )
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0.85),
                                Color.white.opacity(0.22),
                                Color.black.opacity(0.06),
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1.1
                    )
            )
            .shadow(color: Color(hex: 0x1C1A17).opacity(0.08), radius: 16, y: 6)
    }
}

struct TKLiquidGlassCapsuleModifier: ViewModifier {
    var tint: Color = .white
    var dark: Bool = false

    func body(content: Content) -> some View {
        #if compiler(>=6.2)
        if #available(iOS 26.0, *) {
            content
                .glassEffect(.regular.tint(dark ? Color.black.opacity(0.75) : tint.opacity(0.25)).interactive(), in: .capsule)
        } else {
            fallbackGlass(content)
        }
        #else
        fallbackGlass(content)
        #endif
    }

    @ViewBuilder
    private func fallbackGlass(_ content: Content) -> some View {
        content
            .background(
                ZStack {
                    Capsule().fill(dark ? AnyShapeStyle(.regularMaterial) : AnyShapeStyle(.ultraThinMaterial))
                    Capsule().fill(
                        LinearGradient(
                            colors: dark
                                ? [Color(hex: 0x2B2A28).opacity(0.92), Color(hex: 0x141413).opacity(0.96)]
                                : [tint.opacity(0.76), tint.opacity(0.46)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                }
            )
            .clipShape(Capsule())
            .overlay(
                Capsule()
                    .stroke(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(dark ? 0.34 : 0.9),
                                Color.white.opacity(0.16),
                                Color.black.opacity(0.08),
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1.1
                    )
            )
            .shadow(color: Color(hex: 0x1C1A17).opacity(dark ? 0.24 : 0.11), radius: 18, y: 8)
    }
}

struct TKCardModifier: ViewModifier {
    var cornerRadius: CGFloat = 24
    var padding: CGFloat = 16

    func body(content: Content) -> some View {
        content
            .padding(padding)
            .modifier(TKLiquidGlassRectModifier(cornerRadius: cornerRadius, tint: .white, opacity: 0.68))
    }
}

extension View {
    func tkCard(cornerRadius: CGFloat = 24, padding: CGFloat = 16) -> some View {
        modifier(TKCardModifier(cornerRadius: cornerRadius, padding: padding))
    }

    func tkLiquidGlass(cornerRadius: CGFloat = 24, tint: Color = .white, opacity: Double = 0.62) -> some View {
        modifier(TKLiquidGlassRectModifier(cornerRadius: cornerRadius, tint: tint, opacity: opacity))
    }

    func tkLiquidGlassCapsule(tint: Color = .white, dark: Bool = false) -> some View {
        modifier(TKLiquidGlassCapsuleModifier(tint: tint, dark: dark))
    }
}
