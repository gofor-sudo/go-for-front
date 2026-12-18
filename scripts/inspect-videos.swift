import Foundation
import AVFoundation
import AppKit
import CoreMedia
import CryptoKit

let args = CommandLine.arguments
guard args.count >= 3 else { fputs("Usage: swift inspect-videos.swift <source-dir> <output-dir>\n", stderr); exit(2) }
let source = URL(fileURLWithPath: args[1], isDirectory: true)
let output = URL(fileURLWithPath: args[2], isDirectory: true)
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
let names = try FileManager.default.contentsOfDirectory(atPath: source.path).sorted()
let candidates = names.filter { ["mov","mp4","m4v","avi"].contains(URL(fileURLWithPath:$0).pathExtension.lowercased()) }
func fourcc(_ code: FourCharCode) -> String { String(bytes:[UInt8((code>>24)&255),UInt8((code>>16)&255),UInt8((code>>8)&255),UInt8(code&255)],encoding:.ascii) ?? "unknown" }
var rows:[[String:Any]]=[]
var digestFiles:[String:String]=[:]
for name in candidates {
 let url=source.appendingPathComponent(name),asset=AVURLAsset(url:url),values=try? url.resourceValues(forKeys:[.fileSizeKey]),tracks=asset.tracks(withMediaType:.video)
 let handle=try FileHandle(forReadingFrom:url);var hasher=SHA256();while let chunk=try handle.read(upToCount:4*1024*1024),!chunk.isEmpty{hasher.update(data:chunk)};try handle.close();let digest=hasher.finalize().map{String(format:"%02x",$0)}.joined();let duplicateOf=digestFiles[digest];digestFiles[digest]=name
 let track=tracks.first
 var width=0,height=0,codec="unknown",ratio="unknown"
 if let t=track { let rect=CGRect(origin:.zero,size:t.naturalSize).applying(t.preferredTransform).integral;width=Int(abs(rect.width));height=Int(abs(rect.height));if height>0{ratio=String(format:"%.3f",Double(width)/Double(height))};if let fd=t.formatDescriptions.first{codec=fourcc(CMFormatDescriptionGetMediaSubType(fd as! CMFormatDescription))} }
 let hasAudio = !asset.tracks(withMediaType:.audio).isEmpty
 let duration=CMTimeGetSeconds(asset.duration)
 var poster="",posterError:String?=nil
 if let t=track { do {let gen=AVAssetImageGenerator(asset:asset);gen.appliesPreferredTrackTransform=true;let cg=try gen.copyCGImage(at:CMTime(seconds:min(max(duration*0.12,0.1),2),preferredTimescale:600),actualTime:nil);let rep=NSBitmapImageRep(cgImage:cg);if let data=rep.representation(using:.jpeg,properties:[.compressionFactor:0.82]){let base=URL(fileURLWithPath:name).deletingPathExtension().lastPathComponent.lowercased().replacingOccurrences(of:"[^a-z0-9]+",with:"-",options:.regularExpression).trimmingCharacters(in:CharacterSet(charactersIn:"-"));let dest=output.appendingPathComponent("\(base)-poster.jpg");try data.write(to:dest);poster=dest.path}}catch{posterError=error.localizedDescription} }
 rows.append(["id":URL(fileURLWithPath:name).deletingPathExtension().lastPathComponent.lowercased().replacingOccurrences(of:"[^a-z0-9]+",with:"-",options:.regularExpression).trimmingCharacters(in:CharacterSet(charactersIn:"-")),"filename":name,"source":name,"durationSeconds":duration.isFinite ? duration : 0,"width":width,"height":height,"aspectRatio":ratio,"videoCodec":codec,"hasAudio":hasAudio,"fileBytes":values?.fileSize ?? 0,"sha256":digest,"duplicateOf":duplicateOf as Any? ?? NSNull(),"posterPath":poster,"publishStatus":"draft","kind":"video","error":posterError as Any? ?? NSNull()])
}
let report:[String:Any]=["sourceDirectory":source.path,"videoCount":rows.count,"generatedAt":ISO8601DateFormatter().string(from:Date()),"items":rows]
let json=try JSONSerialization.data(withJSONObject:report,options:[.prettyPrinted,.sortedKeys]);try json.write(to:output.appendingPathComponent("video-inventory.json"));print(String(data:json,encoding:.utf8)!)
