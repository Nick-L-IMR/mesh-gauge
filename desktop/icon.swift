// SPDX-License-Identifier: AGPL-3.0-only
import AppKit

let output = URL(fileURLWithPath: CommandLine.arguments[1])
let sizes = [16, 32, 128, 256, 512]

func image(size: Int) -> Data {
    let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
        bytesPerRow: 0, bitsPerPixel: 0
    )!
    NSGraphicsContext.saveGraphicsState()
    let graphics = NSGraphicsContext(bitmapImageRep: bitmap)!
    NSGraphicsContext.current = graphics
    graphics.cgContext.scaleBy(x: CGFloat(size) / 100, y: CGFloat(size) / 100)

    NSColor(srgbRed: 0.10, green: 0.17, blue: 0.22, alpha: 1).setFill()
    NSBezierPath(roundedRect: NSRect(x: 8, y: 8, width: 84, height: 84), xRadius: 19, yRadius: 19).fill()

    NSColor(srgbRed: 0.75, green: 0.95, blue: 0.89, alpha: 1).setStroke()
    let ruler = NSBezierPath(roundedRect: NSRect(x: 24, y: 40, width: 52, height: 20), xRadius: 4, yRadius: 4)
    ruler.move(to: NSPoint(x: 28, y: 70))
    ruler.line(to: NSPoint(x: 28, y: 60))
    ruler.move(to: NSPoint(x: 72, y: 70))
    ruler.line(to: NSPoint(x: 72, y: 60))
    for x in [35, 45, 55, 65] {
        ruler.move(to: NSPoint(x: x, y: 40))
        ruler.line(to: NSPoint(x: x, y: 50))
    }
    ruler.lineWidth = 3
    ruler.lineCapStyle = .round
    ruler.stroke()
    NSGraphicsContext.restoreGraphicsState()
    return bitmap.representation(using: .png, properties: [:])!
}

for width in sizes {
    try image(size: width).write(to: output.appendingPathComponent("icon_\(width)x\(width).png"))
    try image(size: width * 2).write(to: output.appendingPathComponent("icon_\(width)x\(width)@2x.png"))
}
