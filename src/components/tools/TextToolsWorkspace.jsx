import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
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

export default function TextToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const [input, setInput] = useState("");
  const [findTerm, setFindTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [mode, setMode] = useState("analyze");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const toolId = String(tool?.id || "").toLowerCase();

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
    if (!input) return "";

    if (mode === "upper" || toolId.includes("upper")) {
      return input.toUpperCase();
    }
    if (mode === "lower" || toolId.includes("lower")) {
      return input.toLowerCase();
    }
    if (mode === "title" || toolId.includes("title")) {
      return toTitleCase(input);
    }
    if (mode === "slug" || toolId.includes("slug")) {
      return toSlug(input);
    }
    if (mode === "reverse" || toolId.includes("reverse")) {
      return [...input].reverse().join("");
    }
    if (mode === "dedupe" || toolId.includes("duplicate") || toolId.includes("dedupe")) {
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
    if (mode === "sort-asc" || toolId.includes("sort")) {
      return input
        .split(/\r?\n/)
        .sort((a, b) => a.localeCompare(b))
        .join("\n");
    }
    if (mode === "clean-spaces" || toolId.includes("whitespace") || toolId.includes("clean")) {
      return input
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    }
    if (mode === "replace" || toolId.includes("replace")) {
      if (!findTerm) return input;
      try {
        const escaped = findTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return input.replace(new RegExp(escaped, "g"), replaceTerm);
      } catch {
        return input.split(findTerm).join(replaceTerm);
      }
    }

    return input;
  }, [input, mode, toolId, findTerm, replaceTerm]);

  const handleRun = (selectedMode) => {
    setErrorMsg("");
    setStatusMsg("");
    if (!input.trim()) {
      setErrorMsg(
        isHi ? "कृपया पहले टेक्स्ट दर्ज करें।" : "Please enter some text first."
      );
      return;
    }
    if (selectedMode) {
      setMode(selectedMode);
    }
    setStatusMsg(
      isHi ? "टेक्स्ट सफलतापूर्वक प्रोसेस हो गया।" : "Text processed successfully."
    );
  };

  const handleReset = () => {
    setInput("");
    setFindTerm("");
    setReplaceTerm("");
    setMode("analyze");
    setStatusMsg("");
    setErrorMsg("");
  };

  return (
    <div>
      <div className="form-group">
        <label htmlFor="text-tool-input">
          {isHi ? "इनपुट टेक्स्ट" : "Input Text"}
        </label>
        <textarea
          id="text-tool-input"
          rows={6}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder={
            isHi
              ? "यहाँ अपना टेक्स्ट पेस्ट या टाइप करें..."
              : "Paste or type your text here..."
          }
        />
      </div>

      <div className="two-col-inputs" style={{ marginBottom: "14px" }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="text-find-input">
            {isHi ? "खोजें (Find & Replace के लिए)" : "Find (for Find & Replace)"}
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
          <label htmlFor="text-replace-input">
            {isHi ? "बदलें (Replace)" : "Replace With"}
          </label>
          <input
            id="text-replace-input"
            type="text"
            value={replaceTerm}
            onChange={(e) => setReplaceTerm(e.target.value)}
            placeholder={isHi ? "नया टेक्स्ट" : "Replacement text"}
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
        <button type="button" className="clear-btn" onClick={() => handleRun("clean-spaces")}>
          {isHi ? "स्पेस साफ़ करें" : "Clean Spaces"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("dedupe")}>
          {isHi ? "डुप्लिकेट लाइन हटाएं" : "Remove Duplicate Lines"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("sort-asc")}>
          {isHi ? "सॉर्ट (A–Z)" : "Sort Lines"}
        </button>
        <button type="button" className="clear-btn" onClick={() => handleRun("replace")}>
          {isHi ? "बदलें" : "Replace"}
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
            <textarea
              id="text-tool-output"
              rows={5}
              readOnly
              value={outputText}
            />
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