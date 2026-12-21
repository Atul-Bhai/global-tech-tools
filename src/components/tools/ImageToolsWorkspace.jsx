import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, RotateCcw, Sliders } from "lucide-react";

const MAX_FILE_BYTES = 15 * 1024 * 1024;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export default function ImageToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const fileInputRef = useRef(null);

  const [sourceUrl, setSourceUrl] = useState("");
  const [fileName, setFileName] = useState("image");
  const [origSize, setOrigSize] = useState(0);
  const [origDims, setOrigDims] = useState({ width: 0, height: 0 });

  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [keepAspect, setKeepAspect] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filterMode, setFilterMode] = useState("none");
  const [watermarkText, setWatermarkText] = useState("");
  const [format, setFormat] = useState("image/jpeg");
  const [quality, setQuality] = useState(0.85);

  const [resultUrl, setResultUrl] = useState("");
  const [resultSize, setResultSize] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [sourceUrl, resultUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setErrorMsg("");
    setStatusMsg("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg(
        isHi ? "कृपया एक मान्य इमेज फ़ाइल चुनें।" : "Please choose a valid image file."
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(
        isHi
          ? "फ़ाइल 15 MB से बड़ी है। कृपया छोटी इमेज चुनें।"
          : "Image exceeds the 15 MB limit. Please select a smaller file."
      );
      return;
    }

    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl("");
    setResultSize(0);

    const objUrl = URL.createObjectURL(file);
    setSourceUrl(objUrl);
    setOrigSize(file.size);
    const base = file.name.replace(/\.[^/.]+$/, "") || "processed-image";
    setFileName(base);

    const img = new window.Image();
    img.onload = () => {
      setOrigDims({ width: img.naturalWidth, height: img.naturalHeight });
      setWidth(img.naturalWidth || 800);
      setHeight(img.naturalHeight || 600);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setStatusMsg(
        isHi
          ? `इमेज लोड हो गई (${img.naturalWidth}×${img.naturalHeight}).`
          : `Image loaded (${img.naturalWidth}×${img.naturalHeight}).`
      );
    };
    img.onerror = () => {
      setErrorMsg(isHi ? "इमेज पढ़ने में समस्या आई।" : "Could not read image dimensions.");
    };
    img.src = objUrl;
  };

  const handleWidthChange = (val) => {
    const nextW = Math.max(1, Number(val) || 1);
    setWidth(nextW);
    if (keepAspect && origDims.width > 0 && origDims.height > 0) {
      setHeight(Math.max(1, Math.round((nextW * origDims.height) / origDims.width)));
    }
  };

  const handleHeightChange = (val) => {
    const nextH = Math.max(1, Number(val) || 1);
    setHeight(nextH);
    if (keepAspect && origDims.width > 0 && origDims.height > 0) {
      setWidth(Math.max(1, Math.round((nextH * origDims.width) / origDims.height)));
    }
  };

  const handleProcess = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    if (!sourceUrl) {
      setErrorMsg(isHi ? "कृपया पहले एक इमेज चुनें।" : "Please choose an image first.");
      return;
    }

    const safeW = Math.min(6000, Math.max(1, Number(width) || 800));
    const safeH = Math.min(6000, Math.max(1, Number(height) || 600));
    const safeQ = Math.min(1, Math.max(0.1, Number(quality) || 0.85));
    const normalizedRot = ((rotation % 360) + 360) % 360;
    const swapDims = normalizedRot === 90 || normalizedRot === 270;

    setProcessing(true);
    const img = new window.Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = swapDims ? safeH : safeW;
        canvas.height = swapDims ? safeW : safeH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setErrorMsg(isHi ? "कैनवास उपलब्ध नहीं है।" : "Canvas context is unavailable.");
          setProcessing(false);
          return;
        }

        const filterMap = {
          none: "none",
          grayscale: "grayscale(100%)",
          sepia: "sepia(100%)",
          blur: "blur(3px)",
        };

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((normalizedRot * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.filter = filterMap[filterMode] || "none";
        ctx.drawImage(img, -safeW / 2, -safeH / 2, safeW, safeH);
        ctx.restore();

        if (watermarkText.trim()) {
          const fontSize = Math.max(18, Math.round(Math.min(canvas.width, canvas.height) * 0.06));
          ctx.save();
          ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
          ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
          ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
          ctx.lineWidth = Math.max(2, Math.round(fontSize * 0.08));
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          const pad = Math.round(fontSize * 0.6);
          const x = canvas.width - pad;
          const y = canvas.height - pad;
          ctx.strokeText(watermarkText.trim(), x, y);
          ctx.fillText(watermarkText.trim(), x, y);
          ctx.restore();
        }

        canvas.toBlob(
          (blob) => {
            setProcessing(false);
            if (!blob) {
              setErrorMsg(isHi ? "इमेज प्रोसेस नहीं हो सकी।" : "Failed to generate output image.");
              return;
            }
            if (resultUrl) URL.revokeObjectURL(resultUrl);
            const nextUrl = URL.createObjectURL(blob);
            setResultUrl(nextUrl);
            setResultSize(blob.size);
            setStatusMsg(
              isHi
                ? `तैयार है (${canvas.width}×${canvas.height}, ${formatBytes(blob.size)}).`
                : `Processed (${canvas.width}×${canvas.height}, ${formatBytes(blob.size)}).`
            );
          },
          format,
          safeQ
        );
      } catch (err) {
        setProcessing(false);
        setErrorMsg(err.message || (isHi ? "प्रोसेसिंग त्रुटि।" : "Processing error."));
      }
    };
    img.onerror = () => {
      setProcessing(false);
      setErrorMsg(isHi ? "इमेज लोड नहीं हो सकी।" : "Failed to load source image.");
    };
    img.src = sourceUrl;
  };

  const handleReset = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setSourceUrl("");
    setResultUrl("");
    setFileName("image");
    setOrigSize(0);
    setResultSize(0);
    setOrigDims({ width: 0, height: 0 });
    setWidth(800);
    setHeight(600);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setFilterMode("none");
    setWatermarkText("");
    setErrorMsg("");
    setStatusMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const extMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const downloadExt = extMap[format] || "jpg";

  return (
    <div>
      <form onSubmit={handleProcess}>
        <div className="form-group">
          <label htmlFor="img-file-input">
            <ImageIcon size={15} className="inline-icon" />{" "}
            <span>{isHi ? "इमेज फ़ाइल चुनें (अधिकतम 15 MB)" : "Choose Image File (Max 15 MB)"}</span>
          </label>
          <input
            ref={fileInputRef}
            id="img-file-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {origDims.width > 0 && (
          <div className="stats-grid" style={{ marginBottom: "16px" }}>
            <div className="stat-box">
              <strong>
                {origDims.width}×{origDims.height}
              </strong>
              <span>{isHi ? "मूल आकार" : "Original Size"}</span>
            </div>
            <div className="stat-box">
              <strong>{formatBytes(origSize)}</strong>
              <span>{isHi ? "मूल फ़ाइल साइज़" : "Original File Size"}</span>
            </div>
            {resultSize > 0 && (
              <div className="stat-box">
                <strong>{formatBytes(resultSize)}</strong>
                <span>{isHi ? "नया फ़ाइल साइज़" : "Output File Size"}</span>
              </div>
            )}
          </div>
        )}

        <div className="two-col-inputs">
          <div className="form-group">
            <label htmlFor="img-width">{isHi ? "चौड़ाई (px)" : "Width (px)"}</label>
            <input
              id="img-width"
              type="number"
              min={1}
              max={6000}
              value={width}
              onChange={(e) => handleWidthChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="img-height">{isHi ? "ऊंचाई (px)" : "Height (px)"}</label>
            <input
              id="img-height"
              type="number"
              min={1}
              max={6000}
              value={height}
              onChange={(e) => handleHeightChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="img-rotation">{isHi ? "रोटेशन" : "Rotation"}</label>
            <select
              id="img-rotation"
              className="select-input"
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
            >
              <option value={0}>0°</option>
              <option value={90}>90°</option>
              <option value={180}>180°</option>
              <option value={270}>270°</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="img-filter">{isHi ? "फ़िल्टर" : "Filter"}</label>
            <select
              id="img-filter"
              className="select-input"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
            >
              <option value="none">{isHi ? "कोई नहीं" : "None"}</option>
              <option value="grayscale">{isHi ? "ग्रेस्केल (B&W)" : "Grayscale"}</option>
              <option value="sepia">Sepia</option>
              <option value="blur">Blur</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="img-watermark">{isHi ? "वॉटरमार्क" : "Watermark"}</label>
            <input
              id="img-watermark"
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder={isHi ? "जैसे Global Tech Tools" : "e.g. Global Tech Tools"}
            />
          </div>

          <div className="form-group">
            <label htmlFor="img-format">{isHi ? "आउटपुट फ़ॉर्मेट" : "Output Format"}</label>
            <select
              id="img-format"
              className="select-input"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="image/jpeg">JPEG (.jpg)</option>
              <option value="image/png">PNG (.png)</option>
              <option value="image/webp">WEBP (.webp)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="img-quality">
              {isHi
                ? `क्वालिटी (${Math.round(quality * 100)}%)`
                : `Quality (${Math.round(quality * 100)}%)`}
            </label>
            <input
              id="img-quality"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="action-row" style={{ marginBottom: "14px" }}>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={keepAspect}
              onChange={(e) => setKeepAspect(e.target.checked)}
            />
            <span>{isHi ? "आस्पेक्ट रेशियो लॉक रखें" : "Lock Aspect Ratio"}</span>
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} />
            <span>{isHi ? "हॉरिज़ॉन्टल फ़्लिप" : "Flip Horizontal"}</span>
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} />
            <span>{isHi ? "वर्टिकल फ़्लिप" : "Flip Vertical"}</span>
          </label>
        </div>

        <div className="action-row">
          <button type="submit" className="submit-btn" disabled={processing}>
            <Sliders size={15} />
            <span>
              {processing
                ? isHi
                  ? "प्रोसेस हो रहा है..."
                  : "Processing..."
                : isHi
                ? "इमेज प्रोसेस करें"
                : "Process Image"}
            </span>
          </button>

          {resultUrl && (
            <a
              href={resultUrl}
              download={`${fileName}-${tool?.id || "converted"}.${downloadExt}`}
              className="clear-btn inline-link"
            >
              <Download size={15} />
              <span>{isHi ? "डाउनलोड करें" : "Download Image"}</span>
            </a>
          )}

          <button type="button" className="clear-btn" onClick={handleReset}>
            <RotateCcw size={15} />
            <span>{isHi ? "रीसेट" : "Reset"}</span>
          </button>
        </div>
      </form>

      {(resultUrl || sourceUrl) && (
        <div className="preview-box">
          <div className="blog-meta">
            {resultUrl
              ? isHi
                ? "प्रोसेस्ड प्रिव्यू"
                : "Processed Preview"
              : isHi
              ? "मूल इमेज प्रिव्यू"
              : "Source Preview"}
          </div>
          <img src={resultUrl || sourceUrl} alt={fileName} className="resized-preview" />
        </div>
      )}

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