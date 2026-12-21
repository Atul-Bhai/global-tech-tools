import { Component, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  HelpCircle,
  Layers,
  Share2,
} from "lucide-react";
import ToolIcon from "./ToolIcon";
import CalculatorToolsWorkspace from "./tools/CalculatorToolsWorkspace";
import DeveloperToolsWorkspace from "./tools/DeveloperToolsWorkspace";
import ImageToolsWorkspace from "./tools/ImageToolsWorkspace";
import PdfToolsWorkspace from "./tools/PdfToolsWorkspace";
import QrToolsWorkspace from "./tools/QrToolsWorkspace";
import SeoMediaAiWorkspaces from "./tools/SeoMediaAiWorkspaces";
import TextToolsWorkspace from "./tools/TextToolsWorkspace";

class WorkspaceErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Workspace error" };
  }

  componentDidCatch() {
    // Handled via fallback UI
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      const isHi = this.props.lang === "hi";
      return (
        <div className="info-card" style={{ borderColor: "rgba(239, 68, 68, 0.35)" }}>
          <h3>{isHi ? "टूल लोड नहीं हो सका" : "Tool Workspace Failed to Load"}</h3>
          <p style={{ color: "var(--muted)" }}>{this.state.message}</p>
          <button
            type="button"
            className="clear-btn"
            onClick={() => this.setState({ hasError: false, message: "" })}
          >
            {isHi ? "दोबारा कोशिश करें" : "Retry Tool"}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function getLocalizedText(field, activeLang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[activeLang] || field.en || field.hi || fallback;
}

function getStringList(field, activeLang) {
  const raw = field?.[activeLang] || field?.en || field;
  if (Array.isArray(raw)) {
    return raw.map((item) => getLocalizedText(item, activeLang, "")).filter(Boolean);
  }
  return [];
}

function getFaqs(tool, activeLang) {
  const raw = tool?.faqs?.[activeLang] || tool?.faqs?.en || tool?.faq || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      q: getLocalizedText(item?.q || item?.question, activeLang, ""),
      a: getLocalizedText(item?.a || item?.answer, activeLang, ""),
    }))
    .filter((item) => item.q || item.a);
}

function renderWorkspace(tool, lang) {
  const cat = String(tool?.category || "").toLowerCase();
  const id = String(tool?.id || "").toLowerCase();

  // 1. Specific QR / Barcode tools first
  if (cat.includes("qr") || id.includes("qr") || id.includes("barcode")) {
    return <QrToolsWorkspace tool={tool} lang={lang} />;
  }

  // 2. Specific PDF tools before generic image/text checks
  if (cat.includes("pdf") || id.includes("pdf")) {
    return <PdfToolsWorkspace tool={tool} lang={lang} />;
  }

  // 3. Specific Media / SEO / AI tools
  if (
    cat.includes("media") ||
    cat.includes("video") ||
    cat.includes("audio") ||
    id.includes("audio") ||
    id.includes("youtube") ||
    id.includes("video") ||
    id.includes("bpm")
  ) {
    return <SeoMediaAiWorkspaces tool={{ ...tool, category: "media" }} lang={lang} />;
  }

  if (cat.includes("ai") || id.includes("ai-") || id.includes("prompt")) {
    return <SeoMediaAiWorkspaces tool={{ ...tool, category: "ai" }} lang={lang} />;
  }

  if (cat.includes("seo") || id.includes("seo") || id.includes("meta") || id.includes("serp")) {
    return <SeoMediaAiWorkspaces tool={{ ...tool, category: "seo" }} lang={lang} />;
  }

  // 4. Calculator & Finance
  if (
    cat.includes("calc") ||
    cat.includes("finance") ||
    id.includes("calc") ||
    id.includes("emi") ||
    id.includes("gst") ||
    id.includes("sip") ||
    id.includes("age") ||
    id.includes("bmi") ||
    id.includes("unit") ||
    id.includes("discount") ||
    id.includes("tip")
  ) {
    return <CalculatorToolsWorkspace tool={tool} lang={lang} />;
  }

  // 5. Image tools (after PDF & QR)
  if (
    cat.includes("img") ||
    cat.includes("image") ||
    id.includes("image") ||
    id.includes("resize") ||
    id.includes("compress") ||
    id.includes("crop") ||
    id.includes("watermark") ||
    id.includes("grayscale") ||
    id.includes("flip")
  ) {
    return <ImageToolsWorkspace tool={tool} lang={lang} />;
  }

  // 6. Developer tools
  if (
    cat.includes("dev") ||
    id.includes("json") ||
    id.includes("csv") ||
    id.includes("jwt") ||
    id.includes("timestamp") ||
    id.includes("base64") ||
    id.includes("uuid") ||
    id.includes("hash") ||
    id.includes("regex") ||
    id.includes("css") ||
    id.includes("html") ||
    id.includes("password") ||
    id.includes("color") ||
    id.includes("hex")
  ) {
    return <DeveloperToolsWorkspace tool={tool} lang={lang} />;
  }

  // 7. Default Text tools
  return <TextToolsWorkspace tool={tool} lang={lang} />;
}

export default function ToolDetailPage({
  tool,
  allTools = [],
  categories = [],
  lang = "en",
  theme = "light",
  text = {},
  isFavorite = false,
  onToggleFavorite,
  onBackHome,
  onSelectTool,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const [copied, setCopied] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map();
    (Array.isArray(categories) ? categories : []).forEach((c) => {
      if (c?.id) map.set(c.id, getLocalizedText(c.name, activeLang, c.id));
    });
    return map;
  }, [categories, activeLang]);

  const categoryName = useMemo(() => {
    if (!tool?.category) return "";
    return categoryMap.get(tool.category) || tool.category;
  }, [tool, categoryMap]);

  const relatedTools = useMemo(() => {
    if (!tool || !Array.isArray(allTools)) return [];
    const sameCategory = allTools.filter(
      (t) => t && t.id !== tool.id && t.category === tool.category
    );
    const others = allTools.filter(
      (t) => t && t.id !== tool.id && t.category !== tool.category
    );
    return [...sameCategory, ...others].slice(0, 6);
  }, [tool, allTools]);

  if (!tool) {
    return (
      <main className="section" data-theme={theme}>
        <div className="container">
          <button type="button" className="back-btn" onClick={() => onBackHome?.()}>
            <ArrowLeft size={16} />
            <span>{text?.backHome || (isHi ? "होम पर वापस जाएं" : "Back to Home")}</span>
          </button>
          <div className="info-card">
            <h2>{isHi ? "टूल नहीं मिला" : "Tool Not Found"}</h2>
            <p>
              {isHi
                ? "यह टूल उपलब्ध नहीं है या हटा दिया गया है।"
                : "This tool is unavailable or could not be found."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const name = getLocalizedText(tool.name, activeLang, tool.id);
  const desc = getLocalizedText(tool.desc || tool.description, activeLang, "");
  const howToUse = getStringList(tool.howToUse || tool.instructions, activeLang);
  const features = getStringList(tool.features, activeLang);
  const faqs = getFaqs(tool, activeLang);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: desc, url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore share errors
    }
  };

  return (
    <main className="section" data-theme={theme}>
      <div className="container">
        <div className="action-row" style={{ marginBottom: "18px" }}>
          <button
            type="button"
            className="back-btn"
            style={{ marginBottom: 0 }}
            onClick={() => onBackHome?.()}
          >
            <ArrowLeft size={16} />
            <span>{text?.backHome || (isHi ? "होम पर वापस जाएं" : "Back to Home")}</span>
          </button>

          {typeof onToggleFavorite === "function" && tool.id && (
            <button
              type="button"
              className={isFavorite ? "submit-btn" : "clear-btn"}
              onClick={() => onToggleFavorite(tool.id)}
            >
              <Bookmark size={15} />
              <span>
                {isFavorite
                  ? isHi
                    ? "पसंदीदा में सेव्ड"
                    : "Saved in Favorites"
                  : isHi
                  ? "पसंदीदा में सेव करें"
                  : "Save Favorite"}
              </span>
            </button>
          )}

          <button type="button" className="clear-btn" onClick={handleShare}>
            <Share2 size={15} />
            <span>
              {copied
                ? isHi
                  ? "लिंक कॉपी हुआ"
                  : "Link Copied"
                : isHi
                ? "शेयर करें"
                : "Share"}
            </span>
          </button>
        </div>

        <header className="detail-header">
          <div className="tool-top">
            <span
              className="tool-tag"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <ToolIcon tool={tool} categoryId={tool.category} size={15} />
              <span>{categoryName || tool.category}</span>
            </span>
            <span className="tool-badge">{isHi ? "ब्राउज़र टूल" : "Browser Utility"}</span>
          </div>
          <h1>{name}</h1>
          {desc && <p>{desc}</p>}
        </header>

        <section
          className="info-card tool-workspace-card"
          aria-label={isHi ? "टूल वर्कस्पेस" : "Tool Workspace"}
        >
          <WorkspaceErrorBoundary key={tool.id} resetKey={tool.id} lang={activeLang}>
            {renderWorkspace(tool, activeLang)}
          </WorkspaceErrorBoundary>
        </section>

        <div className="detail-grid">
          <article className="info-card">
            <div className="tool-top">
              <span className="tool-tag">
                <Layers size={14} className="inline-icon" />{" "}
                <span>{isHi ? "कैसे उपयोग करें" : "How to Use"}</span>
              </span>
            </div>
            <h2>{isHi ? "उपयोग के चरण" : "Step-by-Step Guide"}</h2>
            {howToUse.length > 0 ? (
              <ol className="detail-list">
                {howToUse.map((step, idx) => (
                  <li key={`${tool.id}-step-${idx}`}>{step}</li>
                ))}
              </ol>
            ) : (
              <ol className="detail-list">
                <li>
                  {isHi
                    ? "ऊपर दिए गए इनपुट बॉक्स या फ़ाइल अपलोड में अपना डेटा डालें।"
                    : "Enter your input text, values, or file in the workspace above."}
                </li>
                <li>
                  {isHi
                    ? "ज़रूरी विकल्प चुनें और प्रोसेस/जनरेट बटन दबाएं।"
                    : "Choose your options and run the action."}
                </li>
                <li>
                  {isHi
                    ? "परिणाम का प्रिव्यू देखें, कॉपी करें या डाउनलोड करें।"
                    : "Review the output preview, then copy or download."}
                </li>
              </ol>
            )}
          </article>

          <article className="info-card">
            <div className="tool-top">
              <span className="tool-tag">
                <CheckCircle2 size={14} className="inline-icon" />{" "}
                <span>{isHi ? "मुख्य विशेषताएं" : "Key Features"}</span>
              </span>
            </div>
            <h2>{isHi ? "टूल की खूबियां" : "What This Tool Offers"}</h2>
            {features.length > 0 ? (
              <ul className="detail-list">
                {features.map((feat, idx) => (
                  <li key={`${tool.id}-feat-${idx}`}>{feat}</li>
                ))}
              </ul>
            ) : (
              <ul className="detail-list">
                <li>
                  {isHi ? "तेज़ और सीधा ब्राउज़र इंटरफ़ेस।" : "Fast, straightforward browser interface."}
                </li>
                <li>
                  {isHi
                    ? "मोबाइल, टैबलेट और डेस्कटॉप पर रिस्पॉन्सिव लेआउट।"
                    : "Responsive layout across mobile, tablet, and desktop."}
                </li>
                <li>
                  {isHi ? "कॉपी, रीसेट और शेयर करने की सुविधा।" : "Quick copy, reset, and sharing actions."}
                </li>
              </ul>
            )}
          </article>
        </div>

        {faqs.length > 0 && (
          <section className="section" aria-label={isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "FAQs"}>
            <article className="info-card">
              <div className="tool-top">
                <span className="tool-tag">
                  <HelpCircle size={14} className="inline-icon" />{" "}
                  <span>{isHi ? "सामान्य प्रश्न" : "FAQ"}</span>
                </span>
              </div>
              <h2>{isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}</h2>
              <div>
                {faqs.map((item, idx) => (
                  <div key={`${tool.id}-faq-${idx}`} className="faq-item">
                    {item.q && <h3>{item.q}</h3>}
                    {item.a && <p>{item.a}</p>}
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {relatedTools.length > 0 && (
          <section className="section" aria-label={isHi ? "संबंधित टूल्स" : "Related Tools"}>
            <div className="section-header">
              <h2>{isHi ? "संबंधित टूल्स" : "Related Tools"}</h2>
            </div>
            <div className="grid-tools">
              {relatedTools.map((rel) => (
                <article key={rel.id} className="tool-card">
                  <div>
                    <div className="tool-top">
                      <span className="tool-tag">
                        <ToolIcon tool={rel} categoryId={rel.category} size={14} />{" "}
                        <span>{categoryMap.get(rel.category) || rel.category}</span>
                      </span>
                    </div>
                    <h3>{getLocalizedText(rel.name, activeLang, rel.id)}</h3>
                    <p>{getLocalizedText(rel.desc, activeLang, "")}</p>
                  </div>
                  <a
                    href={`/tools/${rel.id}`}
                    className="tool-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTool?.(rel);
                    }}
                  >
                    <span>{text?.openTool || (isHi ? "टूल खोलें" : "Open Tool")}</span>
                    <ArrowRight size={16} />
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}