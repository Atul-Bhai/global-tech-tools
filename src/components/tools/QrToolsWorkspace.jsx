import { useEffect, useRef, useState } from "react";
import { Download, QrCode, RotateCcw } from "lucide-react";
import QRCode from "qrcode";

function getPresetForTool(toolId) {
  const id = String(toolId || "").toLowerCase();
  if (id.includes("wifi")) {
    return "WIFI:T:WPA;S:GlobalTechWiFi;P:password123;H:false;;";
  }
  if (id.includes("whatsapp")) {
    return "https://wa.me/919876543210?text=Hello%20Global%20Tech%20Tools";
  }
  if (id.includes("upi")) {
    return "upi://pay?pa=merchant@upi&pn=Global%20Tech%20Tools&cu=INR";
  }
  if (id.includes("vcard")) {
    return "BEGIN:VCARD\nVERSION:3.0\nFN:Global Tech Tools\nORG:Global Tech Tools\nEND:VCARD";
  }
  if (id.includes("email-sms")) {
    return "mailto:support@globaltechtools.example?subject=Support";
  }
  if (id.includes("location-map")) {
    return "https://maps.google.com/?q=21.1702,72.8311";
  }
  return "https://global.techtoolss.workers.dev/";
}

export default function QrToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();

  const [content, setContent] = useState(() => getPresetForTool(toolId));
  const [qrSize, setQrSize] = useState(256);
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    setContent(getPresetForTool(toolId));
    setErrorMsg("");
    setStatusMsg("");
  }, [toolId]);

  const drawQr = async (textVal, pxSize, darkCol, lightCol) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const clean = String(textVal || "").trim();
    if (!clean) return false;

    try {
      await QRCode.toCanvas(canvas, clean, {
        width: Number(pxSize) || 256,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: darkCol || "#0f172a",
          light: lightCol || "#ffffff",
        },
      });
      try {
        setDownloadUrl(canvas.toDataURL("image/png"));
      } catch {
        setDownloadUrl("");
      }
      return true;
    } catch {
      setDownloadUrl("");
      return false;
    }
  };

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!content.trim()) {
        setDownloadUrl("");
        return;
      }
      const ok = await drawQr(content.trim(), qrSize, fgColor, bgColor);
      if (!active) return;
      if (!ok) {
        setErrorMsg(
          isHi
            ? "QR कोड रेंडर नहीं हो सका (इनपुट बहुत लंबा या अमान्य हो सकता है)।"
            : "Could not render QR code. Input may be too long or invalid."
        );
      } else {
        setErrorMsg("");
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [content, qrSize, fgColor, bgColor, isHi]);

  const handleGenerate = async (e) => {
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
    const ok = await drawQr(content.trim(), qrSize, fgColor, bgColor);
    if (!ok) {
      setErrorMsg(
        isHi ? "QR कोड जनरेट नहीं हो सका।" : "Could not render QR code on canvas."
      );
      return;
    }
    setStatusMsg(
      isHi
        ? "स्कैन करने योग्य QR कोड तैयार है।"
        : "Scannable QR code generated and ready to download."
    );
  };

  const handleReset = () => {
    setContent(getPresetForTool(toolId));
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