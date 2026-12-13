import {
  FileText,
  Image,
  Type,
  Code2,
  Calculator,
  QrCode,
  Search,
  Video,
  Sparkles,
  Wrench,
  Globe,
  ShieldCheck,
  Database,
  Share2,
  Layers,
} from "lucide-react";

export function CategoryIcon({ category = "", size = 20, className = "" }) {
  const key = String(category).toLowerCase();

  if (key.includes("pdf")) return <FileText size={size} className={className} aria-hidden="true" />;
  if (key.includes("image") || key.includes("photo") || key.includes("design"))
    return <Image size={size} className={className} aria-hidden="true" />;
  if (key.includes("text") || key.includes("write") || key.includes("content"))
    return <Type size={size} className={className} aria-hidden="true" />;
  if (key.includes("dev") || key.includes("code") || key.includes("json") || key.includes("api"))
    return <Code2 size={size} className={className} aria-hidden="true" />;
  if (key.includes("calc") || key.includes("math") || key.includes("finance") || key.includes("gst"))
    return <Calculator size={size} className={className} aria-hidden="true" />;
  if (key.includes("qr") || key.includes("barcode"))
    return <QrCode size={size} className={className} aria-hidden="true" />;
  if (key.includes("seo") || key.includes("meta") || key.includes("rank"))
    return <Search size={size} className={className} aria-hidden="true" />;
  if (key.includes("video") || key.includes("audio") || key.includes("media"))
    return <Video size={size} className={className} aria-hidden="true" />;
  if (key.includes("ai") || key.includes("prompt") || key.includes("smart"))
    return <Sparkles size={size} className={className} aria-hidden="true" />;
  if (key.includes("security") || key.includes("password") || key.includes("hash"))
    return <ShieldCheck size={size} className={className} aria-hidden="true" />;
  if (key.includes("data") || key.includes("csv") || key.includes("sheet"))
    return <Database size={size} className={className} aria-hidden="true" />;
  if (key.includes("social") || key.includes("share"))
    return <Share2 size={size} className={className} aria-hidden="true" />;
  if (key.includes("web") || key.includes("host") || key.includes("global"))
    return <Globe size={size} className={className} aria-hidden="true" />;
  if (key.includes("all") || key.includes("bundle"))
    return <Layers size={size} className={className} aria-hidden="true" />;

  return <Wrench size={size} className={className} aria-hidden="true" />;
}