import SwiftUI

/// Official Solar Icons (https://solar-icons.dev/docs/v2 — synced 100% with PWA solar-icon-set)
enum WonderIconName: String, CaseIterable {
    case grid
    case mail
    case clockBadge
    case folder
    case folderPlus
    case settings
    case bell
    case plus
    case close
    case check
    case circleCheckFilled
    case circle
    case chevronDown
    case chevronRight
    case chevronUp
    case chevronLeft
    case send
    case refresh
    case keyboard
    case copy
    case star
    case more
    case pencil
    case trash
    case list
    case chat
    case images

    var pathSpecs: [(d: String, isStroke: Bool)] {
        switch self {
        case .grid: return [("M2.52 7.823C2 8.77 2 9.915 2 12.203v1.522c0 3.9 0 5.851 1.172 7.063C4.343 22 6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.212C22 19.576 22 17.626 22 13.725v-1.521c0-2.289 0-3.433-.52-4.381-.518-.949-1.467-1.537-3.364-2.715l-2-1.241C14.111 2.622 13.108 2 12 2c-1.108 0-2.11.622-4.116 1.867l-2 1.241C3.987 6.286 3.038 6.874 2.519 7.823ZM11.25 18a.75.75 0 0 0 1.5 0v-3a.75.75 0 0 0-1.5 0v3Z", false)]
        case .mail: return [("M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM3.464 20.535C4.93 22 7.286 22 12 22c4.714 0 7.071 0 8.535-1.465 1.271-1.27 1.44-3.213 1.462-6.785H18.84c-.974 0-1.229.016-1.442.114-.214.099-.392.282-1.026 1.02l-.693.81c-.502.586-.9 1.051-1.45 1.304-.55.253-1.162.253-1.934.252h-.59c-.772 0-1.384.002-1.934-.252-.55-.253-.948-.718-1.45-1.305l-.693-.808c-.634-.74-.812-.922-1.026-1.02-.213-.099-.468-.115-1.442-.115H2.003c.023 3.572.19 5.515 1.461 6.785Z", false), ("M12 2C7.286 2 4.929 2 3.464 3.464 2 4.93 2 7.286 2 12v.25h3.295c.772 0 1.384-.002 1.934.252.55.253.948.718 1.45 1.305l.693.808c.634.74.812.922 1.026 1.02.213.099.468.115 1.442.115h.32c.974 0 1.229-.016 1.442-.114.214-.099.392-.282 1.026-1.02l.693-.81c.502-.586.9-1.051 1.45-1.304.55-.254 1.162-.253 1.934-.252H22V12c0-1.122 0-2.11-.02-2.985a5 5 0 0 1-6.995-6.995C14.11 2 13.122 2 12 2Z", false)]
        case .clockBadge: return [("M7.75 2.5a.75.75 0 0 0-1.5 0v1.58c-1.44.115-2.384.397-3.078 1.092-.695.694-.977 1.639-1.093 3.078h19.842c-.116-1.44-.398-2.384-1.093-3.078-.694-.695-1.639-.977-3.078-1.093V2.5a.75.75 0 0 0-1.5 0v1.513C15.585 4 14.839 4 14 4h-4c-.839 0-1.585 0-2.25.013V2.5Z", false), ("M22 12v2c0 3.771 0 5.657-1.172 6.828C19.657 22 17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.172C2 19.657 2 17.771 2 14v-2c0-.839 0-1.585.013-2.25h19.974C22 10.415 22 11.161 22 12Zm-5.5 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z", false)]
        case .folder: return [("M9.878 4.25a2.251 2.251 0 0 1 4.244 0 .75.75 0 1 0 1.414-.5 3.751 3.751 0 0 0-7.073 0 .75.75 0 0 0 1.415.5ZM2.748 8.09a.751.751 0 0 0-.168-.081c.153-.318.347-.594.592-.838C4.343 6 6.229 6 10 6h4c3.771 0 5.657 0 6.828 1.172.245.244.439.52.592.838a.753.753 0 0 0-.167.081c-2.1 1.365-3.42 2.22-4.516 2.767A.75.75 0 0 0 15.25 11v.458c-2.12.64-4.38.64-6.5 0V11a.75.75 0 0 0-1.487-.142C6.167 10.31 4.847 9.456 2.747 8.09ZM2 14c0-1.95 0-3.396.162-4.5 2.277 1.48 3.736 2.423 5.088 3.005V13a.75.75 0 0 0 1.5.016c2.13.562 4.37.562 6.5 0a.75.75 0 0 0 1.5-.016v-.495c1.352-.582 2.811-1.525 5.088-3.005C22 10.604 22 12.05 22 14c0 3.771 0 5.657-1.172 6.828C19.657 22 17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.172C2 19.657 2 17.771 2 14Z", false)]
        case .folderPlus: return [("M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Zm.75-13a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V9Z", false)]
        case .settings: return [("M12.428 2c-1.114 0-2.129.6-4.157 1.802l-.686.406C5.555 5.41 4.542 6.011 3.985 7c-.557.99-.557 2.19-.557 4.594v.812c0 2.403 0 3.605.557 4.594.557.99 1.57 1.59 3.6 2.791l.686.407C10.299 21.399 11.314 22 12.428 22c1.114 0 2.128-.6 4.157-1.802l.686-.407c2.028-1.2 3.043-1.802 3.6-2.791.557-.99.557-2.19.557-4.594v-.812c0-2.403 0-3.605-.557-4.594-.557-.99-1.572-1.59-3.6-2.792l-.686-.406C14.555 2.601 13.542 2 12.428 2Zm-3.75 10a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0Z", false)]
        case .bell: return [("M8.352 20.242A4.63 4.63 0 0 0 12 22a4.63 4.63 0 0 0 3.648-1.758 27.158 27.158 0 0 1-7.296 0Z", false), ("M18.75 9.704V9c0-3.866-3.023-7-6.75-7S5.25 5.134 5.25 9v.704c0 .845-.24 1.671-.692 2.374L3.45 13.801c-1.011 1.574-.239 3.713 1.52 4.21a25.794 25.794 0 0 0 14.06 0c1.759-.497 2.531-2.636 1.52-4.21l-1.108-1.723a4.394 4.394 0 0 1-.693-2.374ZM12 5.25a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0V6a.75.75 0 0 1 .75-.75Z", false)]
        case .plus: return [("M12 5V19M5 12H19", true)]
        case .close: return [("M6 6L18 18M18 6L6 18", true)]
        case .check: return [("m4 12.9 3.143 3.6L15 7.5M20 7.563l-8.572 9L11 16", true)]
        case .circleCheckFilled: return [("M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Zm-5.97-3.03a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 0 1-1.06 0l-2-2a.75.75 0 1 1 1.06-1.06l1.47 1.47 2.235-2.236L14.97 8.97a.75.75 0 0 1 1.06 0Z", false)]
        case .circle: return [("M 2 12 A 10 10 0 1 0 22 12 A 10 10 0 1 0 2 12 Z", true)]
        case .chevronDown: return [("m19 9-7 6-7-6", true)]
        case .chevronRight: return [("m9 5 6 7-6 7", true)]
        case .chevronUp: return [("m19 15-7-6-7 6", true)]
        case .chevronLeft: return [("m15 5-6 7 6 7", true)]
        case .send: return [("m18.636 15.67 1.716-5.15c1.5-4.498 2.25-6.747 1.062-7.934-1.187-1.187-3.436-.438-7.935 1.062L8.33 5.364C4.7 6.574 2.885 7.18 2.37 8.067a2.717 2.717 0 0 0 0 2.73c.515.888 2.33 1.493 5.96 2.704.45.15.957.042 1.294-.291l5.506-5.455a.79.79 0 1 1 1.11 1.122l-5.416 5.366a1.397 1.397 0 0 0-.324 1.427c1.21 3.63 1.816 5.446 2.703 5.962.844.49 1.887.49 2.731 0 .887-.516 1.492-2.331 2.703-5.962Z", false)]
        case .refresh: return [("M18.258 3.508a.75.75 0 0 1 .463.693v4.243a.75.75 0 0 1-.75.75h-4.243a.75.75 0 0 1-.53-1.28L14.8 6.31a7.25 7.25 0 1 0 4.393 5.783.75.75 0 0 1 1.488-.187A8.75 8.75 0 1 1 15.93 5.18l1.51-1.51a.75.75 0 0 1 .817-.162Z", false)]
        case .keyboard: return [("M8 5h8c2.828 0 4.243 0 5.121.879C22 6.757 22 8.172 22 11v2c0 2.828 0 4.243-.879 5.121C20.243 19 18.828 19 16 19H8c-2.828 0-4.243 0-5.121-.879C2 17.243 2 15.828 2 13v-2c0-2.828 0-4.243.879-5.121C3.757 5 5.172 5 8 5Zm-2 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm3 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm3-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm3-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm0 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-.25 3a.75.75 0 0 1-.75.75H7a.75.75 0 0 1 0-1.5h10a.75.75 0 0 1 .75.75Z", false)]
        case .copy: return [("M6 11c0-2.828 0-4.243.879-5.121C7.757 5 9.172 5 12 5h3c2.828 0 4.243 0 5.121.879C21 6.757 21 8.172 21 11v5c0 2.828 0 4.243-.879 5.121C19.243 22 17.828 22 15 22h-3c-2.828 0-4.243 0-5.121-.879C6 20.243 6 18.828 6 16v-5Z", true), ("M6 19a3 3 0 0 1-3-3v-6c0-3.771 0-5.657 1.172-6.828C5.343 2 7.229 2 11 2h4a3 3 0 0 1 3 3", true)]
        case .star: return [("M10.08 7.897C11.157 5.966 11.695 5 12.5 5c.805 0 1.343.966 2.42 2.897l.278.5c.306.549.46.823.698 1.004.238.181.535.248 1.13.383l.54.122c2.091.473 3.137.71 3.385 1.51.249.8-.464 1.633-1.89 3.3l-.368.43c-.405.474-.607.711-.699 1.004-.09.293-.06.609.001 1.24l.056.576c.216 2.224.323 3.336-.328 3.83-.651.495-1.63.044-3.587-.857l-.507-.234c-.556-.256-.834-.384-1.129-.384-.295 0-.573.128-1.13.384l-.506.234c-1.957.9-2.936 1.352-3.587.857-.651-.494-.543-1.606-.328-3.83l.056-.575c.061-.632.092-.948 0-1.24-.09-.294-.293-.53-.698-1.004l-.369-.432c-1.425-1.666-2.138-2.5-1.89-3.3.25-.8 1.295-1.036 3.386-1.509l.54-.122c.595-.135.892-.202 1.13-.383.239-.18.392-.455.698-1.004l.278-.5ZM4.868 2.5c.03-.105.217-.106.248 0 .14.482.4 1.194.793 1.585.393.39 1.108.646 1.59.783.107.03.107.217.002.248-.482.14-1.195.4-1.586.793-.39.393-.645 1.108-.782 1.59-.03.107-.218.107-.249.002-.14-.482-.4-1.195-.793-1.586-.393-.39-1.107-.645-1.59-.782-.106-.03-.107-.218-.001-.249.482-.14 1.194-.4 1.585-.793.39-.393.646-1.107.783-1.59Z", false), ("M19 3.25a.75.75 0 0 1 .75.75v.25H20a.75.75 0 0 1 0 1.5h-.25V6a.75.75 0 0 1-1.5 0v-.25H18a.75.75 0 0 1 0-1.5h.25V4a.75.75 0 0 1 .75-.75Z", false)]
        case .more: return [("M7 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM21 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z", false)]
        case .pencil: return [("M3.25 22a.75.75 0 0 1 .75-.75h16a.75.75 0 0 1 0 1.5H4a.75.75 0 0 1-.75-.75Z", false), ("m11.52 14.929 5.917-5.917a8.232 8.232 0 0 1-2.661-1.787 8.232 8.232 0 0 1-1.788-2.662L7.07 10.48c-.462.462-.693.692-.891.947a5.24 5.24 0 0 0-.599.969c-.139.291-.242.601-.449 1.22l-1.088 3.267a.848.848 0 0 0 1.073 1.073l3.266-1.088c.62-.207.93-.31 1.221-.45.344-.163.669-.364.969-.598.255-.199.485-.43.947-.891ZM19.079 7.37a3.146 3.146 0 0 0-4.45-4.449l-.71.71.031.09c.26.749.751 1.732 1.674 2.655A7.003 7.003 0 0 0 18.37 8.08l.71-.71Z", false)]
        case .trash: return [("M3 6.524c0-.395.327-.714.73-.714h4.788c.006-.842.098-1.995.932-2.793A3.68 3.68 0 0 1 12 2a3.68 3.68 0 0 1 2.55 1.017c.834.798.926 1.951.932 2.793h4.788c.403 0 .73.32.73.714a.722.722 0 0 1-.73.714H3.73A.722.722 0 0 1 3 6.524Z", false), ("M11.596 22h.808c2.783 0 4.174 0 5.08-.886.904-.886.996-2.34 1.181-5.246l.267-4.187c.1-1.577.15-2.366-.303-2.866-.454-.5-1.22-.5-2.753-.5H8.124c-1.533 0-2.3 0-2.753.5-.454.5-.404 1.289-.303 2.866l.267 4.188c.185 2.906.277 4.36 1.182 5.245.905.886 2.296.886 5.079.886Zm-1.35-9.812c-.04-.433-.408-.75-.82-.707-.413.044-.713.43-.672.865l.5 5.263c.04.434.408.75.82.707.413-.044.713-.43.672-.864l-.5-5.264Zm4.329-.707c.412.044.713.43.671.865l-.5 5.263c-.04.434-.409.75-.82.707-.413-.044-.713-.43-.672-.864l.5-5.264c.04-.433.409-.75.82-.707Z", false)]
        case .list: return [("M3.464 3.464C2 4.93 2 7.286 2 12c0 4.714 0 7.071 1.464 8.535C4.93 22 7.286 22 12 22c4.714 0 7.071 0 8.535-1.465C22 19.072 22 16.714 22 12s0-7.071-1.465-8.536C19.072 2 16.714 2 12 2S4.929 2 3.464 3.464Zm7.08 4.053a.75.75 0 1 0-1.087-1.034l-2.314 2.43-.6-.63a.75.75 0 1 0-1.086 1.034l1.143 1.2a.75.75 0 0 0 1.086 0l2.857-3ZM13 8.25a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5Zm-2.457 6.267a.75.75 0 1 0-1.086-1.034l-2.314 2.43-.6-.63a.75.75 0 1 0-1.086 1.034l1.143 1.2a.75.75 0 0 0 1.086 0l2.857-3ZM13 15.25a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5Z", false)]
        case .chat: return [("M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12c0 1.6.376 3.112 1.043 4.453.178.356.237.763.134 1.148l-.595 2.226a1.3 1.3 0 0 0 1.591 1.591l2.226-.595a1.634 1.634 0 0 1 1.149.133A9.958 9.958 0 0 0 12 22Z", false), ("M15 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0ZM11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0ZM7 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z", false)]
        case .images: return [("M12 10.25a.75.75 0 0 1 .75.75v1.25H14a.75.75 0 0 1 0 1.5h-1.25V15a.75.75 0 0 1-1.5 0v-1.25H10a.75.75 0 0 1 0-1.5h1.25V11a.75.75 0 0 1 .75-.75Z", false), ("M9.778 21h4.444c3.121 0 4.682 0 5.803-.735a4.408 4.408 0 0 0 1.226-1.204c.749-1.1.749-2.633.749-5.697 0-3.065 0-4.597-.749-5.697a4.407 4.407 0 0 0-1.226-1.204c-.72-.473-1.622-.642-3.003-.702-.659 0-1.226-.49-1.355-1.125A2.064 2.064 0 0 0 13.634 3h-3.268c-.988 0-1.839.685-2.033 1.636-.129.635-.696 1.125-1.355 1.125-1.38.06-2.282.23-3.003.702A4.405 4.405 0 0 0 2.75 7.667C2 8.767 2 10.299 2 13.364c0 3.064 0 4.596.749 5.697.324.476.74.885 1.226 1.204C5.096 21 6.657 21 9.778 21ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm2-3.75a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5h-1Z", false)]
        }
    }
}

struct WonderIcon: View {
    let name: WonderIconName
    var size: CGFloat = 20
    var color: Color = TKTheme.ink

    var body: some View {
        ZStack {
            ForEach(Array(name.pathSpecs.enumerated()), id: \.offset) { _, spec in
                if spec.isStroke {
                    SVGPathShape(d: spec.d)
                        .stroke(color, style: StrokeStyle(lineWidth: max(1.5, size * 0.075), lineCap: .round, lineJoin: .round))
                } else {
                    SVGPathShape(d: spec.d)
                        .fill(color, style: FillStyle(eoFill: true))
                }
            }
        }
        .frame(width: size, height: size)
    }
}

struct SVGPathShape: Shape {
    let d: String

    func path(in rect: CGRect) -> Path {
        let raw = SVGPathParser.parse(d)
        let sx = rect.width / 24.0
        let sy = rect.height / 24.0
        let t = CGAffineTransform(scaleX: sx, y: sy)
        return raw.applying(t)
    }
}

enum SVGPathParser {
    private enum Token {
        case cmd(Character)
        case num(CGFloat)
    }

    static func parse(_ d: String) -> Path {
        let tokens = tokenize(d)
        var path = Path()
        var i = 0
        var cmd: Character = " "
        var cur = CGPoint.zero
        var start = CGPoint.zero
        var lastCtrl: CGPoint? = nil

        func nextNum() -> CGFloat {
            guard i < tokens.count, case .num(let v) = tokens[i] else { return 0 }
            i += 1
            return v
        }

        func hasNum() -> Bool {
            guard i < tokens.count, case .num = tokens[i] else { return false }
            return true
        }

        while i < tokens.count {
            if case .cmd(let c) = tokens[i] {
                cmd = c
                i += 1
            }

            switch cmd {
            case "M", "m":
                let isRel = cmd == "m"
                var first = true
                while hasNum() {
                    let x = nextNum() + (isRel ? cur.x : 0)
                    let y = nextNum() + (isRel ? cur.y : 0)
                    let pt = CGPoint(x: x, y: y)
                    if first {
                        path.move(to: pt)
                        start = pt
                        first = false
                    } else {
                        path.addLine(to: pt)
                    }
                    cur = pt
                    lastCtrl = nil
                }
            case "L", "l":
                let isRel = cmd == "l"
                while hasNum() {
                    let pt = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    path.addLine(to: pt)
                    cur = pt
                    lastCtrl = nil
                }
            case "H", "h":
                let isRel = cmd == "h"
                while hasNum() {
                    let x = nextNum() + (isRel ? cur.x : 0)
                    cur = CGPoint(x: x, y: cur.y)
                    path.addLine(to: cur)
                    lastCtrl = nil
                }
            case "V", "v":
                let isRel = cmd == "v"
                while hasNum() {
                    let y = nextNum() + (isRel ? cur.y : 0)
                    cur = CGPoint(x: cur.x, y: y)
                    path.addLine(to: cur)
                    lastCtrl = nil
                }
            case "C", "c":
                let isRel = cmd == "c"
                while hasNum() {
                    let c1 = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    let c2 = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    let end = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    path.addCurve(to: end, control1: c1, control2: c2)
                    cur = end
                    lastCtrl = c2
                }
            case "S", "s":
                let isRel = cmd == "s"
                while hasNum() {
                    let c1: CGPoint
                    if let lc = lastCtrl {
                        c1 = CGPoint(x: 2 * cur.x - lc.x, y: 2 * cur.y - lc.y)
                    } else {
                        c1 = cur
                    }
                    let c2 = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    let end = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    path.addCurve(to: end, control1: c1, control2: c2)
                    cur = end
                    lastCtrl = c2
                }
            case "Q", "q":
                let isRel = cmd == "q"
                while hasNum() {
                    let ctrl = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    let end = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    path.addQuadCurve(to: end, control: ctrl)
                    cur = end
                    lastCtrl = ctrl
                }
            case "A", "a":
                let isRel = cmd == "a"
                while hasNum() {
                    let rx = abs(nextNum())
                    let ry = abs(nextNum())
                    let xRot = nextNum() * .pi / 180.0
                    let largeArc = nextNum() != 0
                    let sweep = nextNum() != 0
                    let end = CGPoint(x: nextNum() + (isRel ? cur.x : 0), y: nextNum() + (isRel ? cur.y : 0))
                    addArc(to: &path, from: cur, to: end, rx: rx, ry: ry, phi: xRot, largeArc: largeArc, sweep: sweep)
                    cur = end
                    lastCtrl = nil
                }
            case "Z", "z":
                path.closeSubpath()
                cur = start
                lastCtrl = nil
            default:
                i += 1
            }
        }
        return path
    }

    private static func tokenize(_ d: String) -> [Token] {
        var tokens: [Token] = []
        let chars = Array(d)
        var i = 0
        let cmds = Set("MmLlHhVvCcSsQqTtAaZz")
        while i < chars.count {
            let ch = chars[i]
            if cmds.contains(ch) {
                tokens.append(.cmd(ch))
                i += 1
            } else if ch == "-" || ch == "+" || ch == "." || ch.isNumber {
                var s = String(ch)
                i += 1
                var hasDot = (ch == ".")
                var hasExp = false
                while i < chars.count {
                    let c = chars[i]
                    if c.isNumber {
                        s.append(c); i += 1
                    } else if c == "." && !hasDot && !hasExp {
                        hasDot = true; s.append(c); i += 1
                    } else if (c == "e" || c == "E") && !hasExp {
                        hasExp = true; s.append(c); i += 1
                        if i < chars.count && (chars[i] == "+" || chars[i] == "-") {
                            s.append(chars[i]); i += 1
                        }
                    } else {
                        break
                    }
                }
                if let val = Double(s) {
                    tokens.append(.num(CGFloat(val)))
                }
            } else {
                i += 1
            }
        }
        return tokens
    }

    private static func addArc(
        to path: inout Path,
        from p1: CGPoint,
        to p2: CGPoint,
        rx rxIn: CGFloat,
        ry ryIn: CGFloat,
        phi: CGFloat,
        largeArc: Bool,
        sweep: Bool
    ) {
        guard rxIn > 0, ryIn > 0, p1 != p2 else {
            path.addLine(to: p2)
            return
        }
        let dx2 = (p1.x - p2.x) / 2.0
        let dy2 = (p1.y - p2.y) / 2.0
        let cosP = cos(phi)
        let sinP = sin(phi)
        let x1p = cosP * dx2 + sinP * dy2
        let y1p = -sinP * dx2 + cosP * dy2

        var rx = rxIn
        var ry = ryIn
        let lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
        if lambda > 1.0 {
            let s = sqrt(lambda)
            rx *= s
            ry *= s
        }

        let rx2 = rx * rx
        let ry2 = ry * ry
        let x1p2 = x1p * x1p
        let y1p2 = y1p * y1p

        let num = max(0, rx2 * ry2 - rx2 * y1p2 - ry2 * x1p2)
        let den = rx2 * y1p2 + ry2 * x1p2
        let factor = (largeArc == sweep ? -1.0 : 1.0) * sqrt(den > 0 ? num / den : 0)
        let cxp = factor * (rx * y1p / ry)
        let cyp = factor * (-ry * x1p / rx)

        let cx = cosP * cxp - sinP * cyp + (p1.x + p2.x) / 2.0
        let cy = sinP * cxp + cosP * cyp + (p1.y + p2.y) / 2.0

        func angle(_ u: CGPoint, _ v: CGPoint) -> CGFloat {
            let dot = u.x * v.x + u.y * v.y
            let len = sqrt((u.x * u.x + u.y * u.y) * (v.x * v.x + v.y * v.y))
            let ratio = max(-1.0, min(1.0, len > 0 ? dot / len : 1.0))
            let sign: CGFloat = (u.x * v.y - u.y * v.x) < 0 ? -1.0 : 1.0
            return sign * acos(ratio)
        }

        let v1 = CGPoint(x: (x1p - cxp) / rx, y: (y1p - cyp) / ry)
        let v2 = CGPoint(x: (-x1p - cxp) / rx, y: (-y1p - cyp) / ry)
        let theta1 = angle(CGPoint(x: 1, y: 0), v1)
        var dTheta = angle(v1, v2)
        if !sweep && dTheta > 0 { dTheta -= 2 * .pi }
        if sweep && dTheta < 0 { dTheta += 2 * .pi }

        let segs = max(1, Int(ceil(abs(dTheta) / (.pi / 4.0))))
        let step = dTheta / CGFloat(segs)
        for s in 0..<segs {
            let a1 = theta1 + CGFloat(s) * step
            let a2 = a1 + step
            let alpha = 4.0 / 3.0 * tan((a2 - a1) / 4.0)
            let pA = CGPoint(x: cos(a1), y: sin(a1))
            let pB = CGPoint(x: cos(a2), y: sin(a2))
            let c1 = CGPoint(x: pA.x - alpha * pA.y, y: pA.y + alpha * pA.x)
            let c2 = CGPoint(x: pB.x + alpha * pB.y, y: pB.y - alpha * pB.x)

            func map(_ p: CGPoint) -> CGPoint {
                let x = p.x * rx
                let y = p.y * ry
                return CGPoint(x: cosP * x - sinP * y + cx, y: sinP * x + cosP * y + cy)
            }
            path.addCurve(to: map(pB), control1: map(c1), control2: map(c2))
        }
    }
}
