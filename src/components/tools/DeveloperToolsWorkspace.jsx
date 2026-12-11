import { useState } from "react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

const DEFAULT_JSON = '{\n  "tool": "Global Tech Tools",\n  "status": "ready"\n}';
const DEFAULT_CSV = "name,role,city\nAarav,Developer,Surat\nPriya,Designer,Mumbai";
const DEFAULT_JSON_ARRAY =
  '[\n  { "name": "Aarav", "role": "Developer", "city": "Surat" },\n  { "name": "Priya", "role": "Designer", "city": "Mumbai" }\n]';

const HTTP_STATUS_CODES = [
  { code: "200", title: "OK", desc: "Request succeeded normally." },
  { code: "201", title: "Created", desc: "Resource created successfully." },
  { code: "204", title: "No Content", desc: "Request succeeded with no response body." },
  { code: "301", title: "Moved Permanently", desc: "Resource permanently moved to a new URL." },
  { code: "400", title: "Bad Request", desc: "Server could not process invalid request syntax." },
  { code: "401", title: "Unauthorized", desc: "Authentication is required or failed." },
  { code: "403", title: "Forbidden", desc: "Authenticated user does not have permission." },
  { code: "404", title: "Not Found", desc: "Requested URL or resource does not exist." },
  { code: "429", title: "Too Many Requests", desc: "Rate limit exceeded; retry later." },
  { code: "500", title: "Internal Server Error", desc: "Unexpected error on the server." },
  { code: "502", title: "Bad Gateway", desc: "Invalid response from upstream server." },
  { code: "503", title: "Service Unavailable", desc: "Server temporarily overloaded or in maintenance." },
];

function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function decodeUtf8Base64(b64) {
  const binary = window.atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function decodeBase64UrlJson(segment) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return JSON.parse(decodeUtf8Base64(padded));
}

function generateUuidV4() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(
    16,
    20
  )}-${hex.slice(20)}`;
}

async function computeShaHex(algorithm, inputText) {
  const data = new TextEncoder().encode(inputText);
  const digest = await window.crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function parseCsvRows(csvText, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  const text = csvText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((v) => v.trim() !== "")) {
      rows.push(row);
    }
  }

  if (inQuotes) {
    throw new Error("Unclosed quote in CSV");
  }

  return rows;
}

function escapeCsvCell(value, delimiter) {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  if (str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(delimiter)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function encodeHtmlEntities(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(str) {
  const namedMap = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&apos;": "'",
    "&nbsp;": " ",
  };

  return str
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/gi, (match) => namedMap[match.toLowerCase()] ?? match)
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : _;
    });
}

function parseBaseBigInt(raw, base) {
  const cleaned = raw.trim().replace(/^0[bBoOxX]/, "");
  if (!cleaned) {
    throw new Error("Empty number");
  }

  const sign = cleaned.startsWith("-") ? -1n : 1n;
  const digits = cleaned.replace(/^[+-]/, "").toLowerCase();
  if (!digits) {
    throw new Error("Invalid digits");
  }

  const validPatternByBase = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-f]+$/,
  };

  if (!validPatternByBase[base]?.test(digits)) {
    throw new Error("Invalid digit for selected base");
  }

  const bigBase = BigInt(base);
  let acc = 0n;
  for (let i = 0; i < digits.length; i += 1) {
    const ch = digits[i];
    const val = ch >= "0" && ch <= "9" ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 87;
    acc = acc * bigBase + BigInt(val);
  }

  return sign * acc;
}

function formatBaseBigInt(value, base) {
  if (value === 0n) return "0";
  const neg = value < 0n;
  const absVal = neg ? -value : value;
  return `${neg ? "-" : ""}${absVal.toString(base).toUpperCase()}`;
}

function simpleMarkdownToHtml(md) {
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = escaped.split(/\r?\n/);
  const out = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }

    const formatInline = (txt) =>
      txt
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>");

    if (trimmed.startsWith("### ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h3>${formatInline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith("## ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h2>${formatInline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("# ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h1>${formatInline(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${formatInline(trimmed.slice(2))}</li>`);
    } else {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<p>${formatInline(trimmed)}</p>`);
    }
  }

  if (inList) out.push("</ul>");
  return out.join("\n");
}

function describeCronField(val, unitEn, unitHi, lang) {
  if (val === "*") return lang === "en" ? `every ${unitEn}` : `हर ${unitHi}`;
  if (val.startsWith("*/")) {
    const step = val.slice(2);
    return lang === "en" ? `every ${step} ${unitEn}(s)` : `हर ${step} ${unitHi}`;
  }
  return lang === "en" ? `at ${unitEn} ${val}` : `${unitHi} ${val} पर`;
}

function formatSqlQuery(rawSql) {
  const keywords = [
    "SELECT",
    "FROM",
    "WHERE",
    "INNER JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "JOIN",
    "ON",
    "GROUP BY",
    "ORDER BY",
    "HAVING",
    "LIMIT",
    "INSERT INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE FROM",
  ];
  let out = rawSql.replace(/\s+/g, " ").trim();
  keywords.forEach((kw) => {
    const re = new RegExp(`\\b${kw}\\b`, "gi");
    out = out.replace(re, `\n${kw}`);
  });
  out = out.replace(/\b(AND|OR)\b/gi, "\n  $1");
  return out.trim();
}

function jsonToSimpleYaml(val, indent = 0) {
  const pad = "  ".repeat(indent);
  if (val === null) return "null";
  if (typeof val === "boolean" || typeof val === "number") return String(val);
  if (typeof val === "string") {
    return /[:#\n"']|^\s|\s$/.test(val) ? JSON.stringify(val) : val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return "[]";
    return val
      .map((item) => {
        if (item && typeof item === "object") {
          const inner = jsonToSimpleYaml(item, indent + 1);
          return `${pad}-\n${inner}`;
        }
        return `${pad}- ${jsonToSimpleYaml(item, indent + 1)}`;
      })
      .join("\n");
  }
  if (typeof val === "object") {
    const entries = Object.entries(val);
    if (entries.length === 0) return "{}";
    return entries
      .map(([k, v]) => {
        if (v && typeof v === "object") {
          return `${pad}${k}:\n${jsonToSimpleYaml(v, indent + 1)}`;
        }
        return `${pad}${k}: ${jsonToSimpleYaml(v, indent + 1)}`;
      })
      .join("\n");
  }
  return String(val);
}

function simpleYamlToJson(yamlText) {
  const result = {};
  const lines = yamlText.replace(/\r\n/g, "\n").split("\n");
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) return;
    const key = trimmed.slice(0, colonIdx).trim();
    let rawVal = trimmed.slice(colonIdx + 1).trim();
    if (!rawVal) {
      result[key] = {};
      return;
    }
    if (rawVal === "true") result[key] = true;
    else if (rawVal === "false") result[key] = false;
    else if (rawVal === "null") result[key] = null;
    else if (/^-?\d+(\.\d+)?$/.test(rawVal)) result[key] = Number(rawVal);
    else {
      if (
        (rawVal.startsWith('"') && rawVal.endsWith('"')) ||
        (rawVal.startsWith("'") && rawVal.endsWith("'"))
      ) {
        rawVal = rawVal.slice(1, -1);
      }
      result[key] = rawVal;
    }
  });
  return result;
}

export default function DeveloperToolsWorkspace({ toolId, lang, text, copied, onCopy }) {
  const [jsonInput, setJsonInput] = useState(DEFAULT_JSON);
  const [jsonOutput, setJsonOutput] = useState("");
  const [jsonError, setJsonError] = useState("");

  const [pwLength, setPwLength] = useState(16);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwNumbers, setPwNumbers] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [generatedPw, setGeneratedPw] = useState("");
  const [pwError, setPwError] = useState("");

  const [b64Input, setB64Input] = useState("");
  const [b64Output, setB64Output] = useState("");
  const [b64Error, setB64Error] = useState("");

  const [uuidList, setUuidList] = useState(() => [generateUuidV4()]);
  const [hashInput, setHashInput] = useState("");
  const [hashAlgo, setHashAlgo] = useState("SHA-256");
  const [hashOutput, setHashOutput] = useState("");
  const [hashError, setHashError] = useState("");

  const [jwtInput, setJwtInput] = useState("");
  const [jwtDecoded, setJwtDecoded] = useState(null);
  const [jwtError, setJwtError] = useState("");

  const [urlInput, setUrlInput] = useState("");
  const [urlMode, setUrlMode] = useState("component");
  const [urlOutput, setUrlOutput] = useState("");
  const [urlError, setUrlError] = useState("");

  const [csvInput, setCsvInput] = useState(DEFAULT_CSV);
  const [csvDelimiter, setCsvDelimiter] = useState(",");
  const [csvJsonOutput, setCsvJsonOutput] = useState("");
  const [csvError, setCsvError] = useState("");

  const [j2cInput, setJ2cInput] = useState(DEFAULT_JSON_ARRAY);
  const [j2cDelimiter, setJ2cDelimiter] = useState(",");
  const [j2cOutput, setJ2cOutput] = useState("");
  const [j2cError, setJ2cError] = useState("");

  const [htmlEntityInput, setHtmlEntityInput] = useState("");
  const [htmlEntityOutput, setHtmlEntityOutput] = useState("");
  const [htmlEntityError, setHtmlEntityError] = useState("");

  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [tsUnit, setTsUnit] = useState("seconds");
  const [tsDateInput, setTsDateInput] = useState(() => new Date().toISOString().slice(0, 16));
  const [tsDecoded, setTsDecoded] = useState(null);
  const [tsError, setTsError] = useState("");

  const [numBaseInput, setNumBaseInput] = useState("255");
  const [numFromBase, setNumFromBase] = useState("10");
  const [numBaseResult, setNumBaseResult] = useState(null);
  const [numBaseError, setNumBaseError] = useState("");

  const [regexPattern, setRegexPattern] = useState(
    "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b"
  );
  const [regexFlags, setRegexFlags] = useState("g");
  const [regexSample, setRegexSample] = useState(
    "Contact support@globaltechtools.com or admin@example.org for updates."
  );

  const [mdInput, setMdInput] = useState(
    "# Global Tech Tools\n\nWrite **bold**, *italic*, and `inline code` cleanly.\n\n- Fast client-side tools\n- English & Hindi support"
  );

  const [gradColor1, setGradColor1] = useState("#2563EB");
  const [gradColor2, setGradColor2] = useState("#7C3AED");
  const [gradAngle, setGradAngle] = useState("135");
  const [shadowBlur, setShadowBlur] = useState("24");

  const [cronMin, setCronMin] = useState("0");
  const [cronHour, setCronHour] = useState("9");
  const [cronDom, setCronDom] = useState("*");
  const [cronMonth, setCronMonth] = useState("*");
  const [cronDow, setCronDow] = useState("1-5");

  const [sqlInput, setSqlInput] = useState(
    "select id, name, email from users where active = 1 and country = 'IN' order by created_at desc limit 20;"
  );
  const [sqlOutput, setSqlOutput] = useState("");

  const [perms, setPerms] = useState({
    ur: true,
    uw: true,
    ux: true,
    gr: true,
    gw: false,
    gx: true,
    or: true,
    ow: false,
    ox: true,
  });

  const [qsUrlInput, setQsUrlInput] = useState(
    "https://globaltechtools.com/tools/pdf-merger?utm_source=google&lang=hi&ref=home"
  );

  const [yamlJsonInput, setYamlJsonInput] = useState(DEFAULT_JSON);
  const [yamlJsonOutput, setYamlJsonOutput] = useState("");
  const [yamlJsonError, setYamlJsonError] = useState("");

  const [httpQuery, setHttpQuery] = useState("");
  const [checkPwInput, setCheckPwInput] = useState("");

  const [jsonLeft, setJsonLeft] = useState(
    '{\n  "app": "Global Tech Tools",\n  "tools": 82,\n  "lang": "en"\n}'
  );
  const [jsonRight, setJsonRight] = useState(
    '{\n  "app": "Global Tech Tools",\n  "tools": 102,\n  "lang": "hi"\n}'
  );
  const [jsonDiffOut, setJsonDiffOut] = useState("");
  const [jsonDiffErr, setJsonDiffErr] = useState("");

  const [minInput, setMinInput] = useState(
    "/* Sample CSS */\nbody {\n  margin: 0px;\n  padding: 16px;\n  background: #ffffff;\n}"
  );
  const [minOutput, setMinOutput] = useState("");

  const [rVal, setRVal] = useState("37");
  const [gVal, setGVal] = useState("99");
  const [bVal, setBVal] = useState("235");

  const [escInput, setEscInput] = useState('Line 1\n"Quoted" & \\backslash\\');
  const [escOutput, setEscOutput] = useState("");
  const [escError, setEscError] = useState("");

  if (toolId === "js-css-minifier") {
    const handleMinify = () => {
      const cleaned = minInput
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .replace(/\s*([{}:;,>~])\s*/g, "$1")
        .replace(/;}/g, "}")
        .trim();
      setMinOutput(cleaned);
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "CSS / JS Code Input" : "CSS / JS कोड इनपुट"}</label>
          <textarea rows={6} value={minInput} onChange={(e) => setMinInput(e.target.value)} />
        </div>
        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleMinify}>
            {lang === "en" ? "Minify Code" : "कोड छोटा करें (Minify)"}
          </button>
          <WorkspaceToolbar
            copyValue={minOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setMinInput("");
              setMinOutput("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
        {minOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Minified Output" : "छोटा किया गया कोड"}</label>
            <pre className="code-output" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
              {minOutput}
            </pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "color-rgb-to-hex") {
    const r = Math.max(0, Math.min(255, Number(rVal) || 0));
    const g = Math.max(0, Math.min(255, Number(gVal) || 0));
    const b = Math.max(0, Math.min(255, Number(bVal) || 0));
    const hexOut = `#${[r, g, b]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()}`;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>Red (0–255)</label>
            <input
              type="number"
              min="0"
              max="255"
              value={rVal}
              onChange={(e) => setRVal(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Green (0–255)</label>
            <input
              type="number"
              min="0"
              max="255"
              value={gVal}
              onChange={(e) => setGVal(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Blue (0–255)</label>
            <input
              type="number"
              min="0"
              max="255"
              value={bVal}
              onChange={(e) => setBVal(e.target.value)}
            />
          </div>
        </div>
        <div className="stats-grid" style={{ marginBottom: "14px" }}>
          <div className="stat-box">
            <strong>{hexOut}</strong>
            <span>HEX</span>
          </div>
          <div className="stat-box">
            <strong>{`rgb(${r}, ${g}, ${b})`}</strong>
            <span>RGB</span>
          </div>
        </div>
        <WorkspaceToolbar
          copyValue={hexOut}
          copied={copied}
          onCopy={onCopy}
          onClear={() => {
            setRVal("0");
            setGVal("0");
            setBVal("0");
          }}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "json-escape-unescape") {
    const handleEscape = () => {
      setEscError("");
      setEscOutput(JSON.stringify(escInput));
    };

    const handleUnescape = () => {
      setEscError("");
      try {
        const trimmed = escInput.trim();
        const wrapped =
          trimmed.startsWith('"') && trimmed.endsWith('"')
            ? trimmed
            : `"${trimmed.replace(/"/g, '\\"')}"`;
        setEscOutput(JSON.parse(wrapped));
      } catch {
        setEscOutput("");
        setEscError(lang === "en" ? "Invalid escaped JSON string." : "अमान्य एस्केप स्ट्रिंग।");
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "String Input" : "स्ट्रिंग इनपुट"}</label>
          <textarea rows={4} value={escInput} onChange={(e) => setEscInput(e.target.value)} />
        </div>
        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleEscape}>
            {lang === "en" ? "Escape String" : "एस्केप करें"}
          </button>
          <button type="button" className="lang-btn" onClick={handleUnescape}>
            {lang === "en" ? "Unescape String" : "अनएस्केप करें"}
          </button>
          <WorkspaceToolbar
            copyValue={escOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setEscInput("");
              setEscOutput("");
              setEscError("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
        {escError && <p className="error-text">{escError}</p>}
        {escOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
              {escOutput}
            </pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "user-agent-parser") {
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const osName = /Windows NT/i.test(ua)
      ? "Windows"
      : /Android/i.test(ua)
        ? "Android"
        : /iPhone|iPad|iPod/i.test(ua)
          ? "iOS"
          : /Mac OS X/i.test(ua)
            ? "macOS"
            : /Linux/i.test(ua)
              ? "Linux"
              : "Unknown OS";

    const browserName = /Edg\//i.test(ua)
      ? "Microsoft Edge"
      : /OPR\/|Opera/i.test(ua)
        ? "Opera"
        : /Chrome\//i.test(ua)
          ? "Google Chrome"
          : /Firefox\//i.test(ua)
            ? "Mozilla Firefox"
            : /Safari\//i.test(ua)
              ? "Safari"
              : "Browser";

    const deviceType = /Mobi|Android/i.test(ua)
      ? "Mobile"
      : /Tablet|iPad/i.test(ua)
        ? "Tablet"
        : "Desktop";
    const summary = `Device: ${deviceType}\nOS: ${osName}\nBrowser: ${browserName}\nUser-Agent: ${ua}`;

    return (
      <div>
        <div className="stats-grid" style={{ marginBottom: "14px" }}>
          <div className="stat-box">
            <strong>{deviceType}</strong>
            <span>{lang === "en" ? "Device Type" : "डिवाइस प्रकार"}</span>
          </div>
          <div className="stat-box">
            <strong>{osName}</strong>
            <span>{lang === "en" ? "Operating System" : "ऑपरेटिंग सिस्टम"}</span>
          </div>
          <div className="stat-box">
            <strong>{browserName}</strong>
            <span>{lang === "en" ? "Browser" : "ब्राउज़र"}</span>
          </div>
        </div>
        <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
          {summary}
        </pre>
        <div style={{ marginTop: "10px" }}>
          <WorkspaceToolbar
            copyValue={summary}
            copied={copied}
            onCopy={onCopy}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "yaml-json-converter") {
    const handleJsonToYaml = () => {
      setYamlJsonError("");
      try {
        const parsed = JSON.parse(yamlJsonInput);
        setYamlJsonOutput(jsonToSimpleYaml(parsed));
      } catch {
        setYamlJsonOutput("");
        setYamlJsonError(lang === "en" ? "Invalid JSON syntax." : "अमान्य JSON सिंटैक्स।");
      }
    };

    const handleYamlToJson = () => {
      setYamlJsonError("");
      try {
        const obj = simpleYamlToJson(yamlJsonInput);
        setYamlJsonOutput(JSON.stringify(obj, null, 2));
      } catch {
        setYamlJsonOutput("");
        setYamlJsonError(
          lang === "en" ? "Could not parse YAML key-value lines." : "YAML पार्स नहीं हो सका।"
        );
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "JSON or Simple YAML Input" : "JSON या सरल YAML इनपुट"}</label>
          <textarea
            rows={6}
            value={yamlJsonInput}
            onChange={(e) => setYamlJsonInput(e.target.value)}
          />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleJsonToYaml}>
            {lang === "en" ? "JSON → YAML" : "JSON से YAML"}
          </button>
          <button type="button" className="lang-btn" onClick={handleYamlToJson}>
            {lang === "en" ? "YAML → JSON" : "YAML से JSON"}
          </button>
          <WorkspaceToolbar
            copyValue={yamlJsonOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setYamlJsonInput("");
              setYamlJsonOutput("");
              setYamlJsonError("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {yamlJsonError && <p className="error-text">{yamlJsonError}</p>}

        {yamlJsonOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Output" : "परिणाम"}</label>
            <pre className="code-output">{yamlJsonOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "http-status-reference") {
    const q = httpQuery.trim().toLowerCase();
    const matches = HTTP_STATUS_CODES.filter(
      (item) =>
        !q ||
        item.code.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
    );

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Search HTTP Status Code (e.g., 404, 502, Unauthorized)"
              : "HTTP स्टेटस कोड खोजें (जैसे: 404, 502, Unauthorized)"}
          </label>
          <input
            type="text"
            value={httpQuery}
            onChange={(e) => setHttpQuery(e.target.value)}
            placeholder="404 or 200 or rate limit..."
          />
        </div>

        <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
          {matches.map((item) => (
            <div key={item.code} className="stat-box">
              <strong>
                {item.code} — {item.title}
              </strong>
              <span>{item.desc}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (toolId === "password-strength-checker") {
    const len = checkPwInput.length;
    const hasLower = /[a-z]/.test(checkPwInput);
    const hasUpper = /[A-Z]/.test(checkPwInput);
    const hasNum = /[0-9]/.test(checkPwInput);
    const hasSym = /[^A-Za-z0-9]/.test(checkPwInput);

    let pool = 0;
    if (hasLower) pool += 26;
    if (hasUpper) pool += 26;
    if (hasNum) pool += 10;
    if (hasSym) pool += 32;

    const entropyBits = len > 0 && pool > 0 ? Math.round(len * Math.log2(pool)) : 0;
    let verdictEn = "Empty";
    let verdictHi = "खाली";
    if (len > 0) {
      if (entropyBits < 36) {
        verdictEn = "Weak";
        verdictHi = "कमज़ोर (Weak)";
      } else if (entropyBits < 60) {
        verdictEn = "Moderate";
        verdictHi = "मध्यम (Moderate)";
      } else if (entropyBits < 80) {
        verdictEn = "Strong";
        verdictHi = "मज़बूत (Strong)";
      } else {
        verdictEn = "Very Strong";
        verdictHi = "अत्यंत मज़बूत (Very Strong)";
      }
    }

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Enter Password to Test Locally (Never Sent Online)"
              : "जांचने के लिए पासवर्ड लिखें (केवल आपके ब्राउज़र में जांचा जाता है)"}
          </label>
          <input
            type="text"
            value={checkPwInput}
            onChange={(e) => setCheckPwInput(e.target.value)}
            placeholder="Type a sample password..."
          />
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{lang === "en" ? verdictEn : verdictHi}</strong>
            <span>{lang === "en" ? "Strength Rating" : "मज़बूती स्तर"}</span>
          </div>
          <div className="stat-box">
            <strong>{entropyBits} bits</strong>
            <span>{lang === "en" ? "Est. Entropy" : "अनुमानित एन्ट्रॉपी"}</span>
          </div>
          <div className="stat-box">
            <strong>{len} chars</strong>
            <span>{lang === "en" ? "Length" : "लंबाई"}</span>
          </div>
        </div>

        <WorkspaceToolbar onClear={() => setCheckPwInput("")} clearLabel={text.clearBtn} />
      </div>
    );
  }

  if (toolId === "json-diff-comparer") {
    const handleCompareJson = () => {
      setJsonDiffErr("");
      try {
        const objA = JSON.parse(jsonLeft);
        const objB = JSON.parse(jsonRight);
        const keys = Array.from(new Set([...Object.keys(objA || {}), ...Object.keys(objB || {})]));
        const diffs = [];

        keys.forEach((k) => {
          if (!(k in objA)) {
            diffs.push(`+ Added "${k}": ${JSON.stringify(objB[k])}`);
          } else if (!(k in objB)) {
            diffs.push(`- Removed "${k}": ${JSON.stringify(objA[k])}`);
          } else if (JSON.stringify(objA[k]) !== JSON.stringify(objB[k])) {
            diffs.push(`~ Changed "${k}": ${JSON.stringify(objA[k])} → ${JSON.stringify(objB[k])}`);
          }
        });

        setJsonDiffOut(
          diffs.length > 0
            ? diffs.join("\n")
            : lang === "en"
              ? "No key/value differences found."
              : "कोई अंतर नहीं मिला।"
        );
      } catch {
        setJsonDiffOut("");
        setJsonDiffErr(
          lang === "en"
            ? "Invalid JSON in Left or Right panel."
            : "बाईं या दाईं ओर का JSON अमान्य है।"
        );
      }
    };

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Original JSON (Left)" : "मूल JSON (बाएं)"}</label>
            <textarea rows={6} value={jsonLeft} onChange={(e) => setJsonLeft(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Updated JSON (Right)" : "नया JSON (दाएं)"}</label>
            <textarea rows={6} value={jsonRight} onChange={(e) => setJsonRight(e.target.value)} />
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleCompareJson}>
            {lang === "en" ? "Compare JSON Objects" : "JSON की तुलना करें"}
          </button>
          <WorkspaceToolbar
            copyValue={jsonDiffOut}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setJsonDiffOut("");
              setJsonDiffErr("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {jsonDiffErr && <p className="error-text">{jsonDiffErr}</p>}

        {jsonDiffOut && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Differences" : "अंतर परिणाम"}</label>
            <pre className="code-output">{jsonDiffOut}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "sql-formatter") {
    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Raw SQL Query" : "SQL क्वेरी लिखें"}</label>
          <textarea rows={5} value={sqlInput} onChange={(e) => setSqlInput(e.target.value)} />
        </div>

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={() => setSqlOutput(formatSqlQuery(sqlInput))}
          >
            {lang === "en" ? "Format SQL" : "SQL फ़ॉर्मेट करें"}
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => setSqlOutput(sqlInput.replace(/\s+/g, " ").trim())}
          >
            {lang === "en" ? "Minify Single Line" : "एक लाइन में करें"}
          </button>
          <WorkspaceToolbar
            copyValue={sqlOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setSqlInput("");
              setSqlOutput("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {sqlOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Formatted SQL" : "तैयार SQL"}</label>
            <pre className="code-output">{sqlOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "chmod-calculator") {
    const calcOctal = (r, w, x) => (r ? 4 : 0) + (w ? 2 : 0) + (x ? 1 : 0);
    const uOct = calcOctal(perms.ur, perms.uw, perms.ux);
    const gOct = calcOctal(perms.gr, perms.gw, perms.gx);
    const oOct = calcOctal(perms.or, perms.ow, perms.ox);
    const octalStr = `${uOct}${gOct}${oOct}`;
    const symStr = `${perms.ur ? "r" : "-"}${perms.uw ? "w" : "-"}${perms.ux ? "x" : "-"}${
      perms.gr ? "r" : "-"
    }${perms.gw ? "w" : "-"}${perms.gx ? "x" : "-"}${perms.or ? "r" : "-"}${
      perms.ow ? "w" : "-"
    }${perms.ox ? "x" : "-"}`;
    const cmdStr = `chmod ${octalStr} filename`;

    const togglePerm = (key) => setPerms((prev) => ({ ...prev, [key]: !prev[key] }));

    return (
      <div>
        <div className="stats-grid" style={{ marginBottom: "14px" }}>
          <div className="stat-box">
            <strong>{octalStr}</strong>
            <span>{lang === "en" ? "Octal Value" : "ऑक्टल कोड"}</span>
          </div>
          <div className="stat-box">
            <strong>{symStr}</strong>
            <span>{lang === "en" ? "Symbolic" : "सिंबॉलिक"}</span>
          </div>
          <div className="stat-box">
            <strong>{cmdStr}</strong>
            <span>{lang === "en" ? "Command" : "कमांड"}</span>
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Owner (User)" : "मालिक (Owner)"}</label>
            <div className="action-row">
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.ur} onChange={() => togglePerm("ur")} />
                <span>Read (4)</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.uw} onChange={() => togglePerm("uw")} />
                <span>Write (2)</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.ux} onChange={() => togglePerm("ux")} />
                <span>Execute (1)</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Group & Public" : "ग्रुप व पब्लिक"}</label>
            <div className="action-row">
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.gr} onChange={() => togglePerm("gr")} />
                <span>G-R</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.gw} onChange={() => togglePerm("gw")} />
                <span>G-W</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.gx} onChange={() => togglePerm("gx")} />
                <span>G-X</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.or} onChange={() => togglePerm("or")} />
                <span>P-R</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.ow} onChange={() => togglePerm("ow")} />
                <span>P-W</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={perms.ox} onChange={() => togglePerm("ox")} />
                <span>P-X</span>
              </label>
            </div>
          </div>
        </div>

        <WorkspaceToolbar
          copyValue={cmdStr}
          copied={copied}
          onCopy={onCopy}
          onClear={() =>
            setPerms({
              ur: true,
              uw: true,
              ux: true,
              gr: true,
              gw: false,
              gx: true,
              or: true,
              ow: false,
              ox: true,
            })
          }
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "query-string-parser") {
    let parsedObj = null;
    let parseErr = "";
    try {
      const trimmed = qsUrlInput.trim();
      const queryPart = trimmed.includes("?") ? trimmed.split("?").slice(1).join("?") : trimmed;
      const params = new URLSearchParams(queryPart);
      const entries = {};
      params.forEach((v, k) => {
        entries[k] = v;
      });
      parsedObj = entries;
    } catch {
      parseErr =
        lang === "en" ? "Could not parse query string." : "क्वेरी स्ट्रिंग पार्स नहीं हो सकी।";
    }

    const formattedParams = parsedObj ? JSON.stringify(parsedObj, null, 2) : "";

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Full URL or Query String" : "पूरा URL या क्वेरी स्ट्रिंग"}</label>
          <textarea rows={3} value={qsUrlInput} onChange={(e) => setQsUrlInput(e.target.value)} />
        </div>

        {parseErr && <p className="error-text">{parseErr}</p>}

        {parsedObj && (
          <div className="form-group">
            <label>
              {lang === "en"
                ? `Parsed Parameters (${Object.keys(parsedObj).length})`
                : `निकाले गए पैरामीटर (${Object.keys(parsedObj).length})`}
            </label>
            <pre className="code-output">{formattedParams}</pre>
          </div>
        )}

        <WorkspaceToolbar
          copyValue={formattedParams}
          copied={copied}
          onCopy={onCopy}
          onClear={() => setQsUrlInput("")}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "browser-device-info") {
    const infoLines =
      typeof window !== "undefined"
        ? [
            `Viewport Size: ${window.innerWidth} × ${window.innerHeight} px`,
            `Screen Resolution: ${window.screen.width} × ${window.screen.height} px`,
            `Device Pixel Ratio: ${window.devicePixelRatio || 1}x`,
            `Browser Language: ${navigator.language}`,
            `Online Status: ${navigator.onLine ? "Online" : "Offline"}`,
            `Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
            `User Agent: ${navigator.userAgent}`,
          ].join("\n")
        : "";

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Current Browser & Screen Details"
              : "वर्तमान ब्राउज़र व स्क्रीन विवरण"}
          </label>
          <pre className="code-output" style={{ whiteSpace: "pre-wrap" }}>
            {infoLines}
          </pre>
        </div>

        <WorkspaceToolbar
          copyValue={infoLines}
          copied={copied}
          onCopy={onCopy}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "regex-tester") {
    let matches = [];
    let regexErr = "";
    if (regexPattern) {
      try {
        const safeFlags = regexFlags.includes("g") ? regexFlags : `${regexFlags}g`;
        const re = new RegExp(regexPattern, safeFlags);
        matches = Array.from(regexSample.matchAll(re)).map((m) => m[0]);
      } catch (err) {
        regexErr = err.message || "Invalid regular expression";
      }
    }

    const matchOutput = matches.join("\n");

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Regular Expression Pattern" : "Regex पैटर्न"}</label>
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Flags (e.g., g, gi, gm)" : "फ़्लैग्स (जैसे: g, gi, gm)"}</label>
            <input
              type="text"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Test Text" : "टेस्ट टेक्स्ट"}</label>
          <textarea
            rows={5}
            value={regexSample}
            onChange={(e) => setRegexSample(e.target.value)}
          />
        </div>

        {regexErr && <p className="error-text">{regexErr}</p>}

        {!regexErr && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {lang === "en"
                ? `Matches found: ${matches.length}`
                : `मिले परिणाम: ${matches.length}`}
            </p>
            {matches.length > 0 && (
              <div className="form-group">
                <label>{lang === "en" ? "Matched Strings" : "मिले हुए शब्द"}</label>
                <pre className="code-output">{matchOutput}</pre>
              </div>
            )}
          </>
        )}

        <WorkspaceToolbar
          copyValue={matchOutput}
          copied={copied}
          onCopy={onCopy}
          onClear={() => {
            setRegexPattern("");
            setRegexSample("");
          }}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "markdown-editor") {
    const renderedHtml = simpleMarkdownToHtml(mdInput);

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Markdown Input" : "मार्कडाउन इनपुट"}</label>
            <textarea rows={8} value={mdInput} onChange={(e) => setMdInput(e.target.value)} />
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Generated HTML" : "तैयार HTML कोड"}</label>
            <pre className="code-output" style={{ minHeight: "180px", whiteSpace: "pre-wrap" }}>
              {renderedHtml}
            </pre>
          </div>
        </div>

        <WorkspaceToolbar
          copyValue={renderedHtml}
          copied={copied}
          onCopy={onCopy}
          onClear={() => setMdInput("")}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "css-gradient-generator") {
    const cssCode = `background: linear-gradient(${gradAngle}deg, ${gradColor1}, ${gradColor2});\nbox-shadow: 0 12px ${shadowBlur}px -6px rgba(15, 23, 42, 0.35);`;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Start Color" : "पहला रंग"}</label>
            <input
              type="color"
              value={gradColor1}
              onChange={(e) => setGradColor1(e.target.value)}
              style={{ width: "100%", height: "42px" }}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "End Color" : "दूसरा रंग"}</label>
            <input
              type="color"
              value={gradColor2}
              onChange={(e) => setGradColor2(e.target.value)}
              style={{ width: "100%", height: "42px" }}
            />
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? `Angle (${gradAngle}°)` : `कोण (${gradAngle}°)`}</label>
            <input
              type="range"
              min="0"
              max="360"
              value={gradAngle}
              onChange={(e) => setGradAngle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              {lang === "en" ? `Shadow Blur (${shadowBlur}px)` : `शैडो ब्लर (${shadowBlur}px)`}
            </label>
            <input
              type="range"
              min="0"
              max="60"
              value={shadowBlur}
              onChange={(e) => setShadowBlur(e.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            height: "110px",
            borderRadius: "12px",
            marginBottom: "14px",
            background: `linear-gradient(${gradAngle}deg, ${gradColor1}, ${gradColor2})`,
            boxShadow: `0 12px ${shadowBlur}px -6px rgba(15, 23, 42, 0.35)`,
          }}
        />

        <div className="form-group">
          <label>{lang === "en" ? "CSS Snippet" : "CSS कोड"}</label>
          <pre className="code-output">{cssCode}</pre>
        </div>

        <WorkspaceToolbar
          copyValue={cssCode}
          copied={copied}
          onCopy={onCopy}
          onClear={() => {
            setGradColor1("#2563EB");
            setGradColor2("#7C3AED");
            setGradAngle("135");
            setShadowBlur("24");
          }}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "cron-expression-parser") {
    const cronExpr = `${cronMin.trim() || "*"} ${cronHour.trim() || "*"} ${cronDom.trim() || "*"} ${
      cronMonth.trim() || "*"
    } ${cronDow.trim() || "*"}`;

    const summary =
      lang === "en"
        ? `Runs ${describeCronField(cronMin, "minute", "मिनट", lang)}, ${describeCronField(
            cronHour,
            "hour",
            "घंटे",
            lang
          )}, day-of-month ${cronDom}, month ${cronMonth}, weekday ${cronDow}.`
        : `${describeCronField(cronMin, "minute", "मिनट", lang)}, ${describeCronField(
            cronHour,
            "hour",
            "घंटे",
            lang
          )}, तारीख ${cronDom}, महीना ${cronMonth}, सप्ताह का दिन ${cronDow} पर चलेगा।`;

    return (
      <div>
        <div className="action-row" style={{ marginBottom: "12px" }}>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setCronMin("*/15");
              setCronHour("*");
              setCronDom("*");
              setCronMonth("*");
              setCronDow("*");
            }}
          >
            {lang === "en" ? "Every 15 Mins" : "हर 15 मिनट"}
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setCronMin("0");
              setCronHour("0");
              setCronDom("*");
              setCronMonth("*");
              setCronDow("*");
            }}
          >
            {lang === "en" ? "Daily Midnight" : "रोज़ रात 12 बजे"}
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setCronMin("0");
              setCronHour("9");
              setCronDom("*");
              setCronMonth("*");
              setCronDow("1-5");
            }}
          >
            {lang === "en" ? "Weekdays 9 AM" : "सोम–शुक्र सुबह 9 बजे"}
          </button>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Minute (0-59)" : "मिनट (0-59)"}</label>
            <input type="text" value={cronMin} onChange={(e) => setCronMin(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Hour (0-23)" : "घंटा (0-23)"}</label>
            <input type="text" value={cronHour} onChange={(e) => setCronHour(e.target.value)} />
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Day of Month (1-31)" : "महीने का दिन (1-31)"}</label>
            <input type="text" value={cronDom} onChange={(e) => setCronDom(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Month (1-12) & Weekday (0-6)" : "महीना व सप्ताह दिन"}</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input type="text" value={cronMonth} onChange={(e) => setCronMonth(e.target.value)} />
              <input type="text" value={cronDow} onChange={(e) => setCronDow(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Cron Expression" : "Cron एक्सप्रेशन"}</label>
          <pre className="code-output">{cronExpr}</pre>
          <p className="form-status" style={{ marginTop: "8px" }}>
            {summary}
          </p>
        </div>

        <WorkspaceToolbar
          copyValue={cronExpr}
          copied={copied}
          onCopy={onCopy}
          onClear={() => {
            setCronMin("0");
            setCronHour("9");
            setCronDom("*");
            setCronMonth("*");
            setCronDow("1-5");
          }}
          clearLabel={text.clearBtn}
          copyLabel={text.copyBtn}
          copiedLabel={text.copiedBtn}
        />
      </div>
    );
  }

  if (toolId === "json-to-csv") {
    const handleConvertJsonToCsv = () => {
      setJ2cError("");
      if (!j2cInput.trim()) {
        setJ2cOutput("");
        setJ2cError(
          lang === "en"
            ? "Paste a JSON array of objects first."
            : "कृपया ऑब्जेक्ट्स वाली JSON ऐरे पेस्ट करें।"
        );
        return;
      }

      try {
        const parsed = JSON.parse(j2cInput);
        const records = Array.isArray(parsed) ? parsed : [parsed];
        if (
          records.length === 0 ||
          records.some((item) => item === null || typeof item !== "object" || Array.isArray(item))
        ) {
          setJ2cOutput("");
          setJ2cError(
            lang === "en"
              ? "Input must be a non-empty JSON object or array of objects."
              : "इनपुट एक सही JSON ऑब्जेक्ट या ऑब्जेक्ट्स की सूची होनी चाहिए।"
          );
          return;
        }

        const headers = [];
        records.forEach((rec) => {
          Object.keys(rec).forEach((key) => {
            if (!headers.includes(key)) headers.push(key);
          });
        });

        const delim = j2cDelimiter === "\\t" ? "\t" : j2cDelimiter;
        const headerLine = headers.map((h) => escapeCsvCell(h, delim)).join(delim);
        const dataLines = records.map((rec) =>
          headers.map((h) => escapeCsvCell(rec[h], delim)).join(delim)
        );
        setJ2cOutput([headerLine, ...dataLines].join("\n"));
      } catch {
        setJ2cOutput("");
        setJ2cError(
          lang === "en"
            ? "Invalid JSON syntax. Check brackets, quotes, and commas."
            : "अमान्य JSON सिंटैक्स। ब्रैकेट, कोट्स और कॉमा जांचें।"
        );
      }
    };

    const handleDownloadCsv = () => {
      if (!j2cOutput) return;
      const blob = new Blob([j2cOutput], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "converted-data.csv";
      a.click();
      URL.revokeObjectURL(url);
    };

    const handleResetJ2c = () => {
      setJ2cInput(DEFAULT_JSON_ARRAY);
      setJ2cDelimiter(",");
      setJ2cOutput("");
      setJ2cError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "CSV Delimiter" : "CSV विभाजक (Delimiter)"}</label>
          <select
            className="select-input"
            value={j2cDelimiter}
            onChange={(e) => setJ2cDelimiter(e.target.value)}
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value="\t">Tab (TSV)</option>
          </select>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "JSON Array Input" : "JSON ऐरे इनपुट"}</label>
          <textarea rows={6} value={j2cInput} onChange={(e) => setJ2cInput(e.target.value)} />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleConvertJsonToCsv}>
            {lang === "en" ? "Convert to CSV" : "CSV में बदलें"}
          </button>
          {j2cOutput && (
            <button type="button" className="lang-btn" onClick={handleDownloadCsv}>
              {text.downloadBtn} (.csv)
            </button>
          )}
          <WorkspaceToolbar
            copyValue={j2cOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={handleResetJ2c}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {j2cError && <p className="error-text">{j2cError}</p>}

        {j2cOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "CSV Output" : "CSV परिणाम"}</label>
            <pre className="code-output">{j2cOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "html-entity-encoder") {
    const handleEncodeEntities = () => {
      setHtmlEntityError("");
      if (!htmlEntityInput) {
        setHtmlEntityOutput("");
        setHtmlEntityError(
          lang === "en"
            ? "Enter text or HTML snippet to encode."
            : "एनकोड करने के लिए टेक्स्ट या HTML लिखें।"
        );
        return;
      }
      setHtmlEntityOutput(encodeHtmlEntities(htmlEntityInput));
    };

    const handleDecodeEntities = () => {
      setHtmlEntityError("");
      if (!htmlEntityInput.trim()) {
        setHtmlEntityOutput("");
        setHtmlEntityError(
          lang === "en"
            ? "Enter HTML entities to decode."
            : "डिकोड करने के लिए HTML एंटिटीज़ लिखें।"
        );
        return;
      }
      setHtmlEntityOutput(decodeHtmlEntities(htmlEntityInput));
    };

    const handleClearEntities = () => {
      setHtmlEntityInput("");
      setHtmlEntityOutput("");
      setHtmlEntityError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Text or HTML Entities" : "टेक्स्ट या HTML एंटिटीज़"}</label>
          <textarea
            rows={5}
            value={htmlEntityInput}
            onChange={(e) => setHtmlEntityInput(e.target.value)}
            placeholder={
              lang === "en"
                ? 'e.g., <div class="box">A & B</div>'
                : 'जैसे: <div class="box">A & B</div>'
            }
          />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleEncodeEntities}>
            {lang === "en" ? "Encode Entities" : "एंटिटी एनकोड करें"}
          </button>
          <button type="button" className="lang-btn" onClick={handleDecodeEntities}>
            {lang === "en" ? "Decode Entities" : "एंटिटी डिकोड करें"}
          </button>
          <WorkspaceToolbar
            copyValue={htmlEntityOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={handleClearEntities}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {htmlEntityError && <p className="error-text">{htmlEntityError}</p>}

        {htmlEntityOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Result" : "परिणाम"}</label>
            <pre className="code-output">{htmlEntityOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "unix-timestamp-converter") {
    const handleConvertTimestamp = (e) => {
      e.preventDefault();
      setTsError("");
      const trimmed = tsInput.trim();
      const num = Number(trimmed);
      if (!trimmed || !Number.isFinite(num)) {
        setTsDecoded(null);
        setTsError(
          lang === "en"
            ? "Enter a valid numeric Unix timestamp."
            : "कृपया सही संख्यात्मक Unix टाइमस्टैम्प लिखें।"
        );
        return;
      }

      const ms = tsUnit === "milliseconds" ? num : num * 1000;
      const dateObj = new Date(ms);
      if (Number.isNaN(dateObj.getTime())) {
        setTsDecoded(null);
        setTsError(
          lang === "en" ? "Timestamp out of valid date range." : "टाइमस्टैम्प मान्य सीमा से बाहर है।"
        );
        return;
      }

      setTsDecoded({
        iso: dateObj.toISOString(),
        utc: dateObj.toUTCString(),
        local: dateObj.toLocaleString(),
        seconds: Math.floor(ms / 1000),
        milliseconds: Math.round(ms),
      });
    };

    const handleDateToTimestamp = () => {
      setTsError("");
      const parsed = new Date(tsDateInput);
      if (!tsDateInput || Number.isNaN(parsed.getTime())) {
        setTsError(
          lang === "en" ? "Select a valid date and time." : "कृपया सही तारीख और समय चुनें।"
        );
        return;
      }
      const sec = Math.floor(parsed.getTime() / 1000);
      setTsInput(String(sec));
      setTsUnit("seconds");
      setTsDecoded({
        iso: parsed.toISOString(),
        utc: parsed.toUTCString(),
        local: parsed.toLocaleString(),
        seconds: sec,
        milliseconds: parsed.getTime(),
      });
    };

    const handleSetNow = () => {
      const now = new Date();
      const sec = Math.floor(now.getTime() / 1000);
      setTsError("");
      setTsUnit("seconds");
      setTsInput(String(sec));
      setTsDateInput(now.toISOString().slice(0, 16));
      setTsDecoded({
        iso: now.toISOString(),
        utc: now.toUTCString(),
        local: now.toLocaleString(),
        seconds: sec,
        milliseconds: now.getTime(),
      });
    };

    return (
      <div>
        <form onSubmit={handleConvertTimestamp}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Unix Timestamp" : "Unix टाइमस्टैम्प"}</label>
              <input type="text" value={tsInput} onChange={(e) => setTsInput(e.target.value)} />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Unit" : "यूनिट"}</label>
              <select
                className="select-input"
                value={tsUnit}
                onChange={(e) => setTsUnit(e.target.value)}
              >
                <option value="seconds">
                  {lang === "en" ? "Seconds (10 digits)" : "सेकंड (10 अंक)"}
                </option>
                <option value="milliseconds">
                  {lang === "en" ? "Milliseconds (13 digits)" : "मिलीसेकंड (13 अंक)"}
                </option>
              </select>
            </div>
          </div>

          <div className="action-row" style={{ marginBottom: "14px" }}>
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Timestamp to Date" : "टाइमस्टैम्प से तारीख"}
            </button>
            <button type="button" className="lang-btn" onClick={handleSetNow}>
              {lang === "en" ? "Use Current Time" : "वर्तमान समय लें"}
            </button>
          </div>
        </form>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Date & Time to Timestamp" : "तारीख से टाइमस्टैम्प"}</label>
            <input
              type="datetime-local"
              value={tsDateInput}
              onChange={(e) => setTsDateInput(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ display: "flex", alignItems: "flex-end" }}>
            <button type="button" className="lang-btn" onClick={handleDateToTimestamp}>
              {lang === "en" ? "Convert to Unix" : "Unix में बदलें"}
            </button>
          </div>
        </div>

        {tsError && <p className="error-text">{tsError}</p>}

        {tsDecoded && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <pre className="code-output">
              {`Seconds:      ${tsDecoded.seconds}\nMilliseconds: ${tsDecoded.milliseconds}\nLocal Time:   ${tsDecoded.local}\nUTC Time:     ${tsDecoded.utc}\nISO 8601:     ${tsDecoded.iso}`}
            </pre>
            <div style={{ marginTop: "8px" }}>
              <WorkspaceToolbar
                copyValue={String(tsDecoded.seconds)}
                copied={copied}
                onCopy={onCopy}
                copyLabel={text.copyBtn}
                copiedLabel={text.copiedBtn}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "number-base-converter") {
    const handleConvertBase = (e) => {
      e.preventDefault();
      setNumBaseError("");
      const baseNum = Number(numFromBase);
      try {
        const parsed = parseBaseBigInt(numBaseInput, baseNum);
        setNumBaseResult({
          bin: formatBaseBigInt(parsed, 2),
          oct: formatBaseBigInt(parsed, 8),
          dec: formatBaseBigInt(parsed, 10),
          hex: formatBaseBigInt(parsed, 16),
        });
      } catch {
        setNumBaseResult(null);
        setNumBaseError(
          lang === "en"
            ? `Invalid number for Base ${baseNum}. Check allowed digits.`
            : `Base ${baseNum} के लिए अमान्य संख्या। सही अंक लिखें।`
        );
      }
    };

    const handleResetBase = () => {
      setNumBaseInput("255");
      setNumFromBase("10");
      setNumBaseResult(null);
      setNumBaseError("");
    };

    const summaryText = numBaseResult
      ? `Binary: ${numBaseResult.bin}\nOctal: ${numBaseResult.oct}\nDecimal: ${numBaseResult.dec}\nHex: ${numBaseResult.hex}`
      : "";

    return (
      <div>
        <form onSubmit={handleConvertBase}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Input Number" : "इनपुट संख्या"}</label>
              <input
                type="text"
                value={numBaseInput}
                onChange={(e) => setNumBaseInput(e.target.value)}
                placeholder="e.g., 255 or FF or 1010"
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Input Base" : "इनपुट बेस"}</label>
              <select
                className="select-input"
                value={numFromBase}
                onChange={(e) => setNumFromBase(e.target.value)}
              >
                <option value="2">Binary (Base 2: 0-1)</option>
                <option value="8">Octal (Base 8: 0-7)</option>
                <option value="10">Decimal (Base 10: 0-9)</option>
                <option value="16">Hexadecimal (Base 16: 0-9, A-F)</option>
              </select>
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Convert Bases" : "बेस बदलें"}
            </button>
            <WorkspaceToolbar
              copyValue={summaryText}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetBase}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {numBaseError && <p className="error-text">{numBaseError}</p>}

        {numBaseResult && (
          <div className="stats-grid" style={{ marginTop: "16px" }}>
            <div className="stat-box">
              <strong>{numBaseResult.bin}</strong>
              <span>Binary (Base 2)</span>
            </div>
            <div className="stat-box">
              <strong>{numBaseResult.oct}</strong>
              <span>Octal (Base 8)</span>
            </div>
            <div className="stat-box">
              <strong>{numBaseResult.dec}</strong>
              <span>Decimal (Base 10)</span>
            </div>
            <div className="stat-box">
              <strong>{numBaseResult.hex}</strong>
              <span>Hex (Base 16)</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "url-encoder") {
    const handleEncodeUrl = () => {
      setUrlError("");
      if (!urlInput) {
        setUrlOutput("");
        setUrlError(
          lang === "en" ? "Enter text or a URL to encode." : "एनकोड करने के लिए टेक्स्ट या URL लिखें।"
        );
        return;
      }
      try {
        const encoded = urlMode === "full" ? encodeURI(urlInput) : encodeURIComponent(urlInput);
        setUrlOutput(encoded);
      } catch {
        setUrlOutput("");
        setUrlError(lang === "en" ? "Could not encode input." : "इनपुट एनकोड नहीं हो सका।");
      }
    };

    const handleDecodeUrl = () => {
      setUrlError("");
      if (!urlInput.trim()) {
        setUrlOutput("");
        setUrlError(
          lang === "en"
            ? "Enter an encoded URL string to decode."
            : "डिकोड करने के लिए एनकोडेड स्ट्रिंग लिखें।"
        );
        return;
      }
      try {
        const decoded =
          urlMode === "full" ? decodeURI(urlInput.trim()) : decodeURIComponent(urlInput.trim());
        setUrlOutput(decoded);
      } catch {
        setUrlOutput("");
        setUrlError(
          lang === "en"
            ? "Invalid percent-encoded URL sequence."
            : "अमान्य URL एनकोडिंग सीक्वेंस।"
        );
      }
    };

    const handleClearUrl = () => {
      setUrlInput("");
      setUrlMode("component");
      setUrlOutput("");
      setUrlError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Encoding Mode" : "एनकोडिंग प्रकार"}</label>
          <select
            className="select-input"
            value={urlMode}
            onChange={(e) => setUrlMode(e.target.value)}
          >
            <option value="component">
              {lang === "en"
                ? "Component / Query Value (encodeURIComponent)"
                : "क्वेरी / पैरामीटर मान (encodeURIComponent)"}
            </option>
            <option value="full">
              {lang === "en" ? "Full URL (encodeURI)" : "पूरा URL (encodeURI)"}
            </option>
          </select>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Text or URL" : "टेक्स्ट या URL"}</label>
          <textarea
            rows={4}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              lang === "en"
                ? "e.g., hello world & global tech tools"
                : "जैसे: नमस्ते दुनिया & global tech tools"
            }
          />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleEncodeUrl}>
            {lang === "en" ? "Encode URL" : "URL एनकोड करें"}
          </button>
          <button type="button" className="lang-btn" onClick={handleDecodeUrl}>
            {lang === "en" ? "Decode URL" : "URL डिकोड करें"}
          </button>
          <WorkspaceToolbar
            copyValue={urlOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={handleClearUrl}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {urlError && <p className="error-text">{urlError}</p>}

        {urlOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Output" : "परिणाम"}</label>
            <pre className="code-output">{urlOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "csv-to-json") {
    const handleConvertCsv = () => {
      setCsvError("");
      if (!csvInput.trim()) {
        setCsvJsonOutput("");
        setCsvError(
          lang === "en"
            ? "Paste CSV rows with headers first."
            : "कृपया हेडर के साथ CSV डेटा पेस्ट करें।"
        );
        return;
      }

      try {
        const delim = csvDelimiter === "\\t" ? "\t" : csvDelimiter;
        const rows = parseCsvRows(csvInput, delim);
        if (rows.length < 2) {
          setCsvJsonOutput("");
          setCsvError(
            lang === "en"
              ? "Include a header row and at least one data row."
              : "कृपया हेडर पंक्ति और कम से कम एक डेटा पंक्ति लिखें।"
          );
          return;
        }

        const headers = rows[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
        const dataObjects = rows.slice(1).map((r) => {
          const obj = {};
          headers.forEach((key, idx) => {
            obj[key] = (r[idx] ?? "").trim();
          });
          return obj;
        });

        setCsvJsonOutput(JSON.stringify(dataObjects, null, 2));
      } catch {
        setCsvJsonOutput("");
        setCsvError(
          lang === "en"
            ? "Could not parse CSV. Check quotes and delimiters."
            : "CSV पार्स नहीं हो सकी। कॉमा या कोट्स जांचें।"
        );
      }
    };

    const handleResetCsv = () => {
      setCsvInput(DEFAULT_CSV);
      setCsvDelimiter(",");
      setCsvJsonOutput("");
      setCsvError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Delimiter" : "विभाजक (Delimiter)"}</label>
          <select
            className="select-input"
            value={csvDelimiter}
            onChange={(e) => setCsvDelimiter(e.target.value)}
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value="\t">Tab (TSV)</option>
          </select>
        </div>

        <div className="form-group">
          <label>
            {lang === "en" ? "CSV Input (First Row = Headers)" : "CSV इनपुट (पहली पंक्ति = हेडर)"}
          </label>
          <textarea rows={6} value={csvInput} onChange={(e) => setCsvInput(e.target.value)} />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleConvertCsv}>
            {lang === "en" ? "Convert to JSON" : "JSON में बदलें"}
          </button>
          <WorkspaceToolbar
            copyValue={csvJsonOutput}
            copied={copied}
            onCopy={onCopy}
            onClear={handleResetCsv}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {csvError && <p className="error-text">{csvError}</p>}

        {csvJsonOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "JSON Output" : "JSON परिणाम"}</label>
            <pre className="code-output">{csvJsonOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "json-formatter") {
    const handleFormatJson = () => {
      try {
        const parsed = JSON.parse(jsonInput);
        setJsonOutput(JSON.stringify(parsed, null, 2));
        setJsonError("");
      } catch (err) {
        setJsonOutput("");
        setJsonError(err.message || "Invalid JSON");
      }
    };

    const handleMinifyJson = () => {
      try {
        const parsed = JSON.parse(jsonInput);
        setJsonOutput(JSON.stringify(parsed));
        setJsonError("");
      } catch (err) {
        setJsonOutput("");
        setJsonError(err.message || "Invalid JSON");
      }
    };

    const handleResetJson = () => {
      setJsonInput(DEFAULT_JSON);
      setJsonOutput("");
      setJsonError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Input JSON" : "इनपुट JSON"}</label>
          <textarea rows={7} value={jsonInput} onChange={(e) => setJsonInput(e.target.value)} />
        </div>
        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleFormatJson}>
            {lang === "en" ? "Format (Beautify)" : "फ़ॉर्मेट करें"}
          </button>
          <button type="button" className="lang-btn" onClick={handleMinifyJson}>
            {lang === "en" ? "Minify" : "छोटा करें (Minify)"}
          </button>
          <button type="button" className="clear-btn" onClick={handleResetJson}>
            {text.clearBtn}
          </button>
        </div>
        {jsonError && <p className="error-text">{jsonError}</p>}
        {jsonOutput && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Formatted Output" : "तैयार JSON"}</label>
            <pre className="code-output">{jsonOutput}</pre>
            <div style={{ marginTop: "8px" }}>
              <WorkspaceToolbar
                copyValue={jsonOutput}
                copied={copied}
                onCopy={onCopy}
                copyLabel={text.copyBtn}
                copiedLabel={text.copiedBtn}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "password-generator") {
    const handleGeneratePassword = (e) => {
      e.preventDefault();
      setPwError("");
      let pool = "";
      if (pwUpper) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (pwLower) pool += "abcdefghijklmnopqrstuvwxyz";
      if (pwNumbers) pool += "0123456789";
      if (pwSymbols) pool += "!@#$%^&*()-_=+[]{}";

      if (!pool) {
        setPwError(
          lang === "en"
            ? "Select at least one character type."
            : "कम से कम एक अक्षर प्रकार चुनें।"
        );
        return;
      }

      const len = Math.min(64, Math.max(8, Number(pwLength) || 16));
      const randomValues = new Uint32Array(len);
      window.crypto.getRandomValues(randomValues);
      let result = "";
      for (let i = 0; i < len; i += 1) {
        result += pool[randomValues[i] % pool.length];
      }
      setGeneratedPw(result);
    };

    const handleClearPassword = () => {
      setGeneratedPw("");
      setPwError("");
    };

    return (
      <div>
        <form onSubmit={handleGeneratePassword}>
          <div className="form-group">
            <label>{lang === "en" ? "Password Length (8–64)" : "पासवर्ड लंबाई (8–64)"}</label>
            <input
              type="number"
              min={8}
              max={64}
              value={pwLength}
              onChange={(e) => setPwLength(e.target.value)}
            />
          </div>
          <div className="action-row" style={{ marginBottom: "12px" }}>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={pwUpper}
                onChange={(e) => setPwUpper(e.target.checked)}
              />
              <span>A-Z</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={pwLower}
                onChange={(e) => setPwLower(e.target.checked)}
              />
              <span>a-z</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={pwNumbers}
                onChange={(e) => setPwNumbers(e.target.checked)}
              />
              <span>0-9</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={pwSymbols}
                onChange={(e) => setPwSymbols(e.target.checked)}
              />
              <span>!@#$%</span>
            </label>
          </div>
          <button type="submit" className="submit-btn">
            {lang === "en" ? "Generate Password" : "पासवर्ड बनाएं"}
          </button>
        </form>
        {pwError && <p className="error-text">{pwError}</p>}
        {generatedPw && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <pre className="code-output">{generatedPw}</pre>
            <div style={{ marginTop: "8px" }}>
              <WorkspaceToolbar
                copyValue={generatedPw}
                copied={copied}
                onCopy={onCopy}
                onClear={handleClearPassword}
                clearLabel={text.clearBtn}
                copyLabel={text.copyBtn}
                copiedLabel={text.copiedBtn}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "base64-tool") {
    const handleEncode = () => {
      setB64Error("");
      if (!b64Input) {
        setB64Output("");
        setB64Error(
          lang === "en" ? "Please enter text to encode." : "कृपया एनकोड करने के लिए टेक्स्ट लिखें।"
        );
        return;
      }
      try {
        setB64Output(encodeUtf8Base64(b64Input));
      } catch {
        setB64Output("");
        setB64Error(lang === "en" ? "Encoding failed." : "एनकोडिंग में त्रुटि आई।");
      }
    };

    const handleDecode = () => {
      setB64Error("");
      if (!b64Input.trim()) {
        setB64Output("");
        setB64Error(
          lang === "en"
            ? "Please enter Base64 text to decode."
            : "कृपया डिकोड करने के लिए Base64 टेक्स्ट लिखें।"
        );
        return;
      }
      try {
        setB64Output(decodeUtf8Base64(b64Input));
      } catch {
        setB64Output("");
        setB64Error(lang === "en" ? "Invalid Base64 input." : "अमान्य Base64 टेक्स्ट।");
      }
    };

    const handleClearB64 = () => {
      setB64Input("");
      setB64Output("");
      setB64Error("");
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Plain Text or Base64 String" : "सादा टेक्स्ट या Base64 स्ट्रिंग"}
          </label>
          <textarea
            rows={5}
            value={b64Input}
            onChange={(e) => setB64Input(e.target.value)}
            placeholder={
              lang === "en"
                ? "Type text to encode or paste Base64 to decode..."
                : "एनकोड करने के लिए टेक्स्ट लिखें या डिकोड करने के लिए Base64 पेस्ट करें..."
            }
          />
        </div>
        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleEncode}>
            {lang === "en" ? "Encode Base64" : "Base64 एनकोड करें"}
          </button>
          <button type="button" className="lang-btn" onClick={handleDecode}>
            {lang === "en" ? "Decode Base64" : "Base64 डिकोड करें"}
          </button>
          <WorkspaceToolbar
            copyValue={b64Output}
            copied={copied}
            onCopy={onCopy}
            onClear={handleClearB64}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
        {b64Error && <p className="error-text">{b64Error}</p>}
        {b64Output && (
          <div className="form-group" style={{ marginTop: "14px" }}>
            <label>{lang === "en" ? "Result" : "परिणाम"}</label>
            <pre className="code-output">{b64Output}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "uuid-hash-generator") {
    const handleGenerateUuids = (count) => {
      const next = Array.from({ length: count }, () => generateUuidV4());
      setUuidList(next);
    };

    const handleComputeHash = async (e) => {
      e.preventDefault();
      setHashError("");
      if (!hashInput) {
        setHashOutput("");
        setHashError(
          lang === "en" ? "Enter text to generate a SHA hash." : "हैश बनाने के लिए टेक्स्ट लिखें।"
        );
        return;
      }
      try {
        const digest = await computeShaHex(hashAlgo, hashInput);
        setHashOutput(digest);
      } catch {
        setHashOutput("");
        setHashError(
          lang === "en"
            ? "Web Crypto SHA hashing is unavailable in this browser context."
            : "इस ब्राउज़र में SHA हैशिंग उपलब्ध नहीं है।"
        );
      }
    };

    const joinedUuids = uuidList.join("\n");

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "UUID v4 Generator" : "UUID v4 जनरेटर"}</label>
          <pre className="code-output">{joinedUuids}</pre>
          <div className="action-row">
            <button type="button" className="submit-btn" onClick={() => handleGenerateUuids(1)}>
              {lang === "en" ? "Generate 1 UUID" : "1 UUID बनाएं"}
            </button>
            <button type="button" className="lang-btn" onClick={() => handleGenerateUuids(5)}>
              {lang === "en" ? "Generate 5 UUIDs" : "5 UUID बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={joinedUuids}
              copied={copied}
              onCopy={onCopy}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </div>

        <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid var(--border)" }} />

        <form onSubmit={handleComputeHash}>
          <div className="form-group">
            <label>{lang === "en" ? "SHA Checksum / Hash Text" : "SHA हैश के लिए टेक्स्ट"}</label>
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="Global Tech Tools"
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Algorithm" : "एल्गोरिद्म"}</label>
            <select
              className="select-input"
              value={hashAlgo}
              onChange={(e) => setHashAlgo(e.target.value)}
            >
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-512">SHA-512</option>
              <option value="SHA-1">SHA-1</option>
            </select>
          </div>
          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate Hash" : "हैश बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={hashOutput}
              copied={copied}
              onCopy={onCopy}
              onClear={() => {
                setHashInput("");
                setHashOutput("");
                setHashError("");
              }}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {hashError && <p className="error-text">{hashError}</p>}
        {hashOutput && (
          <div className="form-group" style={{ marginTop: "12px" }}>
            <pre className="code-output">{hashOutput}</pre>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "jwt-decoder") {
    const handleDecodeJwt = (e) => {
      e.preventDefault();
      setJwtError("");
      setJwtDecoded(null);
      const parts = jwtInput.trim().split(".");
      if (parts.length < 2) {
        setJwtError(
          lang === "en"
            ? "Invalid JWT format (expected header.payload.signature)."
            : "अमान्य JWT फ़ॉर्मेट (header.payload.signature अपेक्षित है)।"
        );
        return;
      }
      try {
        const header = decodeBase64UrlJson(parts[0]);
        const payload = decodeBase64UrlJson(parts[1]);
        setJwtDecoded({
          headerStr: JSON.stringify(header, null, 2),
          payloadStr: JSON.stringify(payload, null, 2),
        });
      } catch {
        setJwtError(
          lang === "en"
            ? "Could not decode JWT header or payload."
            : "JWT हेडर या पेलोड डिकोड नहीं हो सका।"
        );
      }
    };

    return (
      <div>
        <form onSubmit={handleDecodeJwt}>
          <div className="form-group">
            <label>{lang === "en" ? "Paste JWT Token" : "JWT टोकन पेस्ट करें"}</label>
            <textarea
              rows={4}
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            />
          </div>
          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Decode JWT" : "JWT डिकोड करें"}
            </button>
            <WorkspaceToolbar
              copyValue={jwtDecoded ? jwtDecoded.payloadStr : ""}
              copied={copied}
              onCopy={onCopy}
              onClear={() => {
                setJwtInput("");
                setJwtDecoded(null);
                setJwtError("");
              }}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {jwtError && <p className="error-text">{jwtError}</p>}

        {jwtDecoded && (
          <div className="two-col-inputs" style={{ marginTop: "14px" }}>
            <div className="form-group">
              <label>{lang === "en" ? "Header" : "हेडर"}</label>
              <pre className="code-output">{jwtDecoded.headerStr}</pre>
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Payload" : "पेलोड"}</label>
              <pre className="code-output">{jwtDecoded.payloadStr}</pre>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}