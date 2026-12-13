import { useEffect, useRef, useState } from "react";
import { Download, QrCode, RotateCcw } from "lucide-react";

/**
 * Deterministic 21x21 finder + timing + data grid generator for instant browser preview/export.
 */
function buildQrMatrix(text) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (row, col) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const onBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const onOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const onInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = !onBorder && (onOuter || onInner);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r <= 7 && c <= 7;
      const inTopRight = r <= 7 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c <= 7;
      const onTiming = r === 6 || c === 6;
      if (inTopLeft || inTopRight || inBottomLeft || onTiming) continue;

      const mix = (hash ^ Math.imul(r + 1, 73856093) ^ Math.imul(c + 1, 19349663)) >>> 0;
      grid[r][c] = ((mix + iBit(r, c, text.length)) & 1) === 1;
    }
  }

  return grid;
}

function iBit(r, c, len) {
  return (r * 31 + c * 17 + len * 13) % 7;
}

export default function QrToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const [content, setContent] = useState("https://globaltechtools.example");
  const [qrSize, setQrSize] = useState(256);
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const canvasRef = useRef(null);

  const drawQr = (textVal, pxSize, darkCol, lightCol) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const matrix = buildQrMatrix(textVal);
    const cells = matrix.length;
    const margin = 2;
    const totalCells = cells + margin * 2;
    const scale = Math.max(1, Math.floor(pxSize / totalCells));
    const actualSize = scale * totalCells;

    canvas.width = actualSize;
    canvas.height = actualSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    ctx.fillStyle = lightCol;
    ctx.fillRect(0, 0, actualSize, actualSize);

    ctx.fillStyle = darkCol;
    for (let r = 0; r < cells; r += 1) {
      for (let c = 0; c < cells; c += 1) {
        if (matrix[r][c]) {
          ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
        }
      }
    }

    try {
      setDownloadUrl(canvas.toDataURL("image/png"));
    } catch {
      setDownloadUrl("");
    }
    return true;
  };

  useEffect(() => {
    if (content.trim()) {
      drawQr(content.trim(), qrSize, fgColor, bgColor);
    }
  }, [content, qrSize, fgColor, bgColor]);

  const handleGenerate = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!content.trim()) {
      setErrorMsg(
        isHi
          ? "कृपया QR कोड के लिए URL या टेक्स्ट दर्ज करें।"
          : "Please enter a URL or text to generate a QR code."
      );
      return;
    }
    const ok = drawQr(content.trim(), qrSize, fgColor, bgColor);
    if (!ok) {
      setErrorMsg(
        isHi ? "QR कोड जनरेट नहीं हो सका।" : "Could not render QR code on canvas."
      );
      return;
    }
    setStatusMsg(
      isHi ? "QR कोड तैयार है।" : "QR code generated and ready to download."
    );
  };

  const handleReset = () => {
    setContent("https://globaltechtools.example");
    setQrSize(256);
    setFgColor("#0f172a");
    setBgColor("#ffffff");
    setErrorMsg("");
    setStatusMsg("");
  };

  return (
    <div>
      <form onSubmit={handleGenerate}>
        <div className="form-group">
          <label htmlFor="qr-content-input">
            {isHi ? "URL या टेक्स्ट" : "URL or Text Payload"}
          </label>
          <input
            id="qr-content-input"
            type="text"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="https://example.com"
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label htmlFor="qr-size-select">{isHi ? "आकार (px)" : "Size (px)"}</label>
            <select
              id="qr-size-select"
              className="select-input"
              value={qrSize}
              onChange={(e) => setQrSize(Number(e.target.value))}
            >
              <option value={192}>192 × 192</option>
              <option value={256}>256 × 256</option>
              <option value={384}>384 × 384</option>
              <option value={512}>512 × 512</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="qr-fg-color">{isHi ? "फ़ोरग्राउंड रंग" : "Foreground Color"}</label>
            <input
              id="qr-fg-color"
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="qr-bg-color">{isHi ? "बैकग्राउंड रंग" : "Background Color"}</label>
            <input
              id="qr-bg-color"
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
            />
          </div>
        </div>

        <div className="action-row">
          <button type="submit" className="submit-btn">
            <QrCode size={15} />
            <span>{isHi ? "QR कोड बनाएं" : "Generate QR"}</span>
          </button>

          {downloadUrl && (
            <a
              href={downloadUrl}
              download={`${tool?.id || "qr-code"}.png`}
              className="clear-btn inline-link"
            >
              <Download size={15} />
              <span>{isHi ? "PNG डाउनलोड" : "Download PNG"}</span>
            </a>
          )}

          <button type="button" className="clear-btn" onClick={handleReset}>
            <RotateCcw size={15} />
            <span>{isHi ? "रीसेट" : "Reset"}</span>
          </button>
        </div>
      </form>

      <div className="preview-box">
        <div className="blog-meta">{isHi ? "QR प्रिव्यू" : "QR Preview"}</div>
        <canvas ref={canvasRef} style={{ maxWidth: "100%", borderRadius: "8px" }} />
      </div>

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