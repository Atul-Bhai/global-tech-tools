import { useMemo, useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";

const LOREM_PARAGRAPHS = [
  "Global Tech Tools helps students, creators, and developers complete everyday browser tasks quickly without installing heavy software.",
  "Clean formatting, instant calculations, and bilingual support make routine text, code, and media preparation effortless.",
  "All client-side utilities run directly in your browser session with clear validation and instant copy support.",
];

export default function TextToolsWorkspace({ toolId, lang = "en", text, copied, onCopy }) {
  const isHi = lang === "hi";
  const [inputText, setInputText] = useState("");
  const [secondaryText, setSecondaryText] = useState("");
  const [findTerm, setFindTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [caseMode, setCaseMode] = useState("upper");
  const [paragraphCount, setParagraphCount] = useState(2);
  const [prefix, setPrefix] = useState("- ");
  const [suffix, setSuffix] = useState("");
  const [error, setError] = useState("");

  const copyLabel = copied
    ? text?.copiedLabel || (isHi ? "कॉपी हो गया" : "Copied")
    : text?.copyLabel || (isHi ? "कॉपी करें" : "Copy");
  const resetLabel = text?.resetLabel || (isHi ? "रीसेट करें" : "Reset");

  const handleReset = () => {
    setInputText("");
    setSecondaryText("");
    setFindTerm("");
    setReplaceTerm("");
    setCaseMode("upper");
    setParagraphCount(2);
    setPrefix("- ");
    setSuffix("");
    setError("");
  };

  const stats = useMemo(() => {
    const trimmed = inputText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = inputText.length;
    const charsNoSpace = inputText.replace(/\s+/g, "").length;
    const lines = inputText ? inputText.split(/\r?\n/).length : 0;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const readMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
    return { words, chars, charsNoSpace, lines, sentences, readMinutes };
  }, [inputText]);

  const computedOutput = useMemo(() => {
    setError("");

    switch (toolId) {
      case "word-counter":
        return inputText;

      case "text-case-converter": {
        if (!inputText) return "";
        if (caseMode === "upper") return inputText.toUpperCase();
        if (caseMode === "lower") return inputText.toLowerCase();
        if (caseMode === "title") {
          return inputText.replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
        }
        return inputText.charAt(0).toUpperCase() + inputText.slice(1);
      }

      case "duplicate-line-remover": {
        if (!inputText) return "";
        const seen = new Set();
        return inputText
          .split(/\r?\n/)
          .filter((line) => {
            const key = line;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .join("\n");
      }

      case "text-find-replace": {
        if (!inputText) return "";
        if (!findTerm) return inputText;
        return inputText.split(findTerm).join(replaceTerm);
      }

      case "text-diff-checker": {
        const aLines = inputText.split(/\r?\n/);
        const bLines = secondaryText.split(/\r?\n/);
        const maxLen = Math.max(aLines.length, bLines.length);
        const diffs = [];
        for (let i = 0; i < maxLen; i += 1) {
          const left = aLines[i] ?? "";
          const right = bLines[i] ?? "";
          if (left !== right) {
            diffs.push(`Line ${i + 1}:\n- ${left}\n+ ${right}`);
          }
        }
        return diffs.length > 0
          ? diffs.join("\n\n")
          : isHi
          ? "दोनों टेक्स्ट में कोई अंतर नहीं मिला।"
          : "No differences found between the two texts.";
      }

      case "lorem-ipsum-generator": {
        const count = Math.min(10, Math.max(1, Number(paragraphCount) || 1));
        return Array.from({ length: count }, (_, i) => LOREM_PARAGRAPHS[i % LOREM_PARAGRAPHS.length]).join(
          "\n\n"
        );
      }

      case "invisible-char-cleaner": {
        return inputText.replace(/[\u200B-\u200D\uFEFF]/g, "");
      }

      case "word-frequency-counter": {
        const tokens = inputText
          .toLowerCase()
          .match(/[\p{L}\p{N}_-]+/gu) || [];
        const freq = new Map();
        for (const tok of tokens) {
          freq.set(tok, (freq.get(tok) || 0) + 1);
        }
        return Array.from(freq.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([w, c]) => `${w}: ${c}`)
          .join("\n");
      }

      case "text-reverser-upside": {
        return inputText.split("").reverse().join("");
      }

      case "prefix-suffix-lines": {
        if (!inputText) return "";
        return inputText
          .split(/\r?\n/)
          .map((line) => `${prefix}${line}${suffix}`)
          .join("\n");
      }

      default:
        return inputText;
    }
  }, [toolId, inputText, secondaryText, findTerm, replaceTerm, caseMode, paragraphCount, prefix, suffix, isHi]);

  const handleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError(
        isHi
          ? "यह ब्राउज़र Text-to-Speech सपोर्ट नहीं करता।"
          : "Speech synthesis is not supported in this browser."
      );
      return;
    }
    if (!inputText.trim()) {
      setError(isHi ? "कृपया पढ़ने के लिए कुछ टेक्स्ट लिखें।" : "Please enter text to read aloud.");
      return;
    }
    setError("");
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(inputText);
    utter.lang = isHi ? "hi-IN" : "en-US";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div>
      {toolId === "lorem-ipsum-generator" ? (
        <div className="form-group">
          <label>{isHi ? "पैराग्राफ़ संख्या (1–10)" : "Number of Paragraphs (1–10)"}</label>
          <input
            type="number"
            min={1}
            max={10}
            value={paragraphCount}
            onChange={(e) => setParagraphCount(e.target.value)}
          />
        </div>
      ) : (
        <div className="form-group">
          <label>{isHi ? "इनपुट टेक्स्ट" : "Input Text"}</label>
          <textarea
            rows={5}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isHi ? "यहाँ अपना टेक्स्ट पेस्ट या टाइप करें..." : "Paste or type your text here..."
            }
          />
        </div>
      )}

      {toolId === "text-diff-checker" && (
        <div className="form-group">
          <label>{isHi ? "तुलना करने के लिए दूसरा टेक्स्ट" : "Comparison Text"}</label>
          <textarea
            rows={5}
            value={secondaryText}
            onChange={(e) => setSecondaryText(e.target.value)}
            placeholder={isHi ? "दूसरा टेक्स्ट यहाँ डालें..." : "Paste second text to compare..."}
          />
        </div>
      )}

      {toolId === "text-case-converter" && (
        <div className="form-group">
          <label>{isHi ? "केस चुनें" : "Select Case"}</label>
          <select
            className="select-input"
            value={caseMode}
            onChange={(e) => setCaseMode(e.target.value)}
          >
            <option value="upper">UPPERCASE</option>
            <option value="lower">lowercase</option>
            <option value="title">Title Case</option>
            <option value="sentence">Sentence case</option>
          </select>
        </div>
      )}

      {toolId === "text-find-replace" && (
        <div className="two-col-inputs form-group">
          <div>
            <label>{isHi ? "खोजें (Find)" : "Find"}</label>
            <input
              type="text"
              value={findTerm}
              onChange={(e) => setFindTerm(e.target.value)}
              placeholder={isHi ? "खोजने वाला शब्द" : "Text to find"}
            />
          </div>
          <div>
            <label>{isHi ? "बदलें (Replace With)" : "Replace With"}</label>
            <input
              type="text"
              value={replaceTerm}
              onChange={(e) => setReplaceTerm(e.target.value)}
              placeholder={isHi ? "नया टेक्स्ट" : "Replacement text"}
            />
          </div>
        </div>
      )}

      {toolId === "prefix-suffix-lines" && (
        <div className="two-col-inputs form-group">
          <div>
            <label>{isHi ? "शुरुआत में जोड़ें (Prefix)" : "Prefix"}</label>
            <input type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} />
          </div>
          <div>
            <label>{isHi ? "अंत में जोड़ें (Suffix)" : "Suffix"}</label>
            <input type="text" value={suffix} onChange={(e) => setSuffix(e.target.value)} />
          </div>
        </div>
      )}

      <div className="action-row" style={{ marginBottom: "16px" }}>
        {toolId === "text-to-speech-reader" && (
          <button type="button" className="submit-btn" onClick={handleSpeak}>
            {isHi ? "सुनें (Read Aloud)" : "Read Aloud"}
          </button>
        )}

        {computedOutput && toolId !== "text-to-speech-reader" && (
          <button type="button" className="submit-btn" onClick={() => onCopy?.(computedOutput)}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copyLabel}</span>
          </button>
        )}

        <button type="button" className="clear-btn" onClick={handleReset}>
          <RotateCcw size={16} />
          <span>{resetLabel}</span>
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {(toolId === "word-counter" || toolId === "readability-checker") && (
        <div className="stats-grid">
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
            <span>{isHi ? "बिना स्पेस अक्षर" : "No-Space Chars"}</span>
          </div>
          <div className="stat-box">
            <strong>{stats.sentences}</strong>
            <span>{isHi ? "वाक्य (Sentences)" : "Sentences"}</span>
          </div>
          <div className="stat-box">
            <strong>~{stats.readMinutes} min</strong>
            <span>{isHi ? "पढ़ने का समय" : "Reading Time"}</span>
          </div>
        </div>
      )}

      {toolId !== "word-counter" && toolId !== "text-to-speech-reader" && (
        <div className="form-group" style={{ marginTop: "14px" }}>
          <label>{isHi ? "परिणाम (Output)" : "Output"}</label>
          <pre className="code-output">{computedOutput || (isHi ? "परिणाम यहाँ दिखेगा।" : "Output will appear here.")}</pre>
        </div>
      )}
    </div>
  );
}