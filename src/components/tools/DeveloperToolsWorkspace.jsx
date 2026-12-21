import { useEffect, useState } from "react";
import { Braces, Code2, Hash, KeyRound, Sparkles } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function generateUuidV4() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function generatePassword(length = 16, includeSymbols = true) {
  const safeLen = Math.min(64, Math.max(6, Number(length) || 16));
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const symbols = "!@#$%^&*()-_=+[]{}";
  const pool = upper + lower + digits + (includeSymbols ? symbols : "");

  const arr = new Uint32Array(safeLen);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < safeLen; i += 1) {
      arr[i] = Math.floor(Math.random() * 0xffffffff);
    }
  }

  let out = "";
  for (let i = 0; i < safeLen; i += 1) {
    out += pool[arr[i] % pool.length];
  }
  return out;
}

async function computeHash(algorithm, text) {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Web Crypto API is unavailable in this browser context.");
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function decodeBase64Utf8(b64) {
  const clean = b64.trim().replace(/-/g, "+").replace(/_/g, "/");
  const padded = clean + "=".repeat((4 - (clean.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function csvToJsonText(csv) {
  const lines = csv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) throw new Error("Provide header and at least one row.");
  const headers = lines[0].split(",").map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    return headers.reduce((acc, key, idx) => {
      acc[key || `col_${idx + 1}`] = cols[idx] ?? "";
      return acc;
    }, {});
  });
  return JSON.stringify(rows, null, 2);
}

function jsonToCsvText(jsonStr) {
  const data = JSON.parse(jsonStr);
  const list = Array.isArray(data) ? data : [data];
  if (!list.length) return "";
  const headers = Array.from(
    list.reduce((set, row) => {
      if (row && typeof row === "object") {
        Object.keys(row).forEach((k) => set.add(k));
      }
      return set;
    }, new Set())
  );
  const escapeCsv = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(escapeCsv).join(",")];
  list.forEach((row) => {
    lines.push(headers.map((h) => escapeCsv(row?.[h])).join(","));
  });
  return lines.join("\n");
}

function decodeJwtText(token) {
  const parts = String(token || "").trim().split(".");
  if (parts.length < 2) throw new Error("JWT must have header.payload.signature parts.");
  const header = JSON.parse(decodeBase64Utf8(parts[0]));
  const payload = JSON.parse(decodeBase64Utf8(parts[1]));
  return JSON.stringify({ header, payload }, null, 2);
}

function encodeHtmlEntities(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(str) {
  const el = document.createElement("textarea");
  el.innerHTML = String(str);
  return el.value;
}

function getDefaultInputForTool(toolId) {
  const id = String(toolId || "").toLowerCase();
  if (id.includes("csv-to-json")) return "name,role\nAtul,Developer\nPriya,Designer";
  if (id.includes("json-to-csv")) return '[{"name":"Atul","role":"Developer"}]';
  if (id.includes("jwt")) return "eyJhbGciOiJub25lIn0.eyJzdWIiOiIxMjMiLCJuYW1lIjoiQXR1bCJ9.";
  if (id.includes("timestamp")) return String(Math.floor(Date.now() / 1000));
  if (id.includes("css-minifier")) return ".card {\n  padding: 16px;\n  margin: 0;\n}";
  return '{\n  "platform": "Global Tech Tools",\n  "active": true\n}';
}

export default function DeveloperToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();

  const [input, setInput] = useState(() => getDefaultInputForTool(toolId));
  const [output, setOutput] = useState("");
  const [pwdLength, setPwdLength] = useState(16);
  const [pwdSymbols, setPwdSymbols] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setInput(getDefaultInputForTool(toolId));
    setOutput("");
    setErrorMsg("");
    setStatusMsg("");
  }, [toolId]);

  const handleFormatJson = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setStatusMsg(isHi ? "JSON सफलतापूर्वक फ़ॉर्मेट हो गया।" : "Valid JSON formatted.");
    } catch (err) {
      setErrorMsg(isHi ? `अमान्य JSON: ${err.message}` : `Invalid JSON: ${err.message}`);
    }
  };

  const handleMinifyJson = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setStatusMsg(isHi ? "JSON मिनिफ़ाई हो गया।" : "JSON minified.");
    } catch (err) {
      setErrorMsg(isHi ? `अमान्य JSON: ${err.message}` : `Invalid JSON: ${err.message}`);
    }
  };

  const handleBase64Encode = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(encodeBase64Utf8(input));
      setStatusMsg(isHi ? "Base64 एन्कोड पूरा हुआ।" : "Encoded to Base64.");
    } catch (err) {
      setErrorMsg(err.message || (isHi ? "एन्कोडिंग विफल रही।" : "Encoding failed."));
    }
  };

  const handleBase64Decode = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(decodeBase64Utf8(input));
      setStatusMsg(isHi ? "Base64 डिकोड पूरा हुआ।" : "Decoded from Base64.");
    } catch {
      setErrorMsg(isHi ? "अमान्य Base64 इनपुट।" : "Invalid Base64 input string.");
    }
  };

  const handleUrlEncode = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOutput(encodeURIComponent(input));
    setStatusMsg(isHi ? "URL एन्कोड हो गया।" : "URL encoded.");
  };

  const handleUrlDecode = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(decodeURIComponent(input));
      setStatusMsg(isHi ? "URL डिकोड हो गया।" : "URL decoded.");
    } catch {
      setErrorMsg(isHi ? "अमान्य URL एन्कोडेड टेक्स्ट।" : "Invalid URL-encoded string.");
    }
  };

  const handleCsvToJson = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(csvToJsonText(input));
      setStatusMsg(isHi ? "CSV से JSON तैयार है।" : "Converted CSV to JSON.");
    } catch (err) {
      setErrorMsg(err.message || (isHi ? "CSV रूपांतरण विफल।" : "CSV conversion failed."));
    }
  };

  const handleJsonToCsv = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(jsonToCsvText(input));
      setStatusMsg(isHi ? "JSON से CSV तैयार है।" : "Converted JSON to CSV.");
    } catch (err) {
      setErrorMsg(err.message || (isHi ? "JSON से CSV विफल।" : "JSON to CSV failed."));
    }
  };

  const handleJwtDecode = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      setOutput(decodeJwtText(input));
      setStatusMsg(isHi ? "JWT डिकोड हो गया।" : "Decoded JWT header & payload.");
    } catch (err) {
      setErrorMsg(err.message || (isHi ? "अमान्य JWT टोकन।" : "Invalid JWT token."));
    }
  };

  const handleTimestampConvert = () => {
    setErrorMsg("");
    setStatusMsg("");
    const raw = input.trim();
    if (/^\d{10,13}$/.test(raw)) {
      const ms = raw.length === 10 ? Number(raw) * 1000 : Number(raw);
      setOutput(new Date(ms).toISOString());
      setStatusMsg(isHi ? "Timestamp से ISO तारीख बनी।" : "Converted Unix timestamp to ISO.");
      return;
    }
    const parsed = Date.parse(raw);
    if (Number.isNaN(parsed)) {
      setErrorMsg(isHi ? "मान्य Unix timestamp या तारीख दें।" : "Enter a valid Unix timestamp or date.");
      return;
    }
    setOutput(String(Math.floor(parsed / 1000)));
    setStatusMsg(isHi ? "तारीख से Unix timestamp बना।" : "Converted date to Unix timestamp.");
  };

  const handleHtmlEscape = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOutput(encodeHtmlEntities(input));
    setStatusMsg(isHi ? "HTML entities एन्कोड हो गईं।" : "HTML entities encoded.");
  };

  const handleHtmlUnescape = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOutput(decodeHtmlEntities(input));
    setStatusMsg(isHi ? "HTML entities डिकोड हो गईं।" : "HTML entities decoded.");
  };

  const handleMinifyCss = () => {
    setErrorMsg("");
    setStatusMsg("");
    const minified = String(input)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,])\s*/g, "$1")
      .trim();
    setOutput(minified);
    setStatusMsg(isHi ? "CSS मिनिफ़ाई हो गई।" : "CSS minified.");
  };

  const handleUuid = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOutput(generateUuidV4());
    setStatusMsg(isHi ? "नया UUID v4 जनरेट हुआ।" : "Generated new UUID v4.");
  };

  const handlePassword = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOutput(generatePassword(pwdLength, pwdSymbols));
    setStatusMsg(isHi ? "पासवर्ड जनरेट हो गया।" : "Password generated.");
  };

  const handleHash = async (algo) => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const hex = await computeHash(algo, input);
      setOutput(hex);
      setStatusMsg(isHi ? `${algo} हैश जनरेट हो गया।` : `${algo} hash generated.`);
    } catch (err) {
      setErrorMsg(err.message || (isHi ? "हैश बनाने में त्रुटि।" : "Hash failed."));
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setErrorMsg("");
    setStatusMsg("");
  };

  return (
    <div>
      <div className="form-group">
        <label htmlFor="dev-tool-input">
          {isHi ? "इनपुट डेटा / कोड" : "Input Data / String"}
        </label>
        <textarea
          id="dev-tool-input"
          rows={6}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder={
            isHi
              ? "JSON, CSV, JWT, टेक्स्ट या URL यहाँ डालें..."
              : "Paste JSON, CSV, JWT, text, or URL here..."
          }
        />
      </div>

      <div className="two-col-inputs" style={{ marginBottom: "14px" }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="dev-pwd-len">
            {isHi ? "पासवर्ड लंबाई (6–64)" : "Password Length (6–64)"}
          </label>
          <input
            id="dev-pwd-len"
            type="number"
            min={6}
            max={64}
            value={pwdLength}
            onChange={(e) => setPwdLength(Number(e.target.value))}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0, display: "flex", alignItems: "flex-end" }}>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={pwdSymbols}
              onChange={(e) => setPwdSymbols(e.target.checked)}
            />
            <span>{isHi ? "स्पेशल सिंबल शामिल करें" : "Include Symbols"}</span>
          </label>
        </div>
      </div>

      <div className="action-row" style={{ marginBottom: "16px" }}>
        <button type="button" className="submit-btn" onClick={handleFormatJson}>
          <Braces size={15} />
          <span>{isHi ? "JSON फ़ॉर्मेट" : "Format JSON"}</span>
        </button>
        <button type="button" className="clear-btn" onClick={handleMinifyJson}>
          <Code2 size={15} />
          <span>{isHi ? "JSON मिनिफ़ाई" : "Minify JSON"}</span>
        </button>
        <button type="button" className="clear-btn" onClick={handleCsvToJson}>CSV → JSON</button>
        <button type="button" className="clear-btn" onClick={handleJsonToCsv}>JSON → CSV</button>
        <button type="button" className="clear-btn" onClick={handleJwtDecode}>JWT Decode</button>
        <button type="button" className="clear-btn" onClick={handleTimestampConvert}>Timestamp</button>
        <button type="button" className="clear-btn" onClick={handleBase64Encode}>Base64 Encode</button>
        <button type="button" className="clear-btn" onClick={handleBase64Decode}>Base64 Decode</button>
        <button type="button" className="clear-btn" onClick={handleUrlEncode}>URL Encode</button>
        <button type="button" className="clear-btn" onClick={handleUrlDecode}>URL Decode</button>
        <button type="button" className="clear-btn" onClick={handleHtmlEscape}>HTML Escape</button>
        <button type="button" className="clear-btn" onClick={handleHtmlUnescape}>HTML Unescape</button>
        <button type="button" className="clear-btn" onClick={handleMinifyCss}>Minify CSS</button>
        <button type="button" className="clear-btn" onClick={handleUuid}>
          <Sparkles size={15} />
          <span>UUID v4</span>
        </button>
        <button type="button" className="clear-btn" onClick={handlePassword}>
          <KeyRound size={15} />
          <span>{isHi ? "पासवर्ड" : "Password"}</span>
        </button>
        <button type="button" className="clear-btn" onClick={() => handleHash("SHA-256")}>
          <Hash size={15} />
          <span>SHA-256</span>
        </button>
        <button type="button" className="clear-btn" onClick={() => handleHash("SHA-512")}>
          SHA-512
        </button>
      </div>

      {output && (
        <div style={{ marginTop: "12px" }}>
          <div className="blog-meta">{isHi ? "परिणाम (Output)" : "Output"}</div>
          <pre className="code-output">
            <code>{output}</code>
          </pre>
        </div>
      )}

      <WorkspaceToolbar
        lang={lang}
        copyTextValue={output}
        downloadName={`${tool?.id || "developer-output"}.txt`}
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