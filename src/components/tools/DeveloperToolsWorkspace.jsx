import { useState } from "react";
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
  const clean = b64.trim();
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export default function DeveloperToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const [input, setInput] = useState('{\n  "platform": "Global Tech Tools",\n  "active": true\n}');
  const [output, setOutput] = useState("");
  const [pwdLength, setPwdLength] = useState(16);
  const [pwdSymbols, setPwdSymbols] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleFormatJson = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setStatusMsg(isHi ? "JSON सफलतापूर्वक फ़ॉर्मेट हो गया।" : "Valid JSON formatted.");
    } catch (err) {
      setErrorMsg(
        isHi
          ? `अमान्य JSON: ${err.message}`
          : `Invalid JSON: ${err.message}`
      );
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
      setErrorMsg(
        isHi
          ? `अमान्य JSON: ${err.message}`
          : `Invalid JSON: ${err.message}`
      );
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
      setErrorMsg(
        isHi ? "अमान्य Base64 इनपुट।" : "Invalid Base64 input string."
      );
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
      setStatusMsg(
        isHi ? `${algo} हैश जनरेट हो गया।` : `${algo} hash generated.`
      );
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
              ? "JSON, टेक्स्ट या URL यहाँ डालें..."
              : "Paste JSON, text, or URL here..."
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
        <button type="button" className="clear-btn" onClick={handleBase64Encode}>
          Base64 Encode
        </button>
        <button type="button" className="clear-btn" onClick={handleBase64Decode}>
          Base64 Decode
        </button>
        <button type="button" className="clear-btn" onClick={handleUrlEncode}>
          URL Encode
        </button>
        <button type="button" className="clear-btn" onClick={handleUrlDecode}>
          URL Decode
        </button>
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