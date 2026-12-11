import { useEffect, useState } from "react";
import {
  Activity,
  AlignLeft,
  AppWindow,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Binary,
  BookOpen,
  Braces,
  Cake,
  CalendarClock,
  CalendarRange,
  CaseSensitive,
  Check,
  Clock,
  Code,
  Code2,
  Coins,
  Contact,
  Contrast,
  CopyCheck,
  Cpu,
  Crop,
  Database,
  DollarSign,
  Droplets,
  Eraser,
  FileCode2,
  FileEdit,
  FileImage,
  FileJson2,
  FilePlus,
  FilePlus2,
  FileSearch,
  FileText,
  Fingerprint,
  Frame,
  Fuel,
  GitCompare,
  Globe,
  GraduationCap,
  Hash,
  HeartPulse,
  Home,
  ImagePlus,
  KeyRound,
  Landmark,
  Layers,
  Link2,
  ListChecks,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  MessageSquarePlus,
  Monitor,
  Music,
  Palette,
  Percent,
  PiggyBank,
  Pilcrow,
  Pipette,
  Printer,
  QrCode,
  Radio,
  Ratio,
  Receipt,
  RefreshCw,
  Regex,
  Replace,
  RotateCw,
  Ruler,
  Scale,
  Scissors,
  Search,
  Server,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Sliders,
  Sparkles,
  Stamp,
  Tag,
  Timer,
  TrendingUp,
  UserCheck,
  Video,
  Volume2,
  Wand2,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import TextToolsWorkspace from "./tools/TextToolsWorkspace";
import DeveloperToolsWorkspace from "./tools/DeveloperToolsWorkspace";
import QrToolsWorkspace from "./tools/QrToolsWorkspace";
import ImageToolsWorkspace from "./tools/ImageToolsWorkspace";
import PdfToolsWorkspace from "./tools/PdfToolsWorkspace";
import CalculatorToolsWorkspace from "./tools/CalculatorToolsWorkspace";
import SeoMediaAiWorkspaces from "./tools/SeoMediaAiWorkspaces";
import AffiliateBanner from "./AffiliateBanner";

const TOOL_ICON_MAP = {
  FilePlus2,
  Maximize2,
  Pilcrow,
  Braces,
  QrCode,
  Wand2,
  Landmark,
  Search,
  Sliders,
  CaseSensitive,
  Cake,
  KeyRound,
  CopyCheck,
  Percent,
  Binary,
  Link2,
  Wifi,
  Fingerprint,
  ImagePlus,
  FileSearch,
  Replace,
  Ratio,
  BarChart3,
  ShieldCheck,
  Receipt,
  TrendingUp,
  MessageSquarePlus,
  FileJson2,
  GitCompare,
  Code,
  Clock,
  Palette,
  AlignLeft,
  CalendarRange,
  Activity,
  Share2,
  Scissors,
  FileImage,
  RotateCw,
  Crop,
  Pipette,
  FileCode2,
  Scale,
  Tag,
  Coins,
  Regex,
  FileText,
  CalendarClock,
  Shield,
  Code2,
  Cpu,
  Sparkles,
  Hash,
  FileEdit,
  UserCheck,
  Stamp,
  Contrast,
  Volume2,
  BookOpen,
  Eraser,
  Database,
  Lock,
  Monitor,
  Home,
  PiggyBank,
  DollarSign,
  GraduationCap,
  Contact,
  Mail,
  Globe,
  Youtube: Video,
  FilePlus,
  AppWindow,
  RefreshCw,
  Printer,
  ListChecks,
  Radio,
  Shuffle,
  Server,
  ShieldAlert,
  Fuel,
  Timer,
  Ruler,
  Layers,
  Music,
  Frame,
  Zap,
  Droplets,
  HeartPulse,
  MapPin,
};

export default function ToolDetailPage({
  tool,
  allTools = [],
  categories = [],
  lang = "en",
  text = {},
  isFavorite = false,
  onToggleFavorite,
  onTrackAffiliate,
  onBackHome,
  onSelectTool,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tool?.id]);

  if (!tool) return null;

  const activeLang = lang === "hi" ? "hi" : "en";
  const safeAllTools = Array.isArray(allTools) ? allTools : [];
  const safeCategories = Array.isArray(categories) ? categories : [];

  const categoryObj = safeCategories.find((c) => c.id === tool.category);
  const categoryName = categoryObj
    ? categoryObj.name?.[activeLang] || categoryObj.name?.en || tool.category
    : tool.category;

  const toolName = tool.name?.[activeLang] || tool.name?.en || tool.id;
  const toolDesc = tool.desc?.[activeLang] || tool.desc?.en || "";
  const toolBadge = tool.badge?.[activeLang] || tool.badge?.en || "";

  const relatedTools = safeAllTools
    .filter((t) => t.id !== tool.id && (t.category === tool.category || t.section === tool.section))
    .slice(0, 3);

  const ToolIcon = TOOL_ICON_MAP[tool.icon] || Wrench;

  const handleCopy = async (value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const renderWorkspace = () => {
    switch (tool.id) {
      case "word-counter":
      case "text-case-converter":
      case "duplicate-line-remover":
      case "text-find-replace":
      case "text-diff-checker":
      case "lorem-ipsum-generator":
      case "text-to-speech-reader":
      case "readability-checker":
      case "invisible-char-cleaner":
      case "word-frequency-counter":
      case "binary-morse-translator":
      case "random-list-picker":
      case "palindrome-anagram-checker":
      case "text-reverser-upside":
      case "prefix-suffix-lines":
        return (
          <TextToolsWorkspace
            key={tool.id}
            toolId={tool.id}
            lang={activeLang}
            text={text}
            copied={copied}
            onCopy={handleCopy}
          />
        );

      case "json-formatter":
      case "password-generator":
      case "base64-tool":
      case "uuid-hash-generator":
      case "jwt-decoder":
      case "url-encoder":
      case "csv-to-json":
      case "json-to-csv":
      case "html-entity-encoder":
      case "unix-timestamp-converter":
      case "number-base-converter":
      case "regex-tester":
      case "markdown-editor":
      case "css-gradient-generator":
      case "cron-expression-parser":
      case "sql-formatter":
      case "chmod-calculator":
      case "query-string-parser":
      case "browser-device-info":
      case "yaml-json-converter":
      case "http-status-reference":
      case "password-strength-checker":
      case "json-diff-comparer":
      case "js-css-minifier":
      case "color-rgb-to-hex":
      case "json-escape-unescape":
      case "user-agent-parser":
        return (
          <DeveloperToolsWorkspace
            key={tool.id}
            toolId={tool.id}
            lang={activeLang}
            text={text}
            copied={copied}
            onCopy={handleCopy}
          />
        );

      case "qr-generator":
      case "wifi-qr-generator":
      case "whatsapp-qr-generator":
      case "upi-qr-generator":
      case "vcard-qr-generator":
      case "email-sms-qr-generator":
      case "location-map-qr":
        return <QrToolsWorkspace key={tool.id} toolId={tool.id} lang={activeLang} text={text} />;

      case "image-resizer":
      case "image-converter":
      case "aspect-ratio-calculator":
      case "image-compressor":
      case "hex-rgb-converter":
      case "image-cropper":
      case "image-color-picker":
      case "image-to-base64":
      case "svg-to-png":
      case "exam-photo-resizer":
      case "image-watermark-tool":
      case "color-contrast-checker":
      case "favicon-generator":
      case "image-flip-rotator":
      case "aspect-dpi-calculator":
      case "image-grayscale-sepia":
      case "image-border-framer":
      case "palette-shades-generator":
        return (
          <ImageToolsWorkspace
            key={tool.id}
            toolId={tool.id}
            lang={activeLang}
            text={text}
            copied={copied}
            onCopy={handleCopy}
          />
        );

      case "pdf-merger":
      case "pdf-inspector":
      case "pdf-splitter":
      case "images-to-pdf":
      case "pdf-rotator":
      case "pdf-page-numbers":
      case "pdf-metadata-editor":
      case "pdf-watermark-stamp":
      case "pdf-blank-page-adder":
      case "pdf-reverse-pages":
      case "pdf-page-deleter":
        return <PdfToolsWorkspace key={tool.id} toolId={tool.id} lang={activeLang} text={text} />;

      case "emi-calculator":
      case "age-calculator":
      case "percentage-calculator":
      case "gst-calculator":
      case "sip-calculator":
      case "date-difference-calculator":
      case "bmi-calorie-calculator":
      case "unit-converter":
      case "compound-interest-calc":
      case "discount-margin-calc":
      case "tip-bill-splitter":
      case "mortgage-calculator":
      case "fd-rd-calculator":
      case "salary-hourly-converter":
      case "gpa-cgpa-converter":
      case "timezone-converter":
      case "fuel-trip-calculator":
      case "roman-numeral-converter":
      case "pomodoro-timer":
      case "electricity-bill-calc":
      case "water-intake-calc":
      case "ovulation-cycle-estimator":
      case "stopwatch-lap-timer":
        return (
          <CalculatorToolsWorkspace key={tool.id} toolId={tool.id} lang={activeLang} text={text} />
        );

      case "meta-tag-preview":
      case "url-slug-generator":
      case "keyword-density-checker":
      case "audio-bitrate-guide":
      case "ai-prompt-helper":
      case "utm-link-builder":
      case "open-graph-generator":
      case "robots-txt-generator":
      case "schema-markup-generator":
      case "ai-token-counter":
      case "ai-image-prompt-builder":
      case "audio-wav-trimmer":
      case "hreflang-tag-generator":
      case "youtube-thumbnail-preview":
      case "serp-pixel-checker":
      case "ai-system-prompt-library":
      case "ai-flashcard-maker":
      case "bpm-tap-tempo-calc":
      case "canonical-tag-generator":
      case "video-aspect-safe-zone":
      case "ai-email-prompt-builder":
        return (
          <SeoMediaAiWorkspaces
            key={tool.id}
            toolId={tool.id}
            lang={activeLang}
            text={text}
            copied={copied}
            onCopy={handleCopy}
          />
        );

      default:
        return null;
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="action-row" style={{ marginBottom: "18px" }}>
          <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={onBackHome}>
            <ArrowLeft size={16} />
            <span>{text.backToHome || (activeLang === "hi" ? "होम पर वापस जाएं" : "Back to Home")}</span>
          </button>

          {typeof onToggleFavorite === "function" && (
            <button
              type="button"
              className={isFavorite ? "submit-btn" : "clear-btn"}
              onClick={() => onToggleFavorite(tool.id)}
              aria-pressed={isFavorite}
            >
              <span>
                {isFavorite
                  ? activeLang === "hi"
                    ? "पसंदीदा में सेव है"
                    : "Saved to Favourites"
                  : activeLang === "hi"
                  ? "पसंदीदा में सेव करें"
                  : "Save Tool"}
              </span>
            </button>
          )}
        </div>

        <div className="detail-header">
          <div className="tool-top">
            <span className="tool-tag">{categoryName}</span>
            <span className="tool-badge">{toolBadge}</span>
          </div>
          <h1 style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
            <ToolIcon size={28} />
            <span>{toolName}</span>
          </h1>
          <p>{toolDesc}</p>
        </div>

        <div className="info-card tool-workspace-card">{renderWorkspace()}</div>

        <div className="detail-grid">
          <div className="info-card">
            <h2>{text.instructionsTitle || (activeLang === "hi" ? "उपयोग कैसे करें" : "How to Use")}</h2>
            <ol className="detail-list">
              {(tool.instructions?.[activeLang] || tool.instructions?.en || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
          </div>

          <div className="info-card">
            <h2>{text.featuresTitle || (activeLang === "hi" ? "मुख्य विशेषताएं" : "Features")}</h2>
            <ul className="detail-list">
              {(tool.features?.[activeLang] || tool.features?.en || []).map((item, idx) => (
                <li key={idx}>
                  <Check size={15} className="inline-icon" /> {item}
                </li>
              ))}
            </ul>

            <h2 style={{ marginTop: "20px" }}>
              {text.limitationsTitle || (activeLang === "hi" ? "सीमाएं और ज़रूरी बातें" : "Limitations & Notes")}
            </h2>
            <ul className="detail-list">
              {(tool.limitations?.[activeLang] || tool.limitations?.en || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {tool.faqs?.length > 0 && (
          <div className="info-card" style={{ marginTop: "20px" }}>
            <h2>{text.faqTitle || (activeLang === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions")}</h2>
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="faq-item">
                <h3>{faq.q?.[activeLang] || faq.q?.en || ""}</h3>
                <p>{faq.a?.[activeLang] || faq.a?.en || ""}</p>
              </div>
            ))}
          </div>
        )}

        <AffiliateBanner
          lang={activeLang}
          toolId={tool.id}
          category={tool.category}
          onTrackClick={onTrackAffiliate}
        />

        {relatedTools.length > 0 && (
          <div style={{ marginTop: "32px" }}>
            <div className="section-header">
              <h2>{text.relatedToolsTitle || (activeLang === "hi" ? "संबंधित टूल्स" : "Related Tools")}</h2>
            </div>
            <div className="grid-tools">
              {relatedTools.map((rel) => {
                const relCatObj = safeCategories.find((c) => c.id === rel.category);
                const relCategoryName = relCatObj
                  ? relCatObj.name?.[activeLang] || relCatObj.name?.en || rel.category
                  : rel.category;

                return (
                  <article key={rel.id} className="tool-card">
                    <div>
                      <div className="tool-top">
                        <span className="tool-tag">{relCategoryName}</span>
                        <span className="tool-badge">
                          {rel.badge?.[activeLang] || rel.badge?.en || ""}
                        </span>
                      </div>
                      <h3>{rel.name?.[activeLang] || rel.name?.en || rel.id}</h3>
                      <p>{rel.desc?.[activeLang] || rel.desc?.en || ""}</p>
                    </div>
                    <a
                      href={`/tools/${rel.id}`}
                      className="tool-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool?.(rel);
                      }}
                    >
                      <span>{text.openTool || (activeLang === "hi" ? "टूल खोलें" : "Open Tool")}</span>
                      <ArrowUpRight size={16} />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}