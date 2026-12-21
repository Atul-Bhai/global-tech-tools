import { useEffect, useMemo, useState } from "react";
import { Sparkles, Volume2 } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function toSlug(input) {
  return String(input || "")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toTitleCase(input) {
  return String(input || "").replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
}

function detectTextMode(toolId) {
  const id = String(toolId || "").toLowerCase();
  if (id.includes("upper")) return "upper";
  if (id.includes("lower")) return "lower";
  if (id.includes("title")) return "title";
  if (id.includes("slug")) return "slug";
  if (id.includes("reverse")) return "reverse";
  if (id.includes("duplicate") || id.includes("dedupe")) return "dedupe";
  if (id.includes("sort")) return "sort-asc";
  if (id.includes("invisible") || id.includes("whitespace") || id.includes("clean")) return "clean-spaces";
  if (id.includes("replace")) return "replace";
  if (id.includes("prefix") || id.includes("suffix")) return "prefix-suffix";
  if (id.includes("frequency")) return "frequency";
  if (id.includes("palindrome")) return "palindrome";
  if (id.includes("lorem") || id.includes("placeholder")) return "lorem";
  return "analyze";
}

export default function TextToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();

  const [input, setInput] = useState("");
  const [findTerm, setFindTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [prefixText, setPrefixText] = useState("");
  const [suffixText, setSuffixText] = useState("");
  const [mode, setMode] = useState(() => detectTextMode(toolId));
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setMode(detectTextMode(toolId));
    setStatusMsg("");
    setErrorMsg("");
  }, [toolId]);

  const stats = useMemo(() => {
    const trimmed = input.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = input.length;
    const charsNoSpace = input.replace(/\s+/g, "").length;
    const lines = input ? input.split(/\r?\n/).length : 0;
    const sentences = trimmed
      ? trimmed.split(/[.!?।]+/).map((s) => s.trim()).filter(Boolean).length
      : 0;
    const readingMinutes = Math.max(1, Math.ceil(words / 200));
    return { words, chars, charsNoSpace, lines, sentences, readingMinutes };
  }, [input]);

  const outputText = useMemo(() => {
    if (mode === "lorem") {
      return isHi
        ? "Global Tech Tools ब्राउज़र में तेज़, सुरक्षित और मुफ़्त ऑनलाइन यूटिलिटीज़ प्रदान करता है। आप टेक्स्ट, JSON, QR कोड, इमेज और कैलकुलेटर आसानी से उपयोग कर सकते हैं।"
        : "Global Tech Tools provides fast, free browser utilities for everyday work. Format JSON, generate QR codes, inspect text stats, and run calculators locally.";
    }

    if (!input) return "";

    if (mode === "upper") return input.toUpperCase();
    if (mode === "lower") return input.toLowerCase();
    if (mode === "title") return toTitleCase(input);
    if (mode === "slug") return toSlug(input);
    if (mode === "reverse") return [...input].reverse().join("");

    if (mode === "dedupe") {
      const seen = new Set();
      return input
        .split(/\r?\n/)
        .filter((line) => {
          if (seen.has(line)) return false;
          seen.add(line);
          return true;
        })
        .join("\n");
    }

    if (mode === "sort-asc") {
      return input
        .split(/\r?\n/)
        .sort((a, b) => a.localeCompare(b))
        .join("\n");
    }

    if (mode === "clean-spaces") {
      return input
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }

    if (mode === "prefix-suffix") {
      return input
        .split(/\r?\n/)
        .map((line) => `${prefixText}${line}${suffixText}`)
        .join("\n");
    }

    if (mode === "frequency") {
      const counts = new Map();
      const tokens = input.toLowerCase().match(/[\p{L}\p{N}_-]+/gu) || [];
      tokens.forEach((tok) => counts.set(tok, (counts.get(tok) || 0) + 1));
      return Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([word, count]) => `${word}: ${count}`)
        .join("\n");
    }

    if (mode === "palindrome") {
      const clean = input.toLowerCase().replace(/[\s\p{P}]/gu, "");
      const rev = [...clean].reverse().join("");
      const isPal = clean.length > 0 && clean === rev;
      return isHi
        ? `पैलिंड्रोम: ${isPal ? "हाँ" : "नहीं"}\nसाफ़ टेक्स्ट: ${clean}`
        : `Palindrome: ${isPal ? "Yes" : "No"}\nNormalized: ${clean}`;
    }

    if (mode === "replace") {
      if (!findTerm) return input;
      try {
        const escaped = findTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return input.replace(new RegExp(escaped, "g"), replaceTerm);
      } catch {
        return input.split(findTerm).join(replaceTerm);
      }
    }

    return input;
  }, [input, mode, findTerm, replaceTerm, prefixText, suffixText, isHi]);

  const handleRun = (selectedMode) => {
    setErrorMsg("");
    setStatusMsg("");
    if (selectedMode) {
      setMode(selectedMode);
    }
    if (selectedMode !== "lorem" && !input.trim()) {
      setErrorMsg(isHi ? "कृपया पहले टेक्स्ट दर्ज करें।" : "Please enter some text first.");
      return;
    }
    setStatusMsg(isHi ? "टेक्स्ट सफलतापूर्वक प्रोसेस हो गया।" : "Text processed successfully.");
  };

  const handleSpeak = () => {
    setErrorMsg("");
    setStatusMsg("");
    const textToRead = (outputText || input || "").trim();
    if (!textToRead) {
      setErrorMsg(isHi ? "पढ़ने के लिए टेक्स्ट दर्ज करें।" : "Enter text to read aloud.");
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setErrorMsg(
        isHi ? "इस ब्राउज़र में Speech Synthesis उपलब्ध नहीं है।" : "Speech Synthesis is not supported in this browser."
      );
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToRead);
    utter.lang = isHi ? "hi-IN" : "en-US";
    window.speechSynthesis.speak(utter);
    setStatusMsg(isHi ? "टेक्स्ट पढ़ा जा रहा है।" : "Reading text aloud.");
  };

  const handleReset = () => {
    setInput("");
    setFindTerm("");
    setReplaceTerm("");
    setPrefixText("");
    setSuffixText("");
    setMode(detectTextMode(toolId));
    setStatusMsg("");
    setErrorMsg("");
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div>
      <div className="form-group">
        <label htmlFor="text-tool-input">{isHi ? "इनपुट टेक्स्ट" : "Input Text"}</label>
        <textarea
          id="text-tool-input"
          rows={6}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder={
            isHi ? "यहाँ अपना टेक्स्ट पेस्ट या टाइप करें..." : "Paste or type your text here..."
          }
        />
      </div>

      <div className="two-col-inputs" style={{ marginBottom: "14px" }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="text-find-input">
            {isHi ? "खोजें (Find & Replace)" : "Find (Find & Replace)"}
          </label>
          <input
            id="text-find-input"
            type="text"
            value={findTerm}
            onChange={(e) => setFindTerm(e.target.value)}
            placeholder={isHi ? "खोजने वाला शब्द" : "Text to find"}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="text-replace-input">{isHi ? "बदलें (Replace)" : "Replace With"}</label>
          <input
            id="text-replace-input"
            type="text"
            value={replaceTerm}
            onChange={(e) => setReplaceTerm(e.target.value)}
            placeholder={isHi ? "नया टेक्स्ट" : "Replacement text"}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="text-prefix-input">{isHi ? "प्रीफ़िक्स (हर लाइन)" : "Line Prefix"}</label>
          <input
            id="text-prefix-input"
            type="text"
            value={prefixText}
            onChange={(e) => setPrefixText(e.target.value)}
            placeholder="- "
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="text-suffix-input">{isHi ? "सफ़िक्स (हर लाइन)" : "Line Suffix"}</label>
          <input
            id="text-suffix-input"
            type="text"
            value={suffixText}
            onChange={(e) => setSuffixText(e.target.value)}
            placeholder=""
          />
        </div>
      </div>

      <div className="action-row" style={{ marginBottom: "16px" }}>
        <button type="button" className="submit-btn" onClick={() => handleRun("analyze")}>
          <Sparkles size={15} />
          <span>{isHi ? "विश्लेषण करें" : "Analyze"}</span>
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("upper")}>
          UPPERCASE
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("lower")}>
          lowercase
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("title")}>
          Title Case
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("slug")}>
          Slug
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("reverse")}>
          {isHi ? "उल्टा करें" : "Reverse"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("clean-spaces")}>
          {isHi ? "स्पेस व छिपे अक्षर साफ़" : "Clean Text"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("dedupe")}>
          {isHi ? "डुप्लिकेट हटाएं" : "Dedupe Lines"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("sort-asc")}>
          {isHi ? "सॉर्ट (A–Z)" : "Sort Lines"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("prefix-suffix")}>
          {isHi ? "प्रीफ़िक्स/सफ़िक्स" : "Prefix/Suffix"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("frequency")}>
          {isHi ? "शब्द आवृत्ति" : "Word Frequency"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("palindrome")}>
          Palindrome
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("lorem")}>
          Sample Text
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("replace")}>
          {isHi ? "बदलें" : "Replace"}
        </button>
        <button type="button" className="clear-btn" onClick={handleSpeak}>
          <Volume2 size={15} />
          <span>{isHi ? "सुनें" : "Read Aloud"}</span>
        </button>
      </div>

      <div className="stats-grid" aria-label={isHi ? "टेक्स्ट आंकड़े" : "Text Statistics"}>
        <div className="stat-box">
          <strong>{stats.words}</strong>
          <span>{isHi ? "शब्द (Words)" : "Words"}</span>
        </div>
        <div className="stat-box">
          <strong>{stats.chars}</strong>
          <span>{isHi ? "अक्षर (Characters)" : "Characters"}</span>
        </div>
        <div className="stat-box">
          <strong>{stats.charsNoSpace}</strong>
          <span>{isHi ? "बिना स्पेस अक्षर" : "Chars (No Spaces)"}</span>
        </div>
        <div className="stat-box">
          <strong>{stats.sentences}</strong>
          <span>{isHi ? "वाक्य (Sentences)" : "Sentences"}</span>
        </div>
        <div className="stat-box">
          <strong>{stats.lines}</strong>
          <span>{isHi ? "पंक्तियां (Lines)" : "Lines"}</span>
        </div>
        <div className="stat-box">
          <strong>~{stats.readingMinutes}m</strong>
          <span>{isHi ? "पढ़ने का समय" : "Read Time"}</span>
        </div>
      </div>

      {outputText && (
        <div style={{ marginTop: "18px" }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="text-tool-output">
              {isHi ? "परिणाम (Output)" : "Processed Output"}
            </label>
            <textarea id="text-tool-output" rows={5} readOnly value={outputText} />
          </div>
        </div>
      )}

      <WorkspaceToolbar
        lang={lang}
        copyTextValue={outputText || input}
        downloadName={`${tool?.id || "text-output"}.txt`}
        onReset={handleReset}
      />

      {errorMsg && (
        <div className="error-text" role="alert">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="form-status" role="status">
          {statusMsg}
        </div>
      )}
    </div>
  );
}