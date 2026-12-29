/*
 * Makes the small 3:2 copy of a place photo for the site (macOS only):
 *
 *   swift scripts/place-photo.swift photos/서우봉.HEIC img/places/seoubong.jpg 0.33
 *
 * The last number is where the crop starts, 0 (top) to 1 (bottom) of the photo's height.
 * Only the picture is written, so the date, camera and GPS position of the original are left out.
 */
import Foundation
import ImageIO
import UniformTypeIdentifiers

let WIDTH = 900, HEIGHT = 600, QUALITY = 0.78, LONGEST_SIDE = 2400

func fail(_ message: String) -> Never {
    FileHandle.standardError.write("place-photo failed: \(message)\n".data(using: .utf8)!)
    exit(1)
}

let args = CommandLine.arguments
guard args.count == 4, let start = Double(args[3]), (0...1).contains(start) else { fail("give: original copy start(0-1)") }
let upright = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true,
               kCGImageSourceThumbnailMaxPixelSize: LONGEST_SIDE] as CFDictionary
guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
      let photo = CGImageSourceCreateThumbnailAtIndex(source, 0, upright) else { fail("cannot read \(args[1])") }

let cropHeight = min(photo.height, photo.width * HEIGHT / WIDTH)
let cropWidth = cropHeight * WIDTH / HEIGHT
let top = min(Int(Double(photo.height) * start), photo.height - cropHeight)
guard let crop = photo.cropping(to: CGRect(x: (photo.width - cropWidth) / 2, y: top, width: cropWidth, height: cropHeight)),
      let canvas = CGContext(data: nil, width: WIDTH, height: HEIGHT, bitsPerComponent: 8, bytesPerRow: 0,
                             space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
else { fail("cannot crop \(args[1])") }
canvas.interpolationQuality = .high
canvas.draw(crop, in: CGRect(x: 0, y: 0, width: WIDTH, height: HEIGHT))

let target = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: target.deletingLastPathComponent(), withIntermediateDirectories: true)
guard let small = canvas.makeImage(),
      let output = CGImageDestinationCreateWithURL(target as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { fail("cannot write \(args[2])") }
CGImageDestinationAddImage(output, small, [kCGImageDestinationLossyCompressionQuality: QUALITY] as CFDictionary)
guard CGImageDestinationFinalize(output) else { fail("cannot write \(args[2])") }
print("Wrote \(args[2])")
