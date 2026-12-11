import { useRef, useState } from "react";
import { Download } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function parseHexToRgb(hexStr) {
  const cleaned = hexStr.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b, hex: `#${cleaned.toUpperCase()}` };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b, hex: `#${cleaned.toUpperCase()}` };
  }
  return null;
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  const l = (max + min) / 2;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === rn) {
      h = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return {
    h,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance({ r, g, b }) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function canvasToBlobAsync(canvas, type, q) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, q);
  });
}

export default function ImageToolsWorkspace({ toolId = "image-resizer", lang, text, copied, onCopy }) {
  const [imgSrc, setImgSrc] = useState("");
  const [originalDims, setOriginalDims] = useState(null);
  const [imgWidth, setImgWidth] = useState(800);
  const [imgHeight, setImgHeight] = useState(600);
  const [aspectRatio, setAspectRatio] = useState(800 / 600);
  const [lockRatio, setLockRatio] = useState(true);
  const [resizedDataUrl, setResizedDataUrl] = useState("");
  const [imgError, setImgError] = useState("");

  const [convSrc, setConvSrc] = useState("");
  const [convFileName, setConvFileName] = useState("converted-image");
  const [targetFormat, setTargetFormat] = useState("image/webp");
  const [quality, setQuality] = useState(0.9);
  const [convertedUrl, setConvertedUrl] = useState("");
  const [convError, setConvError] = useState("");

  const [compSrc, setCompSrc] = useState("");
  const [compFileName, setCompFileName] = useState("compressed-image");
  const [compOriginalBytes, setCompOriginalBytes] = useState(0);
  const [compFormat, setCompFormat] = useState("image/jpeg");
  const [compQuality, setCompQuality] = useState(0.72);
  const [compMaxWidth, setCompMaxWidth] = useState("");
  const [compResultUrl, setCompResultUrl] = useState("");
  const [compResultBytes, setCompResultBytes] = useState(0);
  const [compError, setCompError] = useState("");

  const [arOrigW, setArOrigW] = useState("1920");
  const [arOrigH, setArOrigH] = useState("1080");
  const [arNewW, setArNewW] = useState("1280");
  const [arNewH, setArNewH] = useState("720");

  const [hexInput, setHexInput] = useState("#2563EB");

  const [cropSrc, setCropSrc] = useState("");
  const [cropNatDims, setCropNatDims] = useState(null);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(400);
  const [cropH, setCropH] = useState(400);
  const [croppedUrl, setCroppedUrl] = useState("");
  const [cropError, setCropError] = useState("");

  const pickerCanvasRef = useRef(null);
  const [pickerLoaded, setPickerLoaded] = useState(false);
  const [pickedColor, setPickedColor] = useState({
    hex: "#2563EB",
    rgb: "rgb(37, 99, 235)",
    hsl: "hsl(221, 83%, 53%)",
  });
  const [pickerError, setPickerError] = useState("");

  const [b64ImgDataUrl, setB64ImgDataUrl] = useState("");
  const [b64ImgName, setB64ImgName] = useState("");
  const [b64ImgError, setB64ImgError] = useState("");

  const [svgCode, setSvgCode] = useState(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" rx="28" fill="#2563eb"/><circle cx="120" cy="120" r="64" fill="#ffffff"/></svg>'
  );
  const [svgScale, setSvgScale] = useState("2");
  const [svgFormat, setSvgFormat] = useState("image/png");
  const [svgPngUrl, setSvgPngUrl] = useState("");
  const [svgError, setSvgError] = useState("");

  const [examSrc, setExamSrc] = useState("");
  const [examWidth, setExamWidth] = useState("200");
  const [examHeight, setExamHeight] = useState("230");
  const [examTargetKb, setExamTargetKb] = useState("45");
  const [examOutUrl, setExamOutUrl] = useState("");
  const [examOutKb, setExamOutKb] = useState("");
  const [examError, setExamError] = useState("");

  const [wmSrc, setWmSrc] = useState("");
  const [wmText, setWmText] = useState("© Global Tech Tools");
  const [wmOpacity, setWmOpacity] = useState("0.45");
  const [wmPosition, setWmPosition] = useState("bottom-right");
  const [wmOutUrl, setWmOutUrl] = useState("");
  const [wmError, setWmError] = useState("");

  const [fgColor, setFgColor] = useState("#0F172A");
  const [bgColor, setBgColor] = useState("#FFFFFF");

  const [favSrc, setFavSrc] = useState("");
  const [favIcons, setFavIcons] = useState([]);
  const [favError, setFavError] = useState("");

  const [flipSrc, setFlipSrc] = useState("");
  const [flipAngle, setFlipAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [flipOutUrl, setFlipOutUrl] = useState("");
  const [flipError, setFlipError] = useState("");

  const [dpiWidthPx, setDpiWidthPx] = useState("3000");
  const [dpiHeightPx, setDpiHeightPx] = useState("2400");
  const [dpiValue, setDpiValue] = useState("300");

  const [fltSrc, setFltSrc] = useState("");
  const [fltMode, setFltMode] = useState("grayscale(100%)");
  const [fltOutUrl, setFltOutUrl] = useState("");
  const [fltError, setFltError] = useState("");

  const [frmSrc, setFrmSrc] = useState("");
  const [frmPadPx, setFrmPadPx] = useState("32");
  const [frmColor, setFrmColor] = useState("#FFFFFF");
  const [frmOutUrl, setFrmOutUrl] = useState("");
  const [frmError, setFrmError] = useState("");

  const [shadeBaseHex, setShadeBaseHex] = useState("#2563EB");

  if (toolId === "image-grayscale-sepia") {
    const handleFltUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setFltError("");
      setFltOutUrl("");
      if (!file.type.startsWith("image/")) {
        setFltError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज फ़ाइल चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setFltSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleApplyFilter = () => {
      setFltError("");
      if (!fltSrc) {
        setFltError(lang === "en" ? "Select an image first." : "पहले इमेज चुनें।");
        return;
      }
      const im = new window.Image();
      im.onload = () => {
        const w = im.naturalWidth || 800;
        const h = im.naturalHeight || 600;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.filter = fltMode;
        ctx.drawImage(im, 0, 0, w, h);
        setFltOutUrl(canvas.toDataURL("image/png"));
      };
      im.src = fltSrc;
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image" : "इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleFltUpload} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Visual Filter" : "फ़िल्टर चुनें"}</label>
          <select
            className="select-input"
            value={fltMode}
            onChange={(e) => setFltMode(e.target.value)}
          >
            <option value="grayscale(100%)">Black &amp; White (Grayscale 100%)</option>
            <option value="sepia(85%)">Vintage Sepia Tone</option>
            <option value="contrast(125%) saturate(130%)">Vivid High Contrast</option>
            <option value="invert(100%)">Invert Colors (Negative)</option>
            <option value="blur(4px)">Soft Gaussian Blur (4px)</option>
          </select>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleApplyFilter}>
            {lang === "en" ? "Apply Filter" : "फ़िल्टर लागू करें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setFltSrc("");
              setFltOutUrl("");
              setFltError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {fltError && <p className="error-text">{fltError}</p>}

        {fltOutUrl && (
          <div className="preview-box">
            <img src={fltOutUrl} alt="Filtered preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a href={fltOutUrl} download="filtered-image.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "image-border-framer") {
    const handleFrmUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setFrmError("");
      setFrmOutUrl("");
      if (!file.type.startsWith("image/")) {
        setFrmError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज फ़ाइल चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setFrmSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleBuildFrame = () => {
      setFrmError("");
      if (!frmSrc) {
        setFrmError(lang === "en" ? "Select an image first." : "पहले इमेज चुनें।");
        return;
      }
      const pad = Math.max(4, Math.min(400, Number(frmPadPx) || 32));
      const im = new window.Image();
      im.onload = () => {
        const w = (im.naturalWidth || 600) + pad * 2;
        const h = (im.naturalHeight || 400) + pad * 2;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = frmColor || "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, pad, pad);
        setFrmOutUrl(canvas.toDataURL("image/png"));
      };
      im.src = frmSrc;
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image" : "इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleFrmUpload} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Border Thickness (px)" : "बॉर्डर चौड़ाई (px)"}</label>
            <input
              type="number"
              min="4"
              max="400"
              value={frmPadPx}
              onChange={(e) => setFrmPadPx(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Frame Color" : "फ़्रेम का रंग"}</label>
            <input
              type="color"
              value={frmColor}
              onChange={(e) => setFrmColor(e.target.value)}
              style={{ width: "100%", height: "42px" }}
            />
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleBuildFrame}>
            {lang === "en" ? "Add Frame Border" : "बॉर्डर फ़्रेम जोड़ें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setFrmSrc("");
              setFrmOutUrl("");
              setFrmError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {frmError && <p className="error-text">{frmError}</p>}

        {frmOutUrl && (
          <div className="preview-box">
            <img src={frmOutUrl} alt="Framed preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a href={frmOutUrl} download="framed-image.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "palette-shades-generator") {
    const baseRgb = parseHexToRgb(shadeBaseHex) || { r: 37, g: 99, b: 235, hex: "#2563EB" };
    const steps = [0.8, 0.55, 0.3, 0, -0.25, -0.5, -0.72];
    const swatches = steps.map((factor) => {
      const mix = (ch) =>
        factor >= 0 ? Math.round(ch + (255 - ch) * factor) : Math.round(ch * (1 + factor));
      const r = mix(baseRgb.r);
      const g = mix(baseRgb.g);
      const b = mix(baseRgb.b);
      return {
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
      };
    });

    const allHexList = swatches.map((s) => s.hex).join(", ");

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Base Brand Color (HEX)" : "मुख्य ब्रांड कलर (HEX)"}</label>
            <input
              type="text"
              value={shadeBaseHex}
              onChange={(e) => setShadeBaseHex(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Pick Color" : "रंग चुनें"}</label>
            <input
              type="color"
              value={baseRgb.hex.length === 7 ? baseRgb.hex : "#2563EB"}
              onChange={(e) => setShadeBaseHex(e.target.value.toUpperCase())}
              style={{ width: "100%", height: "42px" }}
            />
          </div>
        </div>

        <div className="stats-grid">
          {swatches.map((s, idx) => (
            <div key={`${s.hex}-${idx}`} className="stat-box" style={{ textAlign: "center" }}>
              <div
                style={{
                  height: "38px",
                  borderRadius: "6px",
                  backgroundColor: s.hex,
                  border: "1px solid var(--border)",
                  marginBottom: "6px",
                }}
              />
              <strong>{s.hex}</strong>
              <span>{s.rgb}</span>
            </div>
          ))}
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={allHexList}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setShadeBaseHex("#2563EB")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "favicon-generator") {
    const handleFavUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setFavError("");
      setFavIcons([]);
      if (!file.type.startsWith("image/")) {
        setFavError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setFavSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleBuildFavicons = () => {
      setFavError("");
      if (!favSrc) {
        setFavError(
          lang === "en" ? "Upload a square logo or image first." : "पहले लोगो या इमेज चुनें।"
        );
        return;
      }
      const sizes = [16, 32, 48, 180, 192, 512];
      const im = new window.Image();
      im.onload = () => {
        const generated = sizes.map((sz) => {
          const canvas = document.createElement("canvas");
          canvas.width = sz;
          canvas.height = sz;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(im, 0, 0, sz, sz);
          }
          return {
            size: sz,
            label:
              sz === 180
                ? "apple-touch-icon-180x180.png"
                : sz === 192
                  ? "android-chrome-192x192.png"
                  : sz === 512
                    ? "android-chrome-512x512.png"
                    : `favicon-${sz}x${sz}.png`,
            url: canvas.toDataURL("image/png"),
          };
        });
        setFavIcons(generated);
      };
      im.src = favSrc;
    };

    const htmlTags = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon-180x180.png" />`;

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Select Logo / Icon Image (512×512+ recommended)"
              : "लोगो / आइकन इमेज चुनें"}
          </label>
          <input type="file" accept="image/*" onChange={handleFavUpload} />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleBuildFavicons}>
            {lang === "en" ? "Generate Favicon Pack" : "फ़ेविकॉन पैक बनाएं"}
          </button>
          <WorkspaceToolbar
            copyValue={favIcons.length ? htmlTags : ""}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setFavSrc("");
              setFavIcons([]);
              setFavError("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>

        {favError && <p className="error-text">{favError}</p>}

        {favIcons.length > 0 && (
          <>
            <div className="stats-grid" style={{ marginTop: "14px" }}>
              {favIcons.map((item) => (
                <div key={item.size} className="stat-box" style={{ textAlign: "center" }}>
                  <img
                    src={item.url}
                    alt={item.label}
                    style={{
                      width: `${Math.min(64, item.size)}px`,
                      height: `${Math.min(64, item.size)}px`,
                      margin: "0 auto 8px",
                    }}
                  />
                  <strong>
                    {item.size}×{item.size}
                  </strong>
                  <a
                    href={item.url}
                    download={item.label}
                    className="tool-link"
                    style={{ justifyContent: "center", marginTop: "6px" }}
                  >
                    <Download size={14} /> PNG
                  </a>
                </div>
              ))}
            </div>

            <div className="form-group" style={{ marginTop: "14px" }}>
              <label>{lang === "en" ? "HTML Head Tags" : "HTML हेड टैग"}</label>
              <pre className="code-output">{htmlTags}</pre>
            </div>
          </>
        )}
      </div>
    );
  }

  if (toolId === "image-flip-rotator") {
    const handleFlipUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setFlipError("");
      setFlipOutUrl("");
      if (!file.type.startsWith("image/")) {
        setFlipError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setFlipSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleRenderTransform = () => {
      setFlipError("");
      if (!flipSrc) {
        setFlipError(lang === "en" ? "Select an image first." : "पहले इमेज चुनें।");
        return;
      }
      const im = new window.Image();
      im.onload = () => {
        const w = im.naturalWidth || 600;
        const h = im.naturalHeight || 400;
        const rad = ((flipAngle % 360) * Math.PI) / 180;
        const swap = flipAngle % 180 !== 0;
        const outW = swap ? h : w;
        const outH = swap ? w : h;

        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.translate(outW / 2, outH / 2);
        ctx.rotate(rad);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.drawImage(im, -w / 2, -h / 2, w, h);
        setFlipOutUrl(canvas.toDataURL("image/png"));
      };
      im.src = flipSrc;
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image" : "इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleFlipUpload} />
        </div>

        <div className="action-row" style={{ marginBottom: "12px" }}>
          <button
            type="button"
            className="lang-btn"
            onClick={() => setFlipAngle((a) => (a + 90) % 360)}
          >
            {lang === "en" ? `Rotate +90° (${flipAngle}°)` : `रोटेट +90° (${flipAngle}°)`}
          </button>
          <button type="button" className="lang-btn" onClick={() => setFlipH((v) => !v)}>
            {lang === "en"
              ? `Flip Horizontal (${flipH ? "ON" : "OFF"})`
              : `हॉरिज़ॉन्टल फ़्लिप (${flipH ? "ON" : "OFF"})`}
          </button>
          <button type="button" className="lang-btn" onClick={() => setFlipV((v) => !v)}>
            {lang === "en"
              ? `Flip Vertical (${flipV ? "ON" : "OFF"})`
              : `वर्टिकल फ़्लिप (${flipV ? "ON" : "OFF"})`}
          </button>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleRenderTransform}>
            {lang === "en" ? "Apply Transform" : "परिवर्तन लागू करें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setFlipSrc("");
              setFlipAngle(0);
              setFlipH(false);
              setFlipV(false);
              setFlipOutUrl("");
              setFlipError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {flipError && <p className="error-text">{flipError}</p>}

        {flipOutUrl && (
          <div className="preview-box">
            <img src={flipOutUrl} alt="Transformed preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={flipOutUrl}
                download="transformed-image.png"
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "aspect-dpi-calculator") {
    const pxW = Math.max(1, Number(dpiWidthPx) || 3000);
    const pxH = Math.max(1, Number(dpiHeightPx) || 2400);
    const dpi = Math.max(1, Number(dpiValue) || 300);

    const widthIn = (pxW / dpi).toFixed(2);
    const heightIn = (pxH / dpi).toFixed(2);
    const widthCm = ((pxW / dpi) * 2.54).toFixed(2);
    const heightCm = ((pxH / dpi) * 2.54).toFixed(2);
    const megapixels = ((pxW * pxH) / 1_000_000).toFixed(2);
    const dpiSummary = `Print Size (${dpi} DPI): ${widthIn} x ${heightIn} in (${widthCm} x ${heightCm} cm) • ${megapixels} MP`;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Image Width (px)" : "इमेज चौड़ाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={dpiWidthPx}
              onChange={(e) => setDpiWidthPx(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Image Height (px)" : "इमेज ऊंचाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={dpiHeightPx}
              onChange={(e) => setDpiHeightPx(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Print Resolution (DPI / PPI)" : "प्रिंट रिज़ॉल्यूशन (DPI)"}</label>
          <select
            className="select-input"
            value={dpiValue}
            onChange={(e) => setDpiValue(e.target.value)}
          >
            <option value="300">300 DPI (High-Quality Photo / Magazine Print)</option>
            <option value="150">150 DPI (Standard Poster / Flyer)</option>
            <option value="72">72 PPI (Web / Screen Display)</option>
          </select>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>
              {widthIn} × {heightIn} in
            </strong>
            <span>{lang === "en" ? "Print Size (Inches)" : "प्रिंट आकार (इंच)"}</span>
          </div>
          <div className="stat-box">
            <strong>
              {widthCm} × {heightCm} cm
            </strong>
            <span>{lang === "en" ? "Print Size (cm)" : "प्रिंट आकार (सेमी)"}</span>
          </div>
          <div className="stat-box">
            <strong>{megapixels} MP</strong>
            <span>{lang === "en" ? "Megapixels" : "मेगापिक्सेल"}</span>
          </div>
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={dpiSummary}
            copied={copied}
            onCopy={onCopy}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "exam-photo-resizer") {
    const handleExamUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setExamError("");
      setExamOutUrl("");
      setExamOutKb("");
      if (!file.type.startsWith("image/")) {
        setExamError(lang === "en" ? "Please choose an image file." : "कृपया इमेज फ़ाइल चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setExamSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleBuildExamPhoto = () => {
      setExamError("");
      if (!examSrc) {
        setExamError(lang === "en" ? "Select an image first." : "पहले फ़ोटो या हस्ताक्षर इमेज चुनें।");
        return;
      }
      const w = Math.max(40, Math.min(2000, Number(examWidth) || 200));
      const h = Math.max(40, Math.min(2000, Number(examHeight) || 230));
      const maxBytes = Math.max(5, Number(examTargetKb) || 50) * 1024;

      const im = new window.Image();
      im.onload = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(im, 0, 0, w, h);

        let low = 0.15;
        let high = 0.96;
        let bestBlob = await canvasToBlobAsync(canvas, "image/jpeg", 0.7);

        for (let step = 0; step < 7; step += 1) {
          const mid = (low + high) / 2;
          const blob = await canvasToBlobAsync(canvas, "image/jpeg", mid);
          if (!blob) break;
          if (blob.size <= maxBytes) {
            bestBlob = blob;
            low = mid;
          } else {
            high = mid;
          }
        }

        if (!bestBlob) {
          setExamError(lang === "en" ? "Could not resize image." : "इमेज प्रोसेस नहीं हो सकी।");
          return;
        }
        const url = URL.createObjectURL(bestBlob);
        setExamOutUrl((prev) => {
          if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
          return url;
        });
        setExamOutKb((bestBlob.size / 1024).toFixed(1));
      };
      im.src = examSrc;
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Select Photo or Signature Image" : "फ़ोटो या हस्ताक्षर इमेज चुनें"}
          </label>
          <input type="file" accept="image/*" onChange={handleExamUpload} />
        </div>

        <div className="action-row" style={{ marginBottom: "12px" }}>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setExamWidth("200");
              setExamHeight("230");
              setExamTargetKb("45");
            }}
          >
            {lang === "en" ? "Passport Photo (200×230, 45KB)" : "पासपोर्ट फ़ोटो (200×230, 45KB)"}
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setExamWidth("140");
              setExamHeight("60");
              setExamTargetKb("18");
            }}
          >
            {lang === "en" ? "Signature (140×60, 18KB)" : "हस्ताक्षर (140×60, 18KB)"}
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setExamWidth("300");
              setExamHeight("300");
              setExamTargetKb("90");
            }}
          >
            {lang === "en" ? "Square ID (300×300, 90KB)" : "स्क्वायर ID (300×300, 90KB)"}
          </button>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Width (px)" : "चौड़ाई (px)"}</label>
            <input type="number" value={examWidth} onChange={(e) => setExamWidth(e.target.value)} />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Height (px)" : "ऊंचाई (px)"}</label>
            <input
              type="number"
              value={examHeight}
              onChange={(e) => setExamHeight(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Target Max File Size (KB)" : "अधिकतम फ़ाइल साइज़ (KB)"}</label>
          <input
            type="number"
            min="5"
            max="2000"
            value={examTargetKb}
            onChange={(e) => setExamTargetKb(e.target.value)}
          />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleBuildExamPhoto}>
            {lang === "en" ? "Resize to Target KB" : "फ़ोटो रिसाइज़ करें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (examOutUrl && examOutUrl.startsWith("blob:")) URL.revokeObjectURL(examOutUrl);
              setExamSrc("");
              setExamOutUrl("");
              setExamOutKb("");
              setExamError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {examError && <p className="error-text">{examError}</p>}

        {examOutUrl && (
          <div className="preview-box">
            <p className="form-status" style={{ marginBottom: "8px" }}>
              {lang === "en"
                ? `Output: ${examWidth}×${examHeight} px • ${examOutKb} KB (JPG)`
                : `परिणाम: ${examWidth}×${examHeight} px • ${examOutKb} KB (JPG)`}
            </p>
            <img src={examOutUrl} alt="Resized ID preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={examOutUrl}
                download="id-photo-resized.jpg"
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.jpg)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "image-watermark-tool") {
    const handleWmUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setWmError("");
      setWmOutUrl("");
      if (!file.type.startsWith("image/")) {
        setWmError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज फ़ाइल चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setWmSrc(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    const handleApplyWatermark = () => {
      setWmError("");
      if (!wmSrc) {
        setWmError(lang === "en" ? "Select an image first." : "पहले इमेज चुनें।");
        return;
      }
      if (!wmText.trim()) {
        setWmError(lang === "en" ? "Enter watermark text." : "वॉटरमार्क टेक्स्ट लिखें।");
        return;
      }

      const im = new window.Image();
      im.onload = () => {
        const w = im.naturalWidth || 800;
        const h = im.naturalHeight || 600;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(im, 0, 0, w, h);
        const fontSize = Math.max(18, Math.round(w * 0.04));
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, Number(wmOpacity) || 0.45));

        const metrics = ctx.measureText(wmText.trim());
        const pad = Math.round(fontSize * 0.8);
        let x = w - metrics.width - pad;
        let y = h - pad;

        if (wmPosition === "center") {
          x = (w - metrics.width) / 2;
          y = h / 2;
        } else if (wmPosition === "top-left") {
          x = pad;
          y = pad + fontSize;
        }

        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillText(wmText.trim(), x + 2, y + 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(wmText.trim(), x, y);

        setWmOutUrl(canvas.toDataURL("image/png"));
      };
      im.src = wmSrc;
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image" : "इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleWmUpload} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Watermark Text" : "वॉटरमार्क टेक्स्ट"}</label>
          <input type="text" value={wmText} onChange={(e) => setWmText(e.target.value)} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Position" : "स्थान"}</label>
            <select
              className="select-input"
              value={wmPosition}
              onChange={(e) => setWmPosition(e.target.value)}
            >
              <option value="bottom-right">{lang === "en" ? "Bottom Right" : "नीचे दाईं ओर"}</option>
              <option value="center">{lang === "en" ? "Center" : "बीच में"}</option>
              <option value="top-left">{lang === "en" ? "Top Left" : "ऊपर बाईं ओर"}</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              {lang === "en"
                ? `Opacity (${Math.round(Number(wmOpacity) * 100)}%)`
                : `पारदर्शिता (${Math.round(Number(wmOpacity) * 100)}%)`}
            </label>
            <input
              type="range"
              min="0.15"
              max="0.95"
              step="0.05"
              value={wmOpacity}
              onChange={(e) => setWmOpacity(e.target.value)}
            />
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleApplyWatermark}>
            {lang === "en" ? "Apply Watermark" : "वॉटरमार्क लगाएं"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setWmSrc("");
              setWmOutUrl("");
              setWmError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {wmError && <p className="error-text">{wmError}</p>}

        {wmOutUrl && (
          <div className="preview-box">
            <img src={wmOutUrl} alt="Watermarked preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={wmOutUrl}
                download="watermarked-image.png"
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "color-contrast-checker") {
    const fg = parseHexToRgb(fgColor);
    const bg = parseHexToRgb(bgColor);
    let ratio = null;
    if (fg && bg) {
      const l1 = relativeLuminance(fg);
      const l2 = relativeLuminance(bg);
      const lighter = Math.max(l1, l2);
      const darker = Math.min(l1, l2);
      ratio = (lighter + 0.05) / (darker + 0.05);
    }

    const ratioStr = ratio ? `${ratio.toFixed(2)}:1` : "—";
    const aaNormal = ratio ? ratio >= 4.5 : false;
    const aaaNormal = ratio ? ratio >= 7.0 : false;

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Text Color (HEX)" : "टेक्स्ट कलर (HEX)"}</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input type="text" value={fgColor} onChange={(e) => setFgColor(e.target.value)} />
              <input
                type="color"
                value={fg && fg.hex.length === 7 ? fg.hex : "#0F172A"}
                onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                style={{ width: "54px", height: "42px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Background Color (HEX)" : "बैकग्राउंड कलर (HEX)"}</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
              <input
                type="color"
                value={bg && bg.hex.length === 7 ? bg.hex : "#FFFFFF"}
                onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                style={{ width: "54px", height: "42px" }}
              />
            </div>
          </div>
        </div>

        {fg && bg && (
          <>
            <div
              style={{
                backgroundColor: bg.hex,
                color: fg.hex,
                padding: "18px",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                marginBottom: "14px",
              }}
            >
              <strong>Global Tech Tools — Sample Heading</strong>
              <p style={{ margin: "6px 0 0" }}>
                {lang === "en"
                  ? "Readable contrast improves accessibility across desktop and mobile screens."
                  : "सही कलर कंट्रास्ट से डेस्कटॉप और मोबाइल स्क्रीन पर पढ़ना आसान रहता है।"}
              </p>
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <strong>{ratioStr}</strong>
                <span>{lang === "en" ? "Contrast Ratio" : "कंट्रास्ट अनुपात"}</span>
              </div>
              <div className="stat-box">
                <strong>{aaNormal ? "PASS (≥ 4.5)" : "FAIL (< 4.5)"}</strong>
                <span>WCAG AA (Normal Text)</span>
              </div>
              <div className="stat-box">
                <strong>{aaaNormal ? "PASS (≥ 7.0)" : "FAIL (< 7.0)"}</strong>
                <span>WCAG AAA (Enhanced)</span>
              </div>
            </div>
          </>
        )}

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={ratio ? `Contrast: ${ratioStr} (FG: ${fg.hex}, BG: ${bg.hex})` : ""}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setFgColor("#0F172A");
              setBgColor("#FFFFFF");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "image-cropper") {
    const handleCropUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setCropError("");
      setCroppedUrl("");
      if (!file.type.startsWith("image/")) {
        setCropError(lang === "en" ? "Please choose a valid image." : "कृपया सही इमेज चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        setCropSrc(dataUrl);
        const im = new window.Image();
        im.onload = () => {
          const w = im.naturalWidth || 600;
          const h = im.naturalHeight || 400;
          setCropNatDims({ width: w, height: h });
          setCropX(0);
          setCropY(0);
          setCropW(Math.max(1, Math.round(w * 0.8)));
          setCropH(Math.max(1, Math.round(h * 0.8)));
        };
        im.src = dataUrl;
      };
      reader.readAsDataURL(file);
    };

    const handleApplyCrop = () => {
      setCropError("");
      if (!cropSrc || !cropNatDims) {
        setCropError(lang === "en" ? "Select an image first." : "पहले इमेज चुनें।");
        return;
      }
      const x = Math.max(0, Math.min(cropNatDims.width - 1, Number(cropX) || 0));
      const y = Math.max(0, Math.min(cropNatDims.height - 1, Number(cropY) || 0));
      const w = Math.max(1, Math.min(cropNatDims.width - x, Number(cropW) || 1));
      const h = Math.max(1, Math.min(cropNatDims.height - y, Number(cropH) || 1));

      const im = new window.Image();
      im.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(im, x, y, w, h, 0, 0, w, h);
        setCroppedUrl(canvas.toDataURL("image/png"));
      };
      im.src = cropSrc;
    };

    const applyCropPreset = (ratioW, ratioH) => {
      if (!cropNatDims) return;
      const { width: nw, height: nh } = cropNatDims;
      let targetW = nw;
      let targetH = Math.round((nw * ratioH) / ratioW);
      if (targetH > nh) {
        targetH = nh;
        targetW = Math.round((nh * ratioW) / ratioH);
      }
      setCropX(Math.round((nw - targetW) / 2));
      setCropY(Math.round((nh - targetH) / 2));
      setCropW(targetW);
      setCropH(targetH);
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image to Crop" : "क्रॉप करने के लिए इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleCropUpload} />
        </div>

        {cropNatDims && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {lang === "en"
                ? `Original: ${cropNatDims.width} × ${cropNatDims.height} px`
                : `मूल आकार: ${cropNatDims.width} × ${cropNatDims.height} px`}
            </p>

            <div className="action-row" style={{ marginBottom: "12px" }}>
              <button type="button" className="lang-btn" onClick={() => applyCropPreset(1, 1)}>
                1:1 Square
              </button>
              <button type="button" className="lang-btn" onClick={() => applyCropPreset(16, 9)}>
                16:9 Wide
              </button>
              <button type="button" className="lang-btn" onClick={() => applyCropPreset(4, 5)}>
                4:5 Portrait
              </button>
            </div>

            <div className="two-col-inputs">
              <div className="form-group">
                <label>{lang === "en" ? "Start X (px)" : "बाएं से X (px)"}</label>
                <input
                  type="number"
                  min="0"
                  value={cropX}
                  onChange={(e) => setCropX(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{lang === "en" ? "Start Y (px)" : "ऊपर से Y (px)"}</label>
                <input
                  type="number"
                  min="0"
                  value={cropY}
                  onChange={(e) => setCropY(e.target.value)}
                />
              </div>
            </div>

            <div className="two-col-inputs">
              <div className="form-group">
                <label>{lang === "en" ? "Crop Width (px)" : "क्रॉप चौड़ाई (px)"}</label>
                <input
                  type="number"
                  min="1"
                  value={cropW}
                  onChange={(e) => setCropW(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{lang === "en" ? "Crop Height (px)" : "क्रॉप ऊंचाई (px)"}</label>
                <input
                  type="number"
                  min="1"
                  value={cropH}
                  onChange={(e) => setCropH(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleApplyCrop}>
            {lang === "en" ? "Crop Image" : "इमेज क्रॉप करें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setCropSrc("");
              setCropNatDims(null);
              setCroppedUrl("");
              setCropError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {cropError && <p className="error-text">{cropError}</p>}

        {croppedUrl && (
          <div className="preview-box">
            <img src={croppedUrl} alt="Cropped preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a href={croppedUrl} download="cropped-image.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn}
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "image-color-picker") {
    const handlePickerUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setPickerError("");
      if (!file.type.startsWith("image/")) {
        setPickerError(lang === "en" ? "Select a valid image file." : "कृपया सही इमेज चुनें।");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const im = new window.Image();
        im.onload = () => {
          const canvas = pickerCanvasRef.current;
          if (!canvas) return;
          const maxW = 540;
          const scale = im.naturalWidth > maxW ? maxW / im.naturalWidth : 1;
          canvas.width = Math.round(im.naturalWidth * scale);
          canvas.height = Math.round(im.naturalHeight * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
          setPickerLoaded(true);
        };
        im.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    };

    const handleCanvasClick = (e) => {
      const canvas = pickerCanvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
      const hex = rgbToHex(r, g, b);
      const hsl = rgbToHsl(r, g, b);
      setPickedColor({
        hex,
        rgb: `rgb(${r}, ${g}, ${b})`,
        hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
      });
    };

    const colorSummary = `HEX: ${pickedColor.hex}\nRGB: ${pickedColor.rgb}\nHSL: ${pickedColor.hsl}`;

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? "Upload Image & Click Any Pixel to Pick Color"
              : "इमेज चुनें और रंग देखने के लिए किसी भी हिस्से पर क्लिक करें"}
          </label>
          <input type="file" accept="image/*" onChange={handlePickerUpload} />
        </div>

        <canvas
          ref={pickerCanvasRef}
          onClick={handleCanvasClick}
          style={{
            display: pickerLoaded ? "block" : "none",
            maxWidth: "100%",
            borderRadius: "8px",
            cursor: "crosshair",
            border: "1px solid var(--border)",
            marginBottom: "12px",
          }}
        />

        {pickerError && <p className="error-text">{pickerError}</p>}

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{pickedColor.hex}</strong>
            <span>HEX</span>
          </div>
          <div className="stat-box">
            <strong>{pickedColor.rgb}</strong>
            <span>RGB</span>
          </div>
          <div className="stat-box">
            <strong>{pickedColor.hsl}</strong>
            <span>HSL</span>
          </div>
        </div>

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={colorSummary}
            copied={copied}
            onCopy={onCopy}
            onClear={() => {
              setPickerLoaded(false);
              setPickerError("");
            }}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "image-to-base64") {
    const handleImgToB64 = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setB64ImgError("");
      if (!file.type.startsWith("image/")) {
        setB64ImgError(lang === "en" ? "Please select an image file." : "कृपया इमेज फ़ाइल चुनें।");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setB64ImgError(
          lang === "en"
            ? "Keep image under 5 MB so the Base64 string stays manageable."
            : "Base64 स्ट्रिंग हल्की रखने के लिए 5 MB से छोटी इमेज चुनें।"
        );
        return;
      }
      setB64ImgName(file.name);
      const reader = new FileReader();
      reader.onload = () => setB64ImgDataUrl(String(reader.result || ""));
      reader.readAsDataURL(file);
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image (Max 5 MB)" : "इमेज चुनें (अधिकतम 5 MB)"}</label>
          <input type="file" accept="image/*" onChange={handleImgToB64} />
        </div>

        {b64ImgError && <p className="error-text">{b64ImgError}</p>}

        {b64ImgDataUrl && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {b64ImgName} — {b64ImgDataUrl.length.toLocaleString()} chars
            </p>
            <div className="form-group">
              <label>{lang === "en" ? "Base64 Data URI" : "Base64 डेटा URI"}</label>
              <textarea rows={5} readOnly value={b64ImgDataUrl} />
            </div>
            <div className="action-row">
              <WorkspaceToolbar
                copyValue={b64ImgDataUrl}
                copied={copied}
                onCopy={onCopy}
                onClear={() => {
                  setB64ImgDataUrl("");
                  setB64ImgName("");
                  setB64ImgError("");
                }}
                clearLabel={text.clearBtn}
                copyLabel={text.copyBtn}
                copiedLabel={text.copiedBtn}
              />
            </div>
          </>
        )}
      </div>
    );
  }

  if (toolId === "svg-to-png") {
    const handleSvgFileUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => setSvgCode(String(reader.result || ""));
      reader.readAsText(file);
    };

    const handleRenderSvg = () => {
      setSvgError("");
      if (!svgCode.trim() || !svgCode.includes("<svg")) {
        setSvgPngUrl("");
        setSvgError(
          lang === "en" ? "Paste valid <svg> markup first." : "कृपया सही <svg> कोड लिखें।"
        );
        return;
      }

      const blob = new Blob([svgCode], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const im = new window.Image();
      im.onload = () => {
        const scale = Math.max(1, Math.min(6, Number(svgScale) || 2));
        const w = (im.naturalWidth || 300) * scale;
        const h = (im.naturalHeight || 300) * scale;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        if (svgFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(im, 0, 0, w, h);
        URL.revokeObjectURL(url);
        setSvgPngUrl(canvas.toDataURL(svgFormat, 0.95));
      };
      im.onerror = () => {
        URL.revokeObjectURL(url);
        setSvgPngUrl("");
        setSvgError(
          lang === "en" ? "Could not render SVG markup." : "SVG कोड रेंडर नहीं हो सका।"
        );
      };
      im.src = url;
    };

    const ext = svgFormat === "image/jpeg" ? "jpg" : "png";

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Upload .svg File (Optional)" : ".svg फ़ाइल अपलोड करें (वैकल्पिक)"}
          </label>
          <input type="file" accept=".svg,image/svg+xml" onChange={handleSvgFileUpload} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "SVG Markup" : "SVG कोड"}</label>
          <textarea rows={5} value={svgCode} onChange={(e) => setSvgCode(e.target.value)} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Output Format" : "आउटपुट फ़ॉर्मेट"}</label>
            <select
              className="select-input"
              value={svgFormat}
              onChange={(e) => setSvgFormat(e.target.value)}
            >
              <option value="image/png">PNG (Transparent)</option>
              <option value="image/jpeg">JPG (White Background)</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Resolution Scale" : "रिज़ॉल्यूशन स्केल"}</label>
            <select
              className="select-input"
              value={svgScale}
              onChange={(e) => setSvgScale(e.target.value)}
            >
              <option value="1">1x Standard</option>
              <option value="2">2x Retina / HD</option>
              <option value="4">4x High-DPI</option>
            </select>
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleRenderSvg}>
            {lang === "en" ? "Convert SVG" : "SVG कन्वर्ट करें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              setSvgPngUrl("");
              setSvgError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {svgError && <p className="error-text">{svgError}</p>}

        {svgPngUrl && (
          <div className="preview-box">
            <img src={svgPngUrl} alt="Rendered SVG" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={svgPngUrl}
                download={`converted-svg.${ext}`}
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.{ext})
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "hex-rgb-converter") {
    const parsedColor = parseHexToRgb(hexInput);
    const hsl = parsedColor ? rgbToHsl(parsedColor.r, parsedColor.g, parsedColor.b) : null;
    const rgbText = parsedColor ? `rgb(${parsedColor.r}, ${parsedColor.g}, ${parsedColor.b})` : "";
    const hslText = hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : "";
    const copyBundle = parsedColor
      ? `HEX: ${parsedColor.hex}\nRGB: ${rgbText}\nHSL: ${hslText}`
      : "";

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "HEX Color Code" : "HEX कलर कोड"}</label>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder="#2563EB or #0F172A"
            />
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Color Picker" : "कलर चुनें"}</label>
            <input
              type="color"
              value={parsedColor && parsedColor.hex.length === 7 ? parsedColor.hex : "#2563EB"}
              onChange={(e) => setHexInput(e.target.value.toUpperCase())}
              style={{ width: "100%", height: "42px", cursor: "pointer" }}
            />
          </div>
        </div>

        {!parsedColor && (
          <p className="error-text">
            {lang === "en"
              ? "Enter a valid 3-digit or 6-digit HEX color code (e.g., #2563EB)."
              : "कृपया सही 3 या 6 अंकों का HEX कलर कोड लिखें (जैसे: #2563EB)।"}
          </p>
        )}

        {parsedColor && hsl && (
          <>
            <div
              className="preview-box"
              style={{
                backgroundColor: parsedColor.hex,
                color: hsl.l > 55 ? "#0f172a" : "#ffffff",
                padding: "16px",
                borderRadius: "8px",
                marginBottom: "14px",
              }}
            >
              <strong>{parsedColor.hex}</strong> — {rgbText} | {hslText}
            </div>

            <div className="stats-grid">
              <div className="stat-box">
                <strong>{parsedColor.hex}</strong>
                <span>HEX</span>
              </div>
              <div className="stat-box">
                <strong>{rgbText}</strong>
                <span>RGB</span>
              </div>
              <div className="stat-box">
                <strong>{hslText}</strong>
                <span>HSL</span>
              </div>
            </div>
          </>
        )}

        <div className="action-row" style={{ marginTop: "12px" }}>
          <WorkspaceToolbar
            copyValue={copyBundle}
            copied={copied}
            onCopy={onCopy}
            onClear={() => setHexInput("#2563EB")}
            clearLabel={text.clearBtn}
            copyLabel={text.copyBtn}
            copiedLabel={text.copiedBtn}
          />
        </div>
      </div>
    );
  }

  if (toolId === "image-compressor") {
    const handleCompUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setCompError("");
      setCompResultUrl("");
      setCompResultBytes(0);

      if (!file.type.startsWith("image/")) {
        setCompError(
          lang === "en"
            ? "Please choose a valid image file (PNG, JPG, or WebP)."
            : "कृपया सही इमेज फ़ाइल (PNG, JPG या WebP) चुनें।"
        );
        return;
      }

      if (file.size > 25 * 1024 * 1024) {
        setCompError(
          lang === "en"
            ? "File size exceeds 25 MB browser limit."
            : "फ़ाइल साइज़ 25 MB ब्राउज़र सीमा से अधिक है।"
        );
        return;
      }

      setCompOriginalBytes(file.size);
      setCompFileName(file.name.replace(/\.[^.]+$/, "") || "compressed-image");

      const reader = new FileReader();
      reader.onload = () => {
        setCompSrc(String(reader.result || ""));
      };
      reader.readAsDataURL(file);
    };

    const handleCompressImage = () => {
      setCompError("");
      if (!compSrc) {
        setCompError(lang === "en" ? "Please select an image first." : "कृपया पहले इमेज चुनें।");
        return;
      }

      const imgEl = new window.Image();
      imgEl.onload = () => {
        const natW = imgEl.naturalWidth || 800;
        const natH = imgEl.naturalHeight || 600;
        const maxWNum = Number(compMaxWidth);
        const outW = maxWNum > 0 && maxWNum < natW ? Math.round(maxWNum) : natW;
        const outH = Math.round((outW * natH) / natW);

        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        if (compFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outW, outH);
        }
        ctx.drawImage(imgEl, 0, 0, outW, outH);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              setCompError(
                lang === "en" ? "Could not compress image." : "इमेज कंप्रेस नहीं हो सकी।"
              );
              return;
            }
            const url = URL.createObjectURL(blob);
            setCompResultUrl((prev) => {
              if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
              return url;
            });
            setCompResultBytes(blob.size);
          },
          compFormat,
          Number(compQuality) || 0.72
        );
      };
      imgEl.src = compSrc;
    };

    const handleResetComp = () => {
      if (compResultUrl && compResultUrl.startsWith("blob:")) {
        URL.revokeObjectURL(compResultUrl);
      }
      setCompSrc("");
      setCompFileName("compressed-image");
      setCompOriginalBytes(0);
      setCompFormat("image/jpeg");
      setCompQuality(0.72);
      setCompMaxWidth("");
      setCompResultUrl("");
      setCompResultBytes(0);
      setCompError("");
    };

    const ext = compFormat === "image/webp" ? "webp" : "jpg";
    const savedPct =
      compOriginalBytes > 0 && compResultBytes > 0
        ? Math.round(((compOriginalBytes - compResultBytes) / compOriginalBytes) * 100)
        : 0;

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image (Max 25 MB)" : "इमेज चुनें (अधिकतम 25 MB)"}</label>
          <input type="file" accept="image/*" onChange={handleCompUpload} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Output Format" : "आउटपुट फ़ॉर्मेट"}</label>
            <select
              className="select-input"
              value={compFormat}
              onChange={(e) => setCompFormat(e.target.value)}
            >
              <option value="image/jpeg">JPG / JPEG</option>
              <option value="image/webp">WebP (Smaller Size)</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              {lang === "en"
                ? `Compression Quality (${Math.round(Number(compQuality) * 100)}%)`
                : `कम्प्रेशन क्वालिटी (${Math.round(Number(compQuality) * 100)}%)`}
            </label>
            <input
              type="range"
              min="0.2"
              max="0.95"
              step="0.05"
              value={compQuality}
              onChange={(e) => setCompQuality(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>
            {lang === "en"
              ? "Max Width in px (Optional — leave blank to keep original width)"
              : "अधिकतम चौड़ाई px में (वैकल्पिक — मूल चौड़ाई रखने के लिए खाली छोड़ें)"}
          </label>
          <input
            type="number"
            min="50"
            max="6000"
            value={compMaxWidth}
            onChange={(e) => setCompMaxWidth(e.target.value)}
            placeholder="e.g. 1200"
          />
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleCompressImage}>
            {lang === "en" ? "Compress Image" : "इमेज कंप्रेस करें"}
          </button>
          <button type="button" className="clear-btn" onClick={handleResetComp}>
            {text.clearBtn}
          </button>
        </div>

        {compError && <p className="error-text">{compError}</p>}

        {compResultUrl && (
          <div className="preview-box">
            <div className="stats-grid" style={{ marginBottom: "12px" }}>
              <div className="stat-box">
                <strong>{formatBytes(compOriginalBytes)}</strong>
                <span>{lang === "en" ? "Original Size" : "मूल साइज़"}</span>
              </div>
              <div className="stat-box">
                <strong>{formatBytes(compResultBytes)}</strong>
                <span>{lang === "en" ? "Compressed Size" : "नया साइज़"}</span>
              </div>
              <div className="stat-box">
                <strong>{savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}</strong>
                <span>{lang === "en" ? "Size Change" : "साइज़ अंतर"}</span>
              </div>
            </div>

            <img src={compResultUrl} alt="Compressed preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={compResultUrl}
                download={`${compFileName}-compressed.${ext}`}
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.{ext})
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "aspect-ratio-calculator") {
    const ow = Math.max(1, Number(arOrigW) || 1920);
    const oh = Math.max(1, Number(arOrigH) || 1080);
    const divisor = gcd(ow, oh);
    const ratioLabel = `${ow / divisor}:${oh / divisor}`;
    const decimalRatio = (ow / oh).toFixed(3);

    const handleArOrigWChange = (val) => {
      setArOrigW(val);
      const w = Number(val);
      const h = Number(arOrigH);
      const nw = Number(arNewW);
      if (w > 0 && h > 0 && nw > 0) {
        setArNewH(String(Math.round((nw * h) / w)));
      }
    };

    const handleArOrigHChange = (val) => {
      setArOrigH(val);
      const w = Number(arOrigW);
      const h = Number(val);
      const nw = Number(arNewW);
      if (w > 0 && h > 0 && nw > 0) {
        setArNewH(String(Math.round((nw * h) / w)));
      }
    };

    const handleArNewWChange = (val) => {
      setArNewW(val);
      const nw = Number(val);
      if (nw > 0) {
        setArNewH(String(Math.round((nw * oh) / ow)));
      }
    };

    const handleArNewHChange = (val) => {
      setArNewH(val);
      const nh = Number(val);
      if (nh > 0) {
        setArNewW(String(Math.round((nh * ow) / oh)));
      }
    };

    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Original Width (px)" : "मूल चौड़ाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={arOrigW}
              onChange={(e) => handleArOrigWChange(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Original Height (px)" : "मूल ऊंचाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={arOrigH}
              onChange={(e) => handleArOrigHChange(e.target.value)}
            />
          </div>
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Target Width (px)" : "नई चौड़ाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={arNewW}
              onChange={(e) => handleArNewWChange(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>{lang === "en" ? "Target Height (px)" : "नई ऊंचाई (px)"}</label>
            <input
              type="number"
              min="1"
              value={arNewH}
              onChange={(e) => handleArNewHChange(e.target.value)}
            />
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <strong>{ratioLabel}</strong>
            <span>{lang === "en" ? "Aspect Ratio" : "आस्पेक्ट रेशियो"}</span>
          </div>
          <div className="stat-box">
            <strong>{decimalRatio}</strong>
            <span>{lang === "en" ? "Decimal Ratio" : "दशमलव अनुपात"}</span>
          </div>
          <div className="stat-box">
            <strong>
              {arNewW || 0} × {arNewH || 0}
            </strong>
            <span>{lang === "en" ? "Scaled Size" : "नया आकार"}</span>
          </div>
        </div>

        <div className="action-row">
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setArOrigW("1920");
              setArOrigH("1080");
              setArNewW("1280");
              setArNewH("720");
            }}
          >
            16:9 (1920×1080)
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setArOrigW("1080");
              setArOrigH("1350");
              setArNewW("800");
              setArNewH("1000");
            }}
          >
            4:5 (Social Post)
          </button>
          <button
            type="button"
            className="lang-btn"
            onClick={() => {
              setArOrigW("1080");
              setArOrigH("1920");
              setArNewW("720");
              setArNewH("1280");
            }}
          >
            9:16 (Reels / Shorts)
          </button>
        </div>
      </div>
    );
  }

  if (toolId === "image-converter") {
    const handleConvUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setConvError("");
      if (!file.type.startsWith("image/")) {
        setConvError(
          lang === "en"
            ? "Please choose a valid image file (PNG, JPG, WebP)."
            : "कृपया सही इमेज फ़ाइल (PNG, JPG या WebP) चुनें।"
        );
        return;
      }
      const baseName = file.name.replace(/\.[^.]+$/, "") || "converted-image";
      setConvFileName(baseName);
      const reader = new FileReader();
      reader.onload = () => {
        setConvSrc(String(reader.result || ""));
        setConvertedUrl("");
      };
      reader.readAsDataURL(file);
    };

    const handleConvertImage = () => {
      setConvError("");
      if (!convSrc) {
        setConvError(lang === "en" ? "Please select an image first." : "कृपया पहले इमेज चुनें।");
        return;
      }
      const imgEl = new window.Image();
      imgEl.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = imgEl.naturalWidth || 800;
        canvas.height = imgEl.naturalHeight || 600;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        if (targetFormat === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(imgEl, 0, 0);
        setConvertedUrl(canvas.toDataURL(targetFormat, Number(quality) || 0.9));
      };
      imgEl.src = convSrc;
    };

    const handleResetConv = () => {
      setConvSrc("");
      setConvFileName("converted-image");
      setTargetFormat("image/webp");
      setQuality(0.9);
      setConvertedUrl("");
      setConvError("");
    };

    const ext =
      targetFormat === "image/png" ? "png" : targetFormat === "image/jpeg" ? "jpg" : "webp";

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select Image to Convert" : "कन्वर्ट करने के लिए इमेज चुनें"}</label>
          <input type="file" accept="image/*" onChange={handleConvUpload} />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Output Format" : "आउटपुट फ़ॉर्मेट"}</label>
            <select
              className="select-input"
              value={targetFormat}
              onChange={(e) => {
                setTargetFormat(e.target.value);
                setConvertedUrl("");
              }}
            >
              <option value="image/webp">WebP (Modern &amp; Small)</option>
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPG / JPEG</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              {lang === "en"
                ? `Quality (${Math.round(Number(quality) * 100)}%)`
                : `क्वालिटी (${Math.round(Number(quality) * 100)}%)`}
            </label>
            <input
              type="range"
              min="0.4"
              max="1"
              step="0.05"
              value={quality}
              disabled={targetFormat === "image/png"}
              onChange={(e) => {
                setQuality(e.target.value);
                setConvertedUrl("");
              }}
            />
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="submit-btn" onClick={handleConvertImage}>
            {lang === "en" ? "Convert Image" : "इमेज कन्वर्ट करें"}
          </button>
          <button type="button" className="clear-btn" onClick={handleResetConv}>
            {text.clearBtn}
          </button>
        </div>

        {convError && <p className="error-text">{convError}</p>}

        {convertedUrl && (
          <div className="preview-box">
            <img src={convertedUrl} alt="Converted preview" className="resized-preview" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={convertedUrl}
                download={`${convFileName}.${ext}`}
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.{ext})
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError("");

    if (!file.type.startsWith("image/")) {
      setImgError(
        lang === "en"
          ? "Please choose a valid image file (PNG, JPG, WebP)."
          : "कृपया सही इमेज फ़ाइल (PNG, JPG या WebP) चुनें।"
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setImgSrc(dataUrl);
      setResizedDataUrl("");
      const tempImg = new window.Image();
      tempImg.onload = () => {
        const w = tempImg.naturalWidth || 800;
        const h = tempImg.naturalHeight || 600;
        setOriginalDims({ width: w, height: h });
        setImgWidth(w);
        setImgHeight(h);
        setAspectRatio(w / h);
      };
      tempImg.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleWidthChange = (val) => {
    const num = Number(val) || 0;
    setImgWidth(num);
    if (lockRatio && aspectRatio > 0 && num > 0) {
      setImgHeight(Math.round(num / aspectRatio));
    }
  };

  const handleHeightChange = (val) => {
    const num = Number(val) || 0;
    setImgHeight(num);
    if (lockRatio && aspectRatio > 0 && num > 0) {
      setImgWidth(Math.round(num * aspectRatio));
    }
  };

  const handleResizeImage = () => {
    setImgError("");
    if (!imgSrc) {
      setImgError(lang === "en" ? "Please select an image first." : "कृपया पहले इमेज चुनें।");
      return;
    }

    const targetW = Number(imgWidth);
    const targetH = Number(imgHeight);
    if (!targetW || targetW < 1 || targetW > 6000 || !targetH || targetH < 1 || targetH > 6000) {
      setImgError(
        lang === "en"
          ? "Enter valid width and height between 1 and 6000 px."
          : "1 से 6000 px के बीच सही चौड़ाई और ऊंचाई लिखें।"
      );
      return;
    }

    const imgEl = new window.Image();
    imgEl.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(imgEl, 0, 0, targetW, targetH);
      setResizedDataUrl(canvas.toDataURL("image/png"));
    };
    imgEl.src = imgSrc;
  };

  const handleResetImage = () => {
    setImgSrc("");
    setOriginalDims(null);
    setImgWidth(800);
    setImgHeight(600);
    setAspectRatio(800 / 600);
    setLockRatio(true);
    setResizedDataUrl("");
    setImgError("");
  };

  return (
    <div>
      <div className="form-group">
        <label>{lang === "en" ? "Select Image" : "इमेज चुनें"}</label>
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </div>

      {originalDims && (
        <p className="form-status" style={{ marginBottom: "12px" }}>
          {lang === "en"
            ? `Original Size: ${originalDims.width} × ${originalDims.height} px`
            : `मूल आकार: ${originalDims.width} × ${originalDims.height} px`}
        </p>
      )}

      {imgSrc && (
        <>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Width (px)" : "चौड़ाई (px)"}</label>
              <input
                type="number"
                min={1}
                max={6000}
                value={imgWidth}
                onChange={(e) => handleWidthChange(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Height (px)" : "ऊंचाई (px)"}</label>
              <input
                type="number"
                min={1}
                max={6000}
                value={imgHeight}
                onChange={(e) => handleHeightChange(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
              />
              <span>{lang === "en" ? "Keep aspect ratio" : "अनुपात लॉक रखें (Aspect Ratio)"}</span>
            </label>
          </div>
          <div className="action-row">
            <button type="button" className="submit-btn" onClick={handleResizeImage}>
              {lang === "en" ? "Resize Image" : "इमेज रिसाइज़ करें"}
            </button>
            <button type="button" className="clear-btn" onClick={handleResetImage}>
              {text.clearBtn}
            </button>
          </div>
        </>
      )}

      {!imgSrc && <WorkspaceToolbar onClear={handleResetImage} clearLabel={text.clearBtn} />}

      {imgError && <p className="error-text">{imgError}</p>}

      {resizedDataUrl && (
        <div className="preview-box">
          <img src={resizedDataUrl} alt="Resized preview" className="resized-preview" />
          <div style={{ marginTop: "8px" }}>
            <a
              href={resizedDataUrl}
              download="resized-image.png"
              className="submit-btn inline-link"
            >
              <Download size={15} /> {text.downloadBtn}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}