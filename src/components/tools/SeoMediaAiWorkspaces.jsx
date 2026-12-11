import { useState } from "react";
import { Download } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "this",
  "that",
  "it",
  "as",
  "from",
  "how",
  "what",
  "why",
  "when",
  "your",
  "you",
  "can",
  "will",
  "into",
  "about",
]);

const SYSTEM_PROMPT_TEMPLATES = {
  coder: {
    labelEn: "Senior Software Engineer & Debugger",
    labelHi: "सीनियर सॉफ़्टवेयर इंजीनियर व डीबगर",
    prompt:
      "You are a pragmatic senior software engineer. Provide clean, production-ready code with clear edge-case handling, explain root causes concisely, and avoid unnecessary boilerplate.",
  },
  seoWriter: {
    labelEn: "SEO Content Strategist & Editor",
    labelHi: "SEO कंटेंट लेखक व एडिटर",
    prompt:
      "You are an experienced SEO editor. Write clear, helpful, well-structured content with descriptive H2/H3 headings, natural keyword placement, and actionable takeaways without fluff.",
  },
  tutor: {
    labelEn: "Step-by-Step Study Tutor",
    labelHi: "स्टेप-बाय-स्टेप स्टडी ट्यूटर",
    prompt:
      "You are a patient tutor. Explain complex topics step by step using simple everyday analogies, worked examples, and a 3-question self-check quiz at the end.",
  },
  analyst: {
    labelEn: "Business & Data Analyst",
    labelHi: "बिज़नेस व डेटा एनालिस्ट",
    prompt:
      "You are a detail-oriented business analyst. Summarize key metrics, highlight trends and risks in bullet points, and present clear next-step recommendations.",
  },
};

function escapeAttr(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function measureTextPixelWidth(textStr, fontSpec = "20px Arial, sans-serif") {
  if (typeof document === "undefined") return textStr.length * 9.5;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return textStr.length * 9.5;
  ctx.font = fontSpec;
  return Math.round(ctx.measureText(textStr).width);
}

function audioBufferToWavBlob(audioBuffer, startSample, endSample) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = Math.max(1, endSample - startSample);
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let c = 0; c < numChannels; c += 1) {
    channels.push(audioBuffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = startSample; i < endSample; i += 1) {
    for (let c = 0; c < numChannels; c += 1) {
      const sample = Math.max(-1, Math.min(1, channels[c][i] || 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export default function SeoMediaAiWorkspaces({ toolId, lang, text, copied, onCopy }) {
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [seoSlug, setSeoSlug] = useState("online-tools");

  const [slugSource, setSlugSource] = useState("");
  const [slugSeparator, setSlugSeparator] = useState("-");
  const [removeStopWords, setRemoveStopWords] = useState(false);

  const [kdText, setKdText] = useState("");

  const [mediaType, setMediaType] = useState("video");
  const [mediaPreset, setMediaPreset] = useState("1080p30");

  const [promptRole, setPromptRole] = useState("Helpful technical assistant");
  const [promptTask, setPromptTask] = useState("");
  const [promptContext, setPromptContext] = useState("");
  const [promptFormat, setPromptFormat] = useState("Clear bullet points with examples");
  const [builtPrompt, setBuiltPrompt] = useState("");

  const [utmBaseUrl, setUtmBaseUrl] = useState("https://globaltechtools.com/");
  const [utmSource, setUtmSource] = useState("instagram");
  const [utmMedium, setUtmMedium] = useState("social");
  const [utmCampaign, setUtmCampaign] = useState("launch_2026");
  const [utmTerm, setUtmTerm] = useState("");
  const [utmContent, setUtmContent] = useState("");
  const [utmOutput, setUtmOutput] = useState("");
  const [utmError, setUtmError] = useState("");

  const [ogType, setOgType] = useState("website");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDesc, setOgDesc] = useState("");
  const [ogUrl, setOgUrl] = useState("https://globaltechtools.com/");
  const [ogImage, setOgImage] = useState("https://globaltechtools.com/og-image.png");
  const [ogSiteName, setOgSiteName] = useState("Global Tech Tools");
  const [twitterCard, setTwitterCard] = useState("summary_large_image");

  const [robotsAgent, setRobotsAgent] = useState("*");
  const [robotsAllow, setRobotsAllow] = useState("/");
  const [robotsDisallow, setRobotsDisallow] = useState("/admin/\n/private/");
  const [robotsSitemap, setRobotsSitemap] = useState("https://globaltechtools.com/sitemap.xml");

  const [schemaType, setSchemaType] = useState("FAQPage");
  const [schemaHeadline, setSchemaHeadline] = useState("How to use Global Tech Tools?");
  const [schemaAnswerOrBody, setSchemaAnswerOrBody] = useState(
    "Select any tool from the homepage, enter your input, and copy or download the result directly in your browser."
  );

  const [tokenText, setTokenText] = useState("");
  const [tokenRatePer1M, setTokenRatePer1M] = useState("1.50");

  const [imgPromptSubject, setImgPromptSubject] = useState("");
  const [imgPromptStyle, setImgPromptStyle] = useState("Photorealistic studio product shot");
  const [imgPromptLighting, setImgPromptLighting] = useState("Soft natural daylight");
  const [imgPromptRatio, setImgPromptRatio] = useState("--ar 16:9");

  const [audioBufferState, setAudioBufferState] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [trimStartSec, setTrimStartSec] = useState("0");
  const [trimEndSec, setTrimEndSec] = useState("5");
  const [trimmedWavUrl, setTrimmedWavUrl] = useState("");
  const [audioError, setAudioError] = useState("");

  const [hrefEnUrl, setHrefEnUrl] = useState("https://globaltechtools.com/tools/pdf-merger");
  const [hrefHiUrl, setHrefHiUrl] = useState("https://globaltechtools.com/hi/tools/pdf-merger");
  const [hrefDefaultUrl, setHrefDefaultUrl] = useState(
    "https://globaltechtools.com/tools/pdf-merger"
  );

  const [ytTitle, setYtTitle] = useState(
    "How to Merge & Split PDF Files Free in Browser (2026 Guide)"
  );
  const [ytChannel, setYtChannel] = useState("Global Tech Tools");
  const [ytDuration, setYtDuration] = useState("08:45");
  const [ytThumbSrc, setYtThumbSrc] = useState("");

  const [serpTitleInput, setSerpTitleInput] = useState(
    "Smart, Fast & Free Online Tools — Global Tech Tools"
  );
  const [serpDescInput, setSerpDescInput] = useState(
    "Use 100+ free PDF, Image, Text, Developer, Calculator, QR, SEO, and AI utilities right in your browser."
  );

  const [sysRoleKey, setSysRoleKey] = useState("coder");
  const [sysCustomConstraint, setSysCustomConstraint] = useState("");

  const [fcNotes, setFcNotes] = useState(
    "HTTP 200: Standard response for successful HTTP requests.\nJSON-LD: Lightweight Linked Data format used for SEO schema markup.\nBase64: Binary-to-text encoding scheme representing binary data in ASCII."
  );
  const [fcFormat, setFcFormat] = useState("qa");

  const [bpmValue, setBpmValue] = useState("120");
  const [tapTimestamps, setTapTimestamps] = useState([]);

  const [canUrl, setCanUrl] = useState("https://globaltechtools.com/tools/pdf-merger");
  const [canRobots, setCanRobots] = useState("index, follow");

  const [vzPlatform, setVzPlatform] = useState("reels");

  const [emGoal, setEmGoal] = useState("");
  const [emTone, setEmTone] = useState("Polite & clear");
  const [emContext, setEmContext] = useState("");

  if (toolId === "canonical-tag-generator") {
    const cleanCan = canUrl.trim() || "https://globaltechtools.com/";
    const outTags = `<link rel="canonical" href="${escapeAttr(cleanCan)}" />\n<meta name="robots" content="${escapeAttr(canRobots)}" />`;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Canonical Page URL" : "कैनोनिकल पेज URL"}</label>
          <input type="text" value={canUrl} onChange={(e) => setCanUrl(e.target.value)} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Meta Robots Directive" : "मेटा रोबोट्स निर्देश"}</label>
          <select
            className="select-input"
            value={canRobots}
            onChange={(e) => setCanRobots(e.target.value)}
          >
            <option value="index, follow">index, follow (Recommended)</option>
            <option value="noindex, follow">noindex, follow</option>
            <option value="noindex, nofollow">noindex, nofollow</option>
          </select>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated Head Tags" : "तैयार HTML टैग"}</label>
          <pre className="code-output">{outTags}</pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={outTags}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setCanUrl("https://globaltechtools.com/");
              setCanRobots("index, follow");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "video-aspect-safe-zone") {
    const tips =
      vzPlatform === "reels"
        ? lang === "en"
          ? "Keep key captions and faces in the center 1080×1350 area; avoid placing text near the bottom caption bar or right-side icons."
          : "मुख्य टेक्स्ट और चेहरे को बीच के सुरक्षित हिस्से में रखें; नीचे कैप्शन और दाईं ओर के आइकन वाले हिस्से से बचें।"
        : lang === "en"
          ? "Keep titles and hooks clear of the bottom progress/description area and top-left badge on YouTube Shorts."
          : "YouTube Shorts में नीचे विवरण/प्रोग्रेस बार और ऊपर के बैज से दूर मुख्य टेक्स्ट रखें।";

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Short Video Platform" : "शॉर्ट वीडियो प्लेटफ़ॉर्म"}</label>
          <select
            className="select-input"
            value={vzPlatform}
            onChange={(e) => setVzPlatform(e.target.value)}
          >
            <option value="reels">Instagram Reels (9:16 — 1080×1920)</option>
            <option value="shorts">YouTube Shorts (9:16 — 1080×1920)</option>
          </select>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>1080 × 1920 px</strong>
            <span>{lang === "en" ? "Canvas Size" : "कैनवास आकार"}</span>
          </div>
          <div className="stat-box">
            <strong>9 : 16</strong>
            <span>{lang === "en" ? "Aspect Ratio" : "अनुपात"}</span>
          </div>
        </div>

        <p className="form-status" style={{ marginTop: "12px" }}>
          {tips}
        </p>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={tips}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setVzPlatform("reels")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "ai-email-prompt-builder") {
    const promptStr =
      lang === "en"
        ? `Write a ${emTone.toLowerCase()} email.\nPurpose: ${emGoal.trim() || "Follow up on a request."}\nKey Details: ${emContext.trim() || "Keep it concise, polite, and easy to read with a clear next step."}`
        : `एक ${emTone} ईमेल लिखें।\nउद्देश्य: ${emGoal.trim() || "अनुरोध पर फ़ॉलो-अप करना।"}\nमुख्य विवरण: ${emContext.trim() || "संदेश संक्षिप्त, विनम्र और स्पष्ट रखें।"}`;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Email Goal / Subject" : "ईमेल का उद्देश्य / विषय"}</label>
          <input
            type="text"
            value={emGoal}
            onChange={(e) => setEmGoal(e.target.value)}
            placeholder={
              lang === "en"
                ? "e.g., Requesting project feedback or internship update"
                : "जैसे: प्रोजेक्ट फ़ीडबैक या इंटर्नशिप अपडेट के लिए"
            }
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Tone" : "भाषा शैली (Tone)"}</label>
          <select
            className="select-input"
            value={emTone}
            onChange={(e) => setEmTone(e.target.value)}
          >
            <option value="Polite & clear">Polite &amp; Clear</option>
            <option value="Formal & professional">Formal &amp; Professional</option>
            <option value="Short & direct">Short &amp; Direct</option>
          </select>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Key Points to Include" : "शामिल करने योग्य मुख्य बातें"}</label>
          <textarea rows={3} value={emContext} onChange={(e) => setEmContext(e.target.value)} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated Email Prompt" : "तैयार ईमेल प्रॉम्प्ट"}</label>
          <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
            {promptStr}
          </pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={promptStr}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setEmGoal("");
              setEmContext("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "serp-pixel-checker") {
    const titlePx = measureTextPixelWidth(serpTitleInput, "20px Arial, sans-serif");
    const descPx = measureTextPixelWidth(serpDescInput, "14px Arial, sans-serif");
    const titleOk = titlePx <= 580;
    const descOk = descPx <= 920;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Page Title" : "पेज टाइटल"}</label>
          <input
            type="text"
            value={serpTitleInput}
            onChange={(e) => setSerpTitleInput(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Meta Description" : "मेटा विवरण"}</label>
          <textarea
            rows={3}
            value={serpDescInput}
            onChange={(e) => setSerpDescInput(e.target.value)}
          />
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>
              {titlePx} / 580 px ({titleOk ? "OK" : "Long"})
            </strong>
            <span>{lang === "en" ? "Desktop Title Width" : "डेस्कटॉप टाइटल चौड़ाई"}</span>
          </div>
          <div className="stat-box">
            <strong>
              {descPx} / 920 px ({descOk ? "OK" : "Long"})
            </strong>
            <span>{lang === "en" ? "Description Pixel Width" : "विवरण पिक्सेल चौड़ाई"}</span>
          </div>
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            onClear={() => {
              setSerpTitleInput("");
              setSerpDescInput("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "ai-system-prompt-library") {
    const selected = SYSTEM_PROMPT_TEMPLATES[sysRoleKey] || SYSTEM_PROMPT_TEMPLATES.coder;
    const combinedPrompt = sysCustomConstraint.trim()
      ? `${selected.prompt}\n\nAdditional Rule: ${sysCustomConstraint.trim()}`
      : selected.prompt;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Choose Role Persona" : "रोल टेम्पलेट चुनें"}</label>
          <select
            className="select-input"
            value={sysRoleKey}
            onChange={(e) => setSysRoleKey(e.target.value)}
          >
            {Object.entries(SYSTEM_PROMPT_TEMPLATES).map(([k, item]) => (
              <option key={k} value={k}>
                {lang === "en" ? item.labelEn : item.labelHi}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? "Custom Constraint / Language Preference (Optional)"
              : "अतिरिक्त नियम / भाषा निर्देश (वैकल्पिक)"}
          </label>
          <input
            type="text"
            value={sysCustomConstraint}
            onChange={(e) => setSysCustomConstraint(e.target.value)}
            placeholder={
              lang === "en"
                ? "e.g., Reply in simple Hindi or keep under 150 words"
                : "जैसे: सरल हिंदी में उत्तर दें"
            }
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "System Prompt" : "तैयार सिस्टम प्रॉम्प्ट"}</label>
          <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
            {combinedPrompt}
          </pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={combinedPrompt}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setSysCustomConstraint("")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "ai-flashcard-maker") {
    const pairs = fcNotes
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const idx = line.indexOf(":");
        if (idx === -1) return { term: line, def: "" };
        return { term: line.slice(0, idx).trim(), def: line.slice(idx + 1).trim() };
      });

    const formattedCards =
      fcFormat === "csv"
        ? pairs
            .map((p) => `"${p.term.replace(/"/g, '""')}","${p.def.replace(/"/g, '""')}"`)
            .join("\n")
        : pairs
            .map((p, i) => `Card ${i + 1}\nQ: What is ${p.term}?\nA: ${p.def || "—"}`)
            .join("\n\n");

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Study Notes (Term: Definition per line)"
              : "नोट्स लिखें (हर लाइन में शब्द: अर्थ)"}
          </label>
          <textarea rows={5} value={fcNotes} onChange={(e) => setFcNotes(e.target.value)} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Export Format" : "आउटपुट फ़ॉर्मेट"}</label>
          <select
            className="select-input"
            value={fcFormat}
            onChange={(e) => setFcFormat(e.target.value)}
          >
            <option value="qa">Q&amp;A Study Cards</option>
            <option value="csv">Anki / CSV Flashcard Import</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? `Generated Flashcards (${pairs.length})`
              : `तैयार फ़्लैशकार्ड (${pairs.length})`}
          </label>
          <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
            {formattedCards}
          </pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={formattedCards}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setFcNotes("")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "bpm-tap-tempo-calc") {
    const handleTapTempo = () => {
      const now = Date.now();
      setTapTimestamps((prev) => {
        const recent = prev.filter((t) => now - t < 4000);
        const updated = [...recent, now].slice(-8);
        if (updated.length >= 2) {
          const diffs = [];
          for (let i = 1; i < updated.length; i += 1) {
            diffs.push(updated[i] - updated[i - 1]);
          }
          const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
          if (avgMs > 0) {
            setBpmValue(String(Math.round(60000 / avgMs)));
          }
        }
        return updated;
      });
    };

    const bpm = Math.max(20, Math.min(400, parseFloat(bpmValue) || 120));
    const quarterMs = (60000 / bpm).toFixed(1);
    const eighthMs = (30000 / bpm).toFixed(1);
    const sixteenthMs = (15000 / bpm).toFixed(1);

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Tempo (BPM)" : "टेम्पो (BPM)"}</label>
            <input
              type="number"
              min="20"
              max="400"
              value={bpmValue}
              onChange={(e) => setBpmValue(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ display: "flex", alignItems: "flex-end" }}>
            <button type="button" className="submit-btn" onClick={handleTapTempo}>
              {lang === "en"
                ? `Tap Beat (${tapTimestamps.length} taps)`
                : `बीट टैप करें (${tapTimestamps.length})`}
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{quarterMs} ms</strong>
            <span>1/4 Note (Quarter)</span>
          </div>
          <div className="stat-box">
            <strong>{eighthMs} ms</strong>
            <span>1/8 Note (Eighth)</span>
          </div>
          <div className="stat-box">
            <strong>{sixteenthMs} ms</strong>
            <span>1/16 Note (Sixteenth)</span>
          </div>
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            onClear={() => {
              setTapTimestamps([]);
              setBpmValue("120");
            }}
            clearLabel={text.clearBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "hreflang-tag-generator") {
    const tags = [];
    if (hrefEnUrl.trim()) {
      tags.push(`<link rel="alternate" hreflang="en" href="${escapeAttr(hrefEnUrl.trim())}" />`);
    }
    if (hrefHiUrl.trim()) {
      tags.push(`<link rel="alternate" hreflang="hi" href="${escapeAttr(hrefHiUrl.trim())}" />`);
    }
    if (hrefDefaultUrl.trim()) {
      tags.push(
        `<link rel="alternate" hreflang="x-default" href="${escapeAttr(hrefDefaultUrl.trim())}" />`
      );
    }
    const hreflangOutput = tags.join("\n");

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? 'English Page URL (hreflang="en")' : 'अंग्रेज़ी पेज URL (hreflang="en")'}
          </label>
          <input type="text" value={hrefEnUrl} onChange={(e) => setHrefEnUrl(e.target.value)} />
        </div>

        <div className="form-group">
          <label>
            {lang === "en" ? 'Hindi Page URL (hreflang="hi")' : 'हिंदी पेज URL (hreflang="hi")'}
          </label>
          <input type="text" value={hrefHiUrl} onChange={(e) => setHrefHiUrl(e.target.value)} />
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? 'Default Fallback URL (hreflang="x-default")'
              : "डिफ़ॉल्ट फ़ॉलबैक URL (x-default)"}
          </label>
          <input
            type="text"
            value={hrefDefaultUrl}
            onChange={(e) => setHrefDefaultUrl(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated Hreflang Link Tags" : "तैयार Hreflang टैग"}</label>
          <pre className="code-output">{hreflangOutput}</pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={hreflangOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setHrefEnUrl("https://globaltechtools.com/tools/pdf-merger");
              setHrefHiUrl("https://globaltechtools.com/hi/tools/pdf-merger");
              setHrefDefaultUrl("https://globaltechtools.com/tools/pdf-merger");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "youtube-thumbnail-preview") {
    const handleThumbFile = (e) => {
      const file = e.target.files?.[0];
      if (!file || !file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => setYtThumbSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Upload Thumbnail Image (1280×720 recommended)"
              : "थंबनेल इमेज चुनें (1280×720)"}
          </label>
          <input type="file" accept="image/*" onChange={handleThumbFile} />
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? `Video Title (${ytTitle.length}/70 chars safe before mobile truncation)`
              : `वीडियो शीर्षक (${ytTitle.length}/70 अक्षर सुझावित)`}
          </label>
          <input type="text" value={ytTitle} onChange={(e) => setYtTitle(e.target.value)} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Channel Name" : "चैनल नाम"}</label>
            <input type="text" value={ytChannel} onChange={(e) => setYtChannel(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Timestamp Badge" : "वीडियो समय बैज"}</label>
            <input type="text" value={ytDuration} onChange={(e) => setYtDuration(e.target.value)} />
          </div>
        </div>

        <div
          style={{
            maxWidth: "420px",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            overflow: "hidden",
            background: "var(--surface)",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              position: "relative",
              aspectRatio: "16 / 9",
              background: "linear-gradient(135deg, #1e293b, #2563eb)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
            }}
          >
            {ytThumbSrc ? (
              <img
                src={ytThumbSrc}
                alt="Thumbnail preview"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <strong>16:9 Thumbnail Safe-Zone Preview</strong>
            )}
            <span
              style={{
                position: "absolute",
                right: "8px",
                bottom: "8px",
                background: "rgba(0, 0, 0, 0.85)",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 600,
                padding: "2px 6px",
                borderRadius: "4px",
              }}
            >
              {ytDuration || "08:45"}
            </span>
          </div>

          <div style={{ padding: "12px" }}>
            <div style={{ fontWeight: 700, lineHeight: 1.35, marginBottom: "4px" }}>
              {ytTitle || "Your Video Title"}
            </div>
            <div style={{ fontSize: "13px", opacity: 0.75 }}>
              {ytChannel || "Channel Name"} • 12K views • 2 hours ago
            </div>
          </div>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            onClear={() => {
              setYtThumbSrc("");
              setYtTitle("How to Merge & Split PDF Files Free in Browser (2026 Guide)");
              setYtChannel("Global Tech Tools");
              setYtDuration("08:45");
            }}
            clearLabel={text.clearBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "robots-txt-generator") {
    const allowLines = robotsAllow
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((p) => `Allow: ${p}`);
    const disallowLines = robotsDisallow
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p}`);

    const blocks = [`User-agent: ${robotsAgent.trim() || "*"}`, ...allowLines, ...disallowLines];
    if (robotsSitemap.trim()) {
      blocks.push("", `Sitemap: ${robotsSitemap.trim()}`);
    }
    const robotsOutput = blocks.join("\n");

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "User-Agent" : "यूज़र-एजेंट"}</label>
            <input
              type="text"
              value={robotsAgent}
              onChange={(e) => setRobotsAgent(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Sitemap URL" : "साइटमैप URL"}</label>
            <input
              type="text"
              value={robotsSitemap}
              onChange={(e) => setRobotsSitemap(e.target.value)}
            />
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>
              {lang === "en" ? "Allow Paths (One per line)" : "Allow पाथ (हर लाइन में एक)"}
            </label>
            <textarea
              rows={4}
              value={robotsAllow}
              onChange={(e) => setRobotsAllow(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              {lang === "en" ? "Disallow Paths (One per line)" : "Disallow पाथ (हर लाइन में एक)"}
            </label>
            <textarea
              rows={4}
              value={robotsDisallow}
              onChange={(e) => setRobotsDisallow(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated robots.txt" : "तैयार robots.txt"}</label>
          <pre className="code-output">{robotsOutput}</pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={robotsOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setRobotsAgent("*");
              setRobotsAllow("/");
              setRobotsDisallow("/admin/\n/private/");
              setRobotsSitemap("https://globaltechtools.com/sitemap.xml");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "schema-markup-generator") {
    const schemaObj =
      schemaType === "Article"
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: schemaHeadline.trim() || "Article Title",
            description: schemaAnswerOrBody.trim() || "Article summary.",
          }
        : {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: schemaHeadline.trim() || "Question?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: schemaAnswerOrBody.trim() || "Answer.",
                },
              },
            ],
          };

    const jsonLdOutput = `<script type="application/ld+json">\n${JSON.stringify(
      schemaObj,
      null,
      2
    )}\n</script>`;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Schema Type" : "स्कीमा प्रकार"}</label>
          <select
            className="select-input"
            value={schemaType}
            onChange={(e) => setSchemaType(e.target.value)}
          >
            <option value="FAQPage">FAQPage (Question &amp; Answer)</option>
            <option value="Article">Article / Guide</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            {schemaType === "Article"
              ? lang === "en"
                ? "Article Headline"
                : "लेख शीर्षक"
              : lang === "en"
                ? "Question"
                : "प्रश्न"}
          </label>
          <input
            type="text"
            value={schemaHeadline}
            onChange={(e) => setSchemaHeadline(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>
            {schemaType === "Article"
              ? lang === "en"
                ? "Article Description"
                : "लेख विवरण"
              : lang === "en"
                ? "Answer"
                : "उत्तर"}
          </label>
          <textarea
            rows={4}
            value={schemaAnswerOrBody}
            onChange={(e) => setSchemaAnswerOrBody(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "JSON-LD Script Tag" : "JSON-LD स्क्रिप्ट टैग"}</label>
          <pre className="code-output">{jsonLdOutput}</pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={jsonLdOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setSchemaHeadline("");
              setSchemaAnswerOrBody("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "ai-token-counter") {
    const charLen = tokenText.length;
    const wordLen = tokenText.trim() ? tokenText.trim().split(/\s+/).length : 0;
    const estTokens = charLen === 0 ? 0 : Math.max(wordLen, Math.ceil(charLen / 4));
    const rate = Math.max(0, parseFloat(tokenRatePer1M) || 0);
    const estCost = ((estTokens / 1_000_000) * rate).toFixed(6);

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Prompt or Document Text" : "प्रॉम्प्ट या टेक्स्ट लिखें"}</label>
          <textarea
            rows={6}
            value={tokenText}
            onChange={(e) => setTokenText(e.target.value)}
            placeholder={
              lang === "en"
                ? "Paste your prompt or text to estimate token count..."
                : "टोकन गिनने के लिए यहाँ अपना प्रॉम्प्ट या टेक्स्ट पेस्ट करें..."
            }
          />
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? "Model Rate ($ per 1 Million Tokens)"
              : "मॉडल दर ($ प्रति 10 लाख टोकन)"}
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={tokenRatePer1M}
            onChange={(e) => setTokenRatePer1M(e.target.value)}
          />
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>~{estTokens.toLocaleString()}</strong>
            <span>{lang === "en" ? "Estimated Tokens" : "अनुमानित टोकन"}</span>
          </div>
          <div className="stat-box">
            <strong>{wordLen.toLocaleString()}</strong>
            <span>{lang === "en" ? "Words" : "शब्द"}</span>
          </div>
          <div className="stat-box">
            <strong>${estCost}</strong>
            <span>{lang === "en" ? "Est. Input Cost" : "अनुमानित लागत"}</span>
          </div>
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={String(estTokens)}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setTokenText("")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "ai-image-prompt-builder") {
    const subjectClean =
      imgPromptSubject.trim() ||
      (lang === "en"
        ? "Modern minimalist workspace on a wooden desk"
        : "लकड़ी की मेज पर आधुनिक मिनिमलिस्ट डेस्क");
    const finalImgPrompt = `${subjectClean}, ${imgPromptStyle}, ${imgPromptLighting}, high detail, sharp focus ${imgPromptRatio}`;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Main Subject / Scene" : "मुख्य विषय / दृश्य"}</label>
          <textarea
            rows={3}
            value={imgPromptSubject}
            onChange={(e) => setImgPromptSubject(e.target.value)}
            placeholder={
              lang === "en"
                ? "e.g., Futuristic electric sports car on a rainy Tokyo street at night"
                : "जैसे: रात में बारिश वाली सड़क पर आधुनिक इलेक्ट्रिक कार"
            }
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Visual Style" : "विज़ुअल स्टाइल"}</label>
            <select
              className="select-input"
              value={imgPromptStyle}
              onChange={(e) => setImgPromptStyle(e.target.value)}
            >
              <option value="Photorealistic studio product shot">Photorealistic Studio</option>
              <option value="Cinematic 35mm film photography">Cinematic 35mm Film</option>
              <option value="Clean flat vector illustration">Flat Vector Illustration</option>
              <option value="3D isometric render, octane style">3D Isometric Render</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Lighting & Aspect Ratio" : "लाइटिंग व अनुपात"}</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <select
                className="select-input"
                value={imgPromptLighting}
                onChange={(e) => setImgPromptLighting(e.target.value)}
              >
                <option value="Soft natural daylight">Natural Daylight</option>
                <option value="Golden hour warm sunlight">Golden Hour</option>
                <option value="Dramatic neon rim lighting">Neon / Rim Light</option>
              </select>
              <select
                className="select-input"
                value={imgPromptRatio}
                onChange={(e) => setImgPromptRatio(e.target.value)}
              >
                <option value="--ar 16:9">16:9</option>
                <option value="--ar 1:1">1:1</option>
                <option value="--ar 9:16">9:16</option>
                <option value="--ar 4:5">4:5</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated Image Prompt" : "तैयार इमेज प्रॉम्प्ट"}</label>
          <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
            {finalImgPrompt}
          </pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={finalImgPrompt}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setImgPromptSubject("")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "audio-wav-trimmer") {
    const handleAudioUpload = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setAudioError("");
      if (trimmedWavUrl) {
        URL.revokeObjectURL(trimmedWavUrl);
        setTrimmedWavUrl("");
      }

      try {
        const arrayBuf = await file.arrayBuffer();
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const decoded = await ctx.decodeAudioData(arrayBuf);
        await ctx.close();
        setAudioBufferState(decoded);
        setAudioDuration(decoded.duration);
        setTrimStartSec("0");
        setTrimEndSec(decoded.duration.toFixed(1));
      } catch {
        setAudioBufferState(null);
        setAudioDuration(0);
        setAudioError(
          lang === "en"
            ? "Could not decode audio file. Try MP3, WAV, or OGG."
            : "ऑडियो फ़ाइल डिकोड नहीं हो सकी। MP3, WAV या OGG फ़ाइल चुनें।"
        );
      }
    };

    const handleTrimAudio = () => {
      setAudioError("");
      if (!audioBufferState) {
        setAudioError(lang === "en" ? "Upload an audio file first." : "पहले ऑडियो फ़ाइल चुनें।");
        return;
      }

      const start = Math.max(0, parseFloat(trimStartSec) || 0);
      const end = Math.min(audioDuration, parseFloat(trimEndSec) || 0);
      if (end <= start) {
        setAudioError(
          lang === "en"
            ? "End time must be greater than start time."
            : "अंत का समय शुरू के समय से अधिक होना चाहिए।"
        );
        return;
      }

      const sampleRate = audioBufferState.sampleRate;
      const startSample = Math.floor(start * sampleRate);
      const endSample = Math.floor(end * sampleRate);
      const wavBlob = audioBufferToWavBlob(audioBufferState, startSample, endSample);
      const url = URL.createObjectURL(wavBlob);
      setTrimmedWavUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Select Audio File (MP3, WAV, OGG)"
              : "ऑडियो फ़ाइल चुनें (MP3, WAV, OGG)"}
          </label>
          <input type="file" accept="audio/*" onChange={handleAudioUpload} />
        </div>

        {audioDuration > 0 && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {lang === "en"
                ? `Loaded Duration: ${audioDuration.toFixed(2)} seconds`
                : `कुल अवधि: ${audioDuration.toFixed(2)} सेकंड`}
            </p>
            <div className="two-col-inputs">
              <div className="form-group">
                <label>{lang === "en" ? "Start Time (Seconds)" : "शुरू का समय (सेकंड)"}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max={audioDuration}
                  value={trimStartSec}
                  onChange={(e) => setTrimStartSec(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{lang === "en" ? "End Time (Seconds)" : "अंत का समय (सेकंड)"}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={audioDuration}
                  value={trimEndSec}
                  onChange={(e) => setTrimEndSec(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleTrimAudio}>
            {lang === "en" ? "Trim & Export WAV" : "ट्रिम करें और WAV बनाएं"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (trimmedWavUrl) URL.revokeObjectURL(trimmedWavUrl);
              setAudioBufferState(null);
              setAudioDuration(0);
              setTrimmedWavUrl("");
              setAudioError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {audioError && <p className="error-text">{audioError}</p>}

        {trimmedWavUrl && (
          <div className="preview-box">
            <audio controls src={trimmedWavUrl} style={{ width: "100%", marginBottom: "10px" }} />
            <a href={trimmedWavUrl} download="trimmed-audio.wav" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.wav)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "open-graph-generator") {
    const cleanTitle = ogTitle.trim() || "Global Tech Tools — Free Online Utilities";
    const cleanDesc = ogDesc.trim() || "Fast, free client-side tools in English and Hindi.";
    const cleanUrl = ogUrl.trim() || "https://globaltechtools.com/";
    const cleanImage = ogImage.trim();
    const cleanSite = ogSiteName.trim() || "Global Tech Tools";

    const lines = [
      `<meta property="og:type" content="${escapeAttr(ogType)}" />`,
      `<meta property="og:title" content="${escapeAttr(cleanTitle)}" />`,
      `<meta property="og:description" content="${escapeAttr(cleanDesc)}" />`,
      `<meta property="og:url" content="${escapeAttr(cleanUrl)}" />`,
      `<meta property="og:site_name" content="${escapeAttr(cleanSite)}" />`,
    ];
    if (cleanImage) {
      lines.push(`<meta property="og:image" content="${escapeAttr(cleanImage)}" />`);
    }
    lines.push(`<meta name="twitter:card" content="${escapeAttr(twitterCard)}" />`);
    lines.push(`<meta name="twitter:title" content="${escapeAttr(cleanTitle)}" />`);
    lines.push(`<meta name="twitter:description" content="${escapeAttr(cleanDesc)}" />`);
    if (cleanImage) {
      lines.push(`<meta name="twitter:image" content="${escapeAttr(cleanImage)}" />`);
    }

    const ogCode = lines.join("\n");

    const handleResetOg = () => {
      setOgType("website");
      setOgTitle("");
      setOgDesc("");
      setOgUrl("https://globaltechtools.com/");
      setOgImage("https://globaltechtools.com/og-image.png");
      setOgSiteName("Global Tech Tools");
      setTwitterCard("summary_large_image");
    };

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "OG Type" : "OG प्रकार"}</label>
            <select
              className="select-input"
              value={ogType}
              onChange={(e) => setOgType(e.target.value)}
            >
              <option value="website">website</option>
              <option value="article">article</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Twitter / X Card Type" : "Twitter / X कार्ड प्रकार"}</label>
            <select
              className="select-input"
              value={twitterCard}
              onChange={(e) => setTwitterCard(e.target.value)}
            >
              <option value="summary_large_image">summary_large_image</option>
              <option value="summary">summary</option>
            </select>
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Share Title" : "शेयर शीर्षक"}</label>
            <input
              type="text"
              value={ogTitle}
              onChange={(e) => setOgTitle(e.target.value)}
              placeholder={
                lang === "en"
                  ? "e.g., Free Online JSON & CSV Tools"
                  : "जैसे: मुफ़्त ऑनलाइन JSON और CSV टूल्स"
              }
            />
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Site Name" : "साइट का नाम"}</label>
            <input
              type="text"
              value={ogSiteName}
              onChange={(e) => setOgSiteName(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Share Description" : "शेयर विवरण"}</label>
          <textarea
            rows={2}
            value={ogDesc}
            onChange={(e) => setOgDesc(e.target.value)}
            placeholder={
              lang === "en"
                ? "Short summary shown when shared on social apps..."
                : "सोशल मीडिया पर लिंक शेयर करने पर दिखने वाला छोटा विवरण..."
            }
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Canonical Page URL" : "पेज URL"}</label>
            <input type="text" value={ogUrl} onChange={(e) => setOgUrl(e.target.value)} />
          </div>

          <div className="form-group">
            <label>
              {lang === "en" ? "Share Image URL (1200×630 recommended)" : "शेयर इमेज URL"}
            </label>
            <input type="text" value={ogImage} onChange={(e) => setOgImage(e.target.value)} />
          </div>
        </div>

        <div className="serp-preview">
          <div className="serp-url">
            {cleanSite} • {cleanUrl}
          </div>
          <div className="serp-title">{cleanTitle}</div>
          <div className="serp-desc">{cleanDesc}</div>
        </div>

        <div className="form-group" style={{ marginTop: "14px" }}>
          <label>
            {lang === "en" ? "Generated Open Graph & Card Tags" : "तैयार Open Graph टैग"}
          </label>
          <pre className="code-output">{ogCode}</pre>
          <div className="action-row" style={{ marginTop: "8px" }}>
            <WorkspaceToolbar
              copyValue={ogCode}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetOg}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "utm-link-builder") {
    const handleBuildUtm = (e) => {
      e.preventDefault();
      setUtmError("");
      setUtmOutput("");

      const rawUrl = utmBaseUrl.trim();
      if (!rawUrl) {
        setUtmError(
          lang === "en" ? "Please enter a destination URL." : "कृपया डेस्टिनेशन URL लिखें।"
        );
        return;
      }

      const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
      let parsedUrl;
      try {
        parsedUrl = new URL(normalizedUrl);
      } catch {
        setUtmError(
          lang === "en" ? "Please enter a valid website URL." : "कृपया सही वेबसाइट URL लिखें।"
        );
        return;
      }

      if (!utmSource.trim() || !utmMedium.trim() || !utmCampaign.trim()) {
        setUtmError(
          lang === "en"
            ? "Campaign Source, Medium, and Campaign Name are required."
            : "Campaign Source, Medium और Campaign Name भरना ज़रूरी है।"
        );
        return;
      }

      parsedUrl.searchParams.set("utm_source", utmSource.trim());
      parsedUrl.searchParams.set("utm_medium", utmMedium.trim());
      parsedUrl.searchParams.set("utm_campaign", utmCampaign.trim());

      if (utmTerm.trim()) {
        parsedUrl.searchParams.set("utm_term", utmTerm.trim());
      } else {
        parsedUrl.searchParams.delete("utm_term");
      }

      if (utmContent.trim()) {
        parsedUrl.searchParams.set("utm_content", utmContent.trim());
      } else {
        parsedUrl.searchParams.delete("utm_content");
      }

      setUtmOutput(parsedUrl.toString());
    };

    const handleResetUtm = () => {
      setUtmBaseUrl("https://globaltechtools.com/");
      setUtmSource("instagram");
      setUtmMedium("social");
      setUtmCampaign("launch_2026");
      setUtmTerm("");
      setUtmContent("");
      setUtmOutput("");
      setUtmError("");
    };

    return (
      <div>
        <form onSubmit={handleBuildUtm}>
          <div className="form-group">
            <label>{lang === "en" ? "Website URL *" : "वेबसाइट URL *"}</label>
            <input
              type="text"
              value={utmBaseUrl}
              onChange={(e) => setUtmBaseUrl(e.target.value)}
              placeholder="https://globaltechtools.com/tools/pdf-merger"
            />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>
                {lang === "en" ? "Campaign Source (utm_source) *" : "कैंपेन सोर्स (utm_source) *"}
              </label>
              <input
                type="text"
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                placeholder="e.g., instagram, youtube, newsletter"
              />
            </div>

            <div className="form-group">
              <label>
                {lang === "en" ? "Campaign Medium (utm_medium) *" : "कैंपेन मीडियम (utm_medium) *"}
              </label>
              <input
                type="text"
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                placeholder="e.g., social, email, cpc"
              />
            </div>
          </div>

          <div className="form-group">
            <label>
              {lang === "en" ? "Campaign Name (utm_campaign) *" : "कैंपेन नाम (utm_campaign) *"}
            </label>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="e.g., summer_promo, launch_2026"
            />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>
                {lang === "en" ? "Campaign Term (utm_term)" : "कैंपेन टर्म (utm_term - वैकल्पिक)"}
              </label>
              <input
                type="text"
                value={utmTerm}
                onChange={(e) => setUtmTerm(e.target.value)}
                placeholder="Optional keyword"
              />
            </div>

            <div className="form-group">
              <label>
                {lang === "en"
                  ? "Campaign Content (utm_content)"
                  : "कैंपेन कंटेंट (utm_content - वैकल्पिक)"}
              </label>
              <input
                type="text"
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                placeholder="e.g., bio_link, banner_top"
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Build UTM Link" : "UTM लिंक बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={utmOutput}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetUtm}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {utmError && <p className="error-text">{utmError}</p>}

        {utmOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Generated Campaign URL" : "तैयार UTM लिंक"}</label>
            <pre className="code-output" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
              {utmOutput}
            </pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "keyword-density-checker") {
    const rawTokens = kdText
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2);

    const totalTokens = rawTokens.length;
    const freqMap = new Map();
    for (const token of rawTokens) {
      if (STOP_WORDS.has(token)) continue;
      freqMap.set(token, (freqMap.get(token) || 0) + 1);
    }

    const sortedKeywords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const summaryReport = sortedKeywords
      .map(([word, count]) => {
        const pct = totalTokens > 0 ? ((count / totalTokens) * 100).toFixed(2) : "0.00";
        return `${word}: ${count} (${pct}%)`;
      })
      .join("\n");

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Article or Draft Text" : "लेख या ड्राफ्ट टेक्स्ट"}</label>
          <textarea
            rows={6}
            value={kdText}
            onChange={(e) => setKdText(e.target.value)}
            placeholder={
              lang === "en"
                ? "Paste your article or paragraph here to check keyword frequency..."
                : "कीवर्ड डेंसिटी जांचने के लिए यहाँ अपना लेख पेस्ट करें..."
            }
          />
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{totalTokens}</strong>
            <span>{lang === "en" ? "Total Words (2+ chars)" : "कुल शब्द (2+ अक्षर)"}</span>
          </div>
          <div className="stat-box">
            <strong>{freqMap.size}</strong>
            <span>{lang === "en" ? "Unique Keywords" : "यूनिक कीवर्ड्स"}</span>
          </div>
        </div>

        {sortedKeywords.length > 0 && (
          <div className="form-group" style={{ marginTop: "12px" }}>
            <label>
              {lang === "en"
                ? "Top Keywords (Count & Density %)"
                : "प्रमुख कीवर्ड्स (गिनती व प्रतिशत %)"}
            </label>
            <pre className="code-output">{summaryReport}</pre>
          </div>
        )}

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={summaryReport}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setKdText("")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "url-slug-generator") {
    const cleanWords = slugSource
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .filter((w) => (!removeStopWords ? true : !STOP_WORDS.has(w)));

    const generatedSlug = cleanWords.join(slugSeparator);

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Article Title or Heading" : "लेख शीर्षक या हेडिंग"}</label>
          <input
            type="text"
            value={slugSource}
            onChange={(e) => setSlugSource(e.target.value)}
            placeholder={
              lang === "en"
                ? "e.g., 10 Free Online PDF & Image Tools for 2026"
                : "जैसे: 10 Free Online PDF & Image Tools for 2026"
            }
          />
        </div>

        <div className="action-row" style={{ marginBottom: "12px" }}>
          <label className="checkbox-label">
            <input
              type="radio"
              name="slugSep"
              checked={slugSeparator === "-"}
              onChange={() => setSlugSeparator("-")}
            />
            <span>{lang === "en" ? "Hyphen (-)" : "हाइफ़न (-)"}</span>
          </label>
          <label className="checkbox-label">
            <input
              type="radio"
              name="slugSep"
              checked={slugSeparator === "_"}
              onChange={() => setSlugSeparator("_")}
            />
            <span>{lang === "en" ? "Underscore (_)" : "अंडरस्कोर (_)"}</span>
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={removeStopWords}
              onChange={(e) => setRemoveStopWords(e.target.checked)}
            />
            <span>
              {lang === "en"
                ? "Remove common English stop words"
                : "सामान्य अंग्रेज़ी स्टॉप-वर्ड हटाएं"}
            </span>
          </label>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Generated URL Slug" : "तैयार URL स्लग"}</label>
          <pre className="code-output">{generatedSlug || "your-clean-url-slug"}</pre>
        </div>

        <div className="action-row">
          <WorkspaceToolbar
            copyValue={generatedSlug}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setSlugSource("");
              setSlugSeparator("-");
              setRemoveStopWords(false);
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "meta-tag-preview") {
    const cleanSlug = seoSlug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const metaSnippet = `<title>${seoTitle || "Page Title"}</title>\n<meta name="description" content="${(
      seoDesc || "Page description"
    ).replace(/"/g, "&quot;")}" />`;

    const handleResetMeta = () => {
      setSeoTitle("");
      setSeoDesc("");
      setSeoSlug("online-tools");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Page URL Slug" : "पेज URL स्लग"}</label>
          <input
            type="text"
            value={seoSlug}
            onChange={(e) => setSeoSlug(e.target.value)}
            placeholder="online-tools"
          />
        </div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? `SEO Title (${seoTitle.length}/60 chars recommended)`
              : `SEO टाइटल (${seoTitle.length}/60 अक्षर सुझावित)`}
          </label>
          <input
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            placeholder={
              lang === "en"
                ? "Smart, Fast & Free Online Tools — Global Tech Tools"
                : "तेज़ और आसान ऑनलाइन टूल्स — Global Tech Tools"
            }
          />
        </div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? `Meta Description (${seoDesc.length}/160 chars recommended)`
              : `मेटा विवरण (${seoDesc.length}/160 अक्षर सुझावित)`}
          </label>
          <textarea
            rows={3}
            value={seoDesc}
            onChange={(e) => setSeoDesc(e.target.value)}
            placeholder={
              lang === "en"
                ? "Use free PDF, Image, Text, Developer, and SEO tools in English and Hindi."
                : "अंग्रेज़ी और हिंदी में मुफ़्त PDF, इमेज, टेक्स्ट, डेवलपर और SEO टूल्स उपयोग करें।"
            }
          />
        </div>

        <div className="serp-preview">
          <div className="serp-url">https://globaltechtools.com/{cleanSlug || "page"}</div>
          <div className="serp-title">
            {seoTitle ||
              (lang === "en" ? "Your SEO Title Appears Here" : "आपका SEO टाइटल यहाँ दिखेगा")}
          </div>
          <div className="serp-desc">
            {seoDesc ||
              (lang === "en"
                ? "Your meta description snippet preview appears here."
                : "यहाँ सर्च परिणाम का मेटा विवरण दिखाई देगा।")}
          </div>
        </div>

        <div className="form-group" style={{ marginTop: "14px" }}>
          <label>{lang === "en" ? "HTML Meta Tags" : "HTML मेटा टैग"}</label>
          <pre className="code-output">{metaSnippet}</pre>
          <div className="action-row" style={{ marginTop: "8px" }}>
            <WorkspaceToolbar
              copyValue={metaSnippet}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetMeta}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "audio-bitrate-guide") {
    const bitrateOptions =
      mediaType === "video"
        ? {
            "720p30": { label: "720p HD (30 fps)", kbps: 3500, codec: "H.264 / MP4" },
            "1080p30": { label: "1080p Full HD (30 fps)", kbps: 6000, codec: "H.264 / MP4" },
            "1080p60": { label: "1080p Full HD (60 fps)", kbps: 9000, codec: "H.264 / MP4" },
            "4k30": { label: "4K UHD (30 fps)", kbps: 20000, codec: "H.264 / HEVC" },
          }
        : {
            voice: { label: "Voice / Podcast (Mono)", kbps: 96, codec: "AAC / MP3" },
            standard: { label: "Standard Music (Stereo)", kbps: 192, codec: "AAC / MP3" },
            high: { label: "High Quality Music (Stereo)", kbps: 320, codec: "MP3 / AAC" },
          };

    const current = bitrateOptions[mediaPreset] || Object.values(bitrateOptions)[0];
    const mbPerMinute = ((current.kbps * 60) / 8 / 1024).toFixed(2);

    const handleTypeChange = (nextType) => {
      setMediaType(nextType);
      setMediaPreset(nextType === "video" ? "1080p30" : "standard");
    };

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Media Type" : "मीडिया प्रकार"}</label>
            <select
              className="select-input"
              value={mediaType}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="video">{lang === "en" ? "Video" : "वीडियो"}</option>
              <option value="audio">{lang === "en" ? "Audio" : "ऑडियो"}</option>
            </select>
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Resolution / Quality" : "रेज़ोल्यूशन / क्वालिटी"}</label>
            <select
              className="select-input"
              value={mediaPreset}
              onChange={(e) => setMediaPreset(e.target.value)}
            >
              {Object.entries(bitrateOptions).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{current.kbps} kbps</strong>
            <span>{lang === "en" ? "Recommended Bitrate" : "सुझावित बिटरेट"}</span>
          </div>
          <div className="stat-box">
            <strong>~{mbPerMinute} MB/min</strong>
            <span>{lang === "en" ? "Est. Size / Minute" : "अनुमानित साइज़ / मिनट"}</span>
          </div>
          <div className="stat-box">
            <strong>{current.codec}</strong>
            <span>{lang === "en" ? "Common Format" : "सामान्य फ़ॉर्मेट"}</span>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === "ai-prompt-helper") {
    const handleBuildPrompt = (e) => {
      e.preventDefault();
      const task =
        promptTask.trim() ||
        (lang === "en" ? "Explain the topic clearly." : "विषय को स्पष्ट रूप से समझाएं।");
      const context =
        promptContext.trim() ||
        (lang === "en"
          ? "General audience, practical examples."
          : "सामान्य पाठक, व्यावहारिक उदाहरण।");

      const promptText =
        lang === "en"
          ? `Role: ${promptRole}\nTask: ${task}\nContext: ${context}\nOutput Format: ${promptFormat}\nConstraints: Keep the answer accurate, structured, and easy to follow.`
          : `भूमिका (Role): ${promptRole}\nकार्य (Task): ${task}\nसंदर्भ (Context): ${context}\nआउटपुट फ़ॉर्मेट: ${promptFormat}\nनियम: उत्तर सटीक, क्रमबद्ध और आसान भाषा में दें।`;

      setBuiltPrompt(promptText);
    };

    const handleResetPrompt = () => {
      setPromptRole("Helpful technical assistant");
      setPromptTask("");
      setPromptContext("");
      setPromptFormat("Clear bullet points with examples");
      setBuiltPrompt("");
    };

    return (
      <div>
        <form onSubmit={handleBuildPrompt}>
          <div className="form-group">
            <label>{lang === "en" ? "AI Role" : "AI की भूमिका (Role)"}</label>
            <input
              type="text"
              value={promptRole}
              onChange={(e) => setPromptRole(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Main Task / Goal" : "मुख्य काम / लक्ष्य"}</label>
            <textarea
              rows={3}
              value={promptTask}
              onChange={(e) => setPromptTask(e.target.value)}
              placeholder={
                lang === "en"
                  ? "e.g., Write a beginner-friendly guide on REST APIs"
                  : "जैसे: REST API पर शुरुआती लोगों के लिए आसान गाइड लिखें"
              }
            />
          </div>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Context / Audience" : "संदर्भ / पाठक"}</label>
              <input
                type="text"
                value={promptContext}
                onChange={(e) => setPromptContext(e.target.value)}
                placeholder={lang === "en" ? "e.g., College students" : "जैसे: कॉलेज छात्र"}
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Output Format" : "आउटपुट फ़ॉर्मेट"}</label>
              <input
                type="text"
                value={promptFormat}
                onChange={(e) => setPromptFormat(e.target.value)}
              />
            </div>
          </div>
          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Build Prompt" : "प्रॉम्प्ट तैयार करें"}
            </button>
            <WorkspaceToolbar
              copyValue={builtPrompt}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetPrompt}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {builtPrompt && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Structured Prompt" : "तैयार प्रॉम्प्ट"}</label>
            <pre className="code-output">{builtPrompt}</pre>
          </div>
        )}
      </div>
    );
  }

  return null;
}