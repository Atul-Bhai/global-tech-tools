import { useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { Download } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

const MAX_PDF_MERGE_FILES = 25;
const MAX_PDF_MERGE_BYTES = 50 * 1024 * 1024;
const MAX_IMAGES_TO_PDF_COUNT = 30;

function parsePageSelection(rangeStr, totalPages) {
  const tokens = rangeStr
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const indices = [];
  const seen = new Set();

  for (const token of tokens) {
    if (token.includes("-")) {
      const parts = token.split("-").map((p) => p.trim());
      if (parts.length !== 2) return null;
      const start = Number(parts[0]);
      const end = Number(parts[1]);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end > totalPages ||
        start > end
      ) {
        return null;
      }
      for (let p = start; p <= end; p += 1) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1);
          indices.push(p - 1);
        }
      }
    } else {
      const pageNum = Number(token);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        return null;
      }
      if (!seen.has(pageNum - 1)) {
        seen.add(pageNum - 1);
        indices.push(pageNum - 1);
      }
    }
  }

  return indices.length > 0 ? indices : null;
}

function fileToImageBytes(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 600;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          async (blob) => {
            if (!blob) {
              reject(new Error("Blob failed"));
              return;
            }
            const buf = await blob.arrayBuffer();
            resolve({ bytes: new Uint8Array(buf), width: canvas.width, height: canvas.height });
          },
          "image/jpeg",
          0.92
        );
      };
      img.onerror = () => reject(new Error("Image load error"));
      img.src = String(reader.result || "");
    };
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

export default function PdfToolsWorkspace({ toolId = "pdf-merger", lang, text }) {
  const [pdfFiles, setPdfFiles] = useState([]);
  const [mergedPdfUrl, setMergedPdfUrl] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [isMerging, setIsMerging] = useState(false);

  const [inspectInfo, setInspectInfo] = useState(null);
  const [inspectError, setInspectError] = useState("");

  const [splitFile, setSplitFile] = useState(null);
  const [splitTotalPages, setSplitTotalPages] = useState(0);
  const [splitRange, setSplitRange] = useState("1");
  const [splitPdfUrl, setSplitPdfUrl] = useState("");
  const [splitError, setSplitError] = useState("");
  const [isSplitting, setIsSplitting] = useState(false);

  const [imgToPdfFiles, setImgToPdfFiles] = useState([]);
  const [imgPageSize, setImgPageSize] = useState("fit");
  const [imagesPdfUrl, setImagesPdfUrl] = useState("");
  const [imagesPdfError, setImagesPdfError] = useState("");
  const [isBuildingImgPdf, setIsBuildingImgPdf] = useState(false);

  const [rotFile, setRotFile] = useState(null);
  const [rotAngle, setRotAngle] = useState("90");
  const [rotScope, setRotScope] = useState("all");
  const [rotPagesInput, setRotPagesInput] = useState("1");
  const [rotTotalPages, setRotTotalPages] = useState(0);
  const [rotPdfUrl, setRotPdfUrl] = useState("");
  const [rotError, setRotError] = useState("");
  const [isRotating, setIsRotating] = useState(false);

  const [numPdfFile, setNumPdfFile] = useState(null);
  const [numPosition, setNumPosition] = useState("bottom-center");
  const [numFormat, setNumFormat] = useState("page-of-total");
  const [numPdfUrl, setNumPdfUrl] = useState("");
  const [numError, setNumError] = useState("");
  const [isNumbering, setIsNumbering] = useState(false);

  const [metaFile, setMetaFile] = useState(null);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaAuthor, setMetaAuthor] = useState("");
  const [metaSubject, setMetaSubject] = useState("");
  const [metaPdfUrl, setMetaPdfUrl] = useState("");
  const [metaError, setMetaError] = useState("");
  const [isSavingMeta, setIsSavingMeta] = useState(false);

  const [wmPdfFile, setWmPdfFile] = useState(null);
  const [wmPdfText, setWmPdfText] = useState("CONFIDENTIAL");
  const [wmPdfOpacity, setWmPdfOpacity] = useState("0.22");
  const [wmPdfUrl, setWmPdfUrl] = useState("");
  const [wmPdfError, setWmPdfError] = useState("");
  const [isStampingWm, setIsStampingWm] = useState(false);

  const [blankPdfFile, setBlankPdfFile] = useState(null);
  const [blankPdfPages, setBlankPdfPages] = useState(0);
  const [blankInsertAfter, setBlankInsertAfter] = useState("0");
  const [blankPdfUrl, setBlankPdfUrl] = useState("");
  const [blankPdfError, setBlankPdfError] = useState("");
  const [isAddingBlank, setIsAddingBlank] = useState(false);

  const [revPdfFile, setRevPdfFile] = useState(null);
  const [revPdfPages, setRevPdfPages] = useState(0);
  const [revPdfUrl, setRevPdfUrl] = useState("");
  const [revPdfError, setRevPdfError] = useState("");
  const [isReversing, setIsReversing] = useState(false);

  const [delPdfFile, setDelPdfFile] = useState(null);
  const [delPdfPages, setDelPdfPages] = useState(0);
  const [delRangeInput, setDelRangeInput] = useState("1");
  const [delPdfUrl, setDelPdfUrl] = useState("");
  const [delPdfError, setDelPdfError] = useState("");
  const [isDeletingPages, setIsDeletingPages] = useState(false);

  if (toolId === "pdf-reverse-pages") {
    const handleSelectRevPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setRevPdfError("");
      if (revPdfUrl) {
        URL.revokeObjectURL(revPdfUrl);
        setRevPdfUrl("");
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setRevPdfFile(file);
        setRevPdfPages(doc.getPageCount());
      } catch {
        setRevPdfFile(null);
        setRevPdfPages(0);
        setRevPdfError(lang === "en" ? "Could not open PDF file." : "PDF फ़ाइल खुल नहीं सकी।");
      }
    };

    const handleReversePdf = async () => {
      setRevPdfError("");
      if (!revPdfFile || revPdfPages < 2) {
        setRevPdfError(
          lang === "en"
            ? "Select a PDF with at least 2 pages."
            : "कम से कम 2 पेज वाली PDF फ़ाइल चुनें।"
        );
        return;
      }
      try {
        setIsReversing(true);
        const bytes = await revPdfFile.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        const outDoc = await PDFDocument.create();
        const reversedIndices = Array.from({ length: revPdfPages }, (_, i) => revPdfPages - 1 - i);
        const copied = await outDoc.copyPages(srcDoc, reversedIndices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        const url = URL.createObjectURL(new Blob([outBytes], { type: "application/pdf" }));
        setRevPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setRevPdfError(
          lang === "en" ? "Could not reverse PDF pages." : "PDF पेज उलटे नहीं जा सके।"
        );
      } finally {
        setIsReversing(false);
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleSelectRevPdf} />
        </div>

        {revPdfPages > 0 && (
          <p className="form-status" style={{ marginBottom: "10px" }}>
            {lang === "en"
              ? `Loaded: ${revPdfFile.name} (${revPdfPages} pages)`
              : `फ़ाइल: ${revPdfFile.name} (${revPdfPages} पेज)`}
          </p>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleReversePdf}
            disabled={isReversing}
          >
            {isReversing
              ? lang === "en"
                ? "Reversing..."
                : "प्रोसेस हो रहा है..."
              : lang === "en"
                ? "Reverse Page Order"
                : "पेज क्रम उलटें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (revPdfUrl) URL.revokeObjectURL(revPdfUrl);
              setRevPdfFile(null);
              setRevPdfPages(0);
              setRevPdfUrl("");
              setRevPdfError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {revPdfError && <p className="error-text">{revPdfError}</p>}

        {revPdfUrl && (
          <div className="preview-box">
            <a href={revPdfUrl} download="reversed-pages.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-page-deleter") {
    const handleSelectDelPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setDelPdfError("");
      if (delPdfUrl) {
        URL.revokeObjectURL(delPdfUrl);
        setDelPdfUrl("");
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setDelPdfFile(file);
        setDelPdfPages(doc.getPageCount());
        setDelRangeInput("1");
      } catch {
        setDelPdfFile(null);
        setDelPdfPages(0);
        setDelPdfError(
          lang === "en" ? "Could not read PDF file." : "PDF फ़ाइल पढ़ी नहीं जा सकी।"
        );
      }
    };

    const handleDeletePages = async () => {
      setDelPdfError("");
      if (!delPdfFile || delPdfPages < 2) {
        setDelPdfError(
          lang === "en"
            ? "Select a PDF with at least 2 pages."
            : "कम से कम 2 पेज वाली PDF फ़ाइल चुनें।"
        );
        return;
      }

      const removeIndices = parsePageSelection(delRangeInput, delPdfPages);
      if (!removeIndices) {
        setDelPdfError(
          lang === "en"
            ? `Enter valid page numbers between 1 and ${delPdfPages}.`
            : `1 से ${delPdfPages} के बीच सही पेज नंबर लिखें।`
        );
        return;
      }

      const removeSet = new Set(removeIndices);
      const keepIndices = Array.from({ length: delPdfPages }, (_, i) => i).filter(
        (idx) => !removeSet.has(idx)
      );

      if (keepIndices.length === 0) {
        setDelPdfError(
          lang === "en"
            ? "At least 1 page must remain in the PDF."
            : "PDF में कम से कम 1 पेज शेष रहना ज़रूरी है।"
        );
        return;
      }

      try {
        setIsDeletingPages(true);
        const bytes = await delPdfFile.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, keepIndices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        const url = URL.createObjectURL(new Blob([outBytes], { type: "application/pdf" }));
        setDelPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setDelPdfError(
          lang === "en" ? "Could not remove pages." : "पेज हटाने में त्रुटि हुई।"
        );
      } finally {
        setIsDeletingPages(false);
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleSelectDelPdf} />
        </div>

        {delPdfPages > 0 && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {lang === "en"
                ? `Loaded: ${delPdfFile.name} (${delPdfPages} pages)`
                : `फ़ाइल: ${delPdfFile.name} (${delPdfPages} पेज)`}
            </p>
            <div className="form-group">
              <label>
                {lang === "en"
                  ? "Pages to Delete (e.g., 2, 4-5)"
                  : "हटाने वाले पेज (जैसे: 2, 4-5)"}
              </label>
              <input
                type="text"
                value={delRangeInput}
                onChange={(e) => setDelRangeInput(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleDeletePages}
            disabled={isDeletingPages}
          >
            {isDeletingPages
              ? lang === "en"
                ? "Removing..."
                : "हट रहे हैं..."
              : lang === "en"
                ? "Delete Selected Pages"
                : "चुने हुए पेज हटाएं"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (delPdfUrl) URL.revokeObjectURL(delPdfUrl);
              setDelPdfFile(null);
              setDelPdfPages(0);
              setDelRangeInput("1");
              setDelPdfUrl("");
              setDelPdfError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {delPdfError && <p className="error-text">{delPdfError}</p>}

        {delPdfUrl && (
          <div className="preview-box">
            <a href={delPdfUrl} download="cleaned-document.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-watermark-stamp") {
    const handleStampPdf = async () => {
      setWmPdfError("");
      if (!wmPdfFile) {
        setWmPdfError(lang === "en" ? "Select a PDF file first." : "पहले PDF फ़ाइल चुनें।");
        return;
      }
      if (!wmPdfText.trim()) {
        setWmPdfError(lang === "en" ? "Enter watermark text." : "वॉटरमार्क टेक्स्ट लिखें।");
        return;
      }

      try {
        setIsStampingWm(true);
        const bytes = await wmPdfFile.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const op = Math.max(0.05, Math.min(0.85, Number(wmPdfOpacity) || 0.22));
        const label = wmPdfText.trim();

        doc.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          const size = Math.max(24, Math.min(54, Math.round(Math.min(width, height) * 0.07)));
          const tw = font.widthOfTextAtSize(label, size);
          page.drawText(label, {
            x: Math.max(24, (width - tw * 0.7) / 2),
            y: height / 2 - size / 2,
            size,
            font,
            color: rgb(0.45, 0.45, 0.5),
            opacity: op,
            rotate: degrees(35),
          });
        });

        const outBytes = await doc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setWmPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setWmPdfError(
          lang === "en" ? "Could not apply PDF watermark." : "PDF वॉटरमार्क नहीं लग सका।"
        );
      } finally {
        setIsStampingWm(false);
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => {
              setWmPdfFile(e.target.files?.[0] || null);
              setWmPdfError("");
              if (wmPdfUrl) {
                URL.revokeObjectURL(wmPdfUrl);
                setWmPdfUrl("");
              }
            }}
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Watermark Text" : "वॉटरमार्क टेक्स्ट"}</label>
            <input
              type="text"
              value={wmPdfText}
              onChange={(e) => setWmPdfText(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>
              {lang === "en"
                ? `Opacity (${Math.round(Number(wmPdfOpacity) * 100)}%)`
                : `पारदर्शिता (${Math.round(Number(wmPdfOpacity) * 100)}%)`}
            </label>
            <input
              type="range"
              min="0.1"
              max="0.7"
              step="0.05"
              value={wmPdfOpacity}
              onChange={(e) => setWmPdfOpacity(e.target.value)}
            />
          </div>
        </div>

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleStampPdf}
            disabled={isStampingWm}
          >
            {isStampingWm
              ? lang === "en"
                ? "Stamping..."
                : "प्रोसेस हो रहा है..."
              : lang === "en"
                ? "Stamp PDF Watermark"
                : "PDF में वॉटरमार्क लगाएं"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (wmPdfUrl) URL.revokeObjectURL(wmPdfUrl);
              setWmPdfFile(null);
              setWmPdfUrl("");
              setWmPdfError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {wmPdfError && <p className="error-text">{wmPdfError}</p>}

        {wmPdfUrl && (
          <div className="preview-box">
            <a href={wmPdfUrl} download="watermarked-document.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-blank-page-adder") {
    const handleLoadBlankPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setBlankPdfError("");
      if (blankPdfUrl) {
        URL.revokeObjectURL(blankPdfUrl);
        setBlankPdfUrl("");
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setBlankPdfFile(file);
        setBlankPdfPages(doc.getPageCount());
      } catch {
        setBlankPdfFile(null);
        setBlankPdfPages(0);
        setBlankPdfError(lang === "en" ? "Could not open PDF file." : "PDF फ़ाइल खुल नहीं सकी।");
      }
    };

    const handleInsertBlank = async () => {
      setBlankPdfError("");
      if (!blankPdfFile || !blankPdfPages) {
        setBlankPdfError(lang === "en" ? "Select a PDF file first." : "पहले PDF चुनें।");
        return;
      }
      const afterNum = Number(blankInsertAfter);
      if (!Number.isInteger(afterNum) || afterNum < 0 || afterNum > blankPdfPages) {
        setBlankPdfError(
          lang === "en"
            ? `Enter a position between 0 (at start) and ${blankPdfPages} (at end).`
            : `0 (शुरुआत) से ${blankPdfPages} (अंत) के बीच सही स्थान लिखें।`
        );
        return;
      }

      try {
        setIsAddingBlank(true);
        const bytes = await blankPdfFile.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const refPage = doc.getPage(Math.max(0, Math.min(blankPdfPages - 1, afterNum - 1 || 0)));
        const { width, height } = refPage.getSize();
        doc.insertPage(afterNum, [width, height]);
        const outBytes = await doc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setBlankPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setBlankPdfError(
          lang === "en" ? "Could not insert blank page." : "खाली पेज नहीं जुड़ सका।"
        );
      } finally {
        setIsAddingBlank(false);
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleLoadBlankPdf} />
        </div>

        {blankPdfPages > 0 && (
          <div className="form-group">
            <label>
              {lang === "en"
                ? `Insert Blank Page After Page # (0 = Start, ${blankPdfPages} = End)`
                : `किस पेज के बाद खाली पेज जोड़ें (0 = शुरुआत, ${blankPdfPages} = अंत)`}
            </label>
            <input
              type="number"
              min="0"
              max={blankPdfPages}
              value={blankInsertAfter}
              onChange={(e) => setBlankInsertAfter(e.target.value)}
            />
          </div>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleInsertBlank}
            disabled={isAddingBlank}
          >
            {isAddingBlank
              ? lang === "en"
                ? "Inserting..."
                : "जुड़ रहा है..."
              : lang === "en"
                ? "Insert Blank Page"
                : "खाली पेज जोड़ें"}
          </button>
          <WorkspaceToolbar
            onClear={() => {
              if (blankPdfUrl) URL.revokeObjectURL(blankPdfUrl);
              setBlankPdfFile(null);
              setBlankPdfPages(0);
              setBlankInsertAfter("0");
              setBlankPdfUrl("");
              setBlankPdfError("");
            }}
            clearLabel={text.clearBtn}
          />
        </div>

        {blankPdfError && <p className="error-text">{blankPdfError}</p>}

        {blankPdfUrl && (
          <div className="preview-box">
            <a href={blankPdfUrl} download="with-blank-page.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-page-numbers") {
    const handleAddPageNumbers = async () => {
      setNumError("");
      if (!numPdfFile) {
        setNumError(lang === "en" ? "Please select a PDF file first." : "कृपया पहले PDF चुनें।");
        return;
      }

      try {
        setIsNumbering(true);
        const bytes = await numPdfFile.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages();
        const total = pages.length;

        pages.forEach((page, idx) => {
          const { width, height } = page.getSize();
          const label =
            numFormat === "number-only" ? `${idx + 1}` : `Page ${idx + 1} of ${total}`;
          const fontSize = 11;
          const textWidth = font.widthOfTextAtSize(label, fontSize);

          let x = (width - textWidth) / 2;
          if (numPosition.endsWith("left")) x = 28;
          if (numPosition.endsWith("right")) x = Math.max(28, width - textWidth - 28);

          const y = numPosition.startsWith("top") ? Math.max(24, height - 28) : 22;
          page.drawText(label, {
            x,
            y,
            size: fontSize,
            font,
            color: rgb(0.2, 0.2, 0.2),
          });
        });

        const outBytes = await doc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setNumPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setNumError(
          lang === "en"
            ? "Could not add page numbers. Check if the PDF is encrypted."
            : "पेज नंबर नहीं जुड़ सके। जांचें कि PDF लॉक तो नहीं है।"
        );
      } finally {
        setIsNumbering(false);
      }
    };

    const handleResetNum = () => {
      if (numPdfUrl) URL.revokeObjectURL(numPdfUrl);
      setNumPdfFile(null);
      setNumPdfUrl("");
      setNumError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => {
              setNumPdfFile(e.target.files?.[0] || null);
              setNumError("");
              if (numPdfUrl) {
                URL.revokeObjectURL(numPdfUrl);
                setNumPdfUrl("");
              }
            }}
          />
        </div>

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Position" : "स्थान"}</label>
            <select
              className="select-input"
              value={numPosition}
              onChange={(e) => setNumPosition(e.target.value)}
            >
              <option value="bottom-center">{lang === "en" ? "Bottom Center" : "नीचे बीच में"}</option>
              <option value="bottom-right">{lang === "en" ? "Bottom Right" : "नीचे दाईं ओर"}</option>
              <option value="bottom-left">{lang === "en" ? "Bottom Left" : "नीचे बाईं ओर"}</option>
              <option value="top-right">{lang === "en" ? "Top Right" : "ऊपर दाईं ओर"}</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Label Format" : "नंबर फ़ॉर्मेट"}</label>
            <select
              className="select-input"
              value={numFormat}
              onChange={(e) => setNumFormat(e.target.value)}
            >
              <option value="page-of-total">Page 1 of N</option>
              <option value="number-only">1, 2, 3...</option>
            </select>
          </div>
        </div>

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleAddPageNumbers}
            disabled={isNumbering}
          >
            {isNumbering
              ? lang === "en"
                ? "Processing..."
                : "प्रोसेस हो रहा है..."
              : lang === "en"
                ? "Add Page Numbers"
                : "पेज नंबर जोड़ें"}
          </button>
          <WorkspaceToolbar onClear={handleResetNum} clearLabel={text.clearBtn} />
        </div>

        {numError && <p className="error-text">{numError}</p>}

        {numPdfUrl && (
          <div className="preview-box">
            <a href={numPdfUrl} download="numbered-document.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-metadata-editor") {
    const handleLoadMetaPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setMetaError("");
      if (metaPdfUrl) {
        URL.revokeObjectURL(metaPdfUrl);
        setMetaPdfUrl("");
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setMetaFile(file);
        setMetaTitle(doc.getTitle() || "");
        setMetaAuthor(doc.getAuthor() || "");
        setMetaSubject(doc.getSubject() || "");
      } catch {
        setMetaFile(null);
        setMetaError(
          lang === "en"
            ? "Could not load PDF metadata. File may be encrypted."
            : "PDF मेटाडेटा लोड नहीं हो सका। फ़ाइल पासवर्ड-लॉक हो सकती है।"
        );
      }
    };

    const handleSaveMetadata = async (e) => {
      e.preventDefault();
      setMetaError("");
      if (!metaFile) {
        setMetaError(lang === "en" ? "Select a PDF file first." : "पहले PDF फ़ाइल चुनें।");
        return;
      }
      try {
        setIsSavingMeta(true);
        const bytes = await metaFile.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        doc.setTitle(metaTitle.trim());
        doc.setAuthor(metaAuthor.trim());
        doc.setSubject(metaSubject.trim());
        const outBytes = await doc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setMetaPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setMetaError(
          lang === "en" ? "Failed to update PDF metadata." : "PDF मेटाडेटा सेव नहीं हो सका।"
        );
      } finally {
        setIsSavingMeta(false);
      }
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleLoadMetaPdf} />
        </div>

        <form onSubmit={handleSaveMetadata}>
          <div className="form-group">
            <label>{lang === "en" ? "Document Title" : "दस्तावेज़ शीर्षक (Title)"}</label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
            />
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Author" : "लेखक (Author)"}</label>
              <input
                type="text"
                value={metaAuthor}
                onChange={(e) => setMetaAuthor(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Subject" : "विषय (Subject)"}</label>
              <input
                type="text"
                value={metaSubject}
                onChange={(e) => setMetaSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn" disabled={isSavingMeta}>
              {isSavingMeta
                ? lang === "en"
                  ? "Saving..."
                  : "सेव हो रहा है..."
                : lang === "en"
                  ? "Update Metadata & Build PDF"
                  : "मेटाडेटा अपडेट करें"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                if (metaPdfUrl) URL.revokeObjectURL(metaPdfUrl);
                setMetaFile(null);
                setMetaTitle("");
                setMetaAuthor("");
                setMetaSubject("");
                setMetaPdfUrl("");
                setMetaError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {metaError && <p className="error-text">{metaError}</p>}

        {metaPdfUrl && (
          <div className="preview-box">
            <a href={metaPdfUrl} download="updated-metadata.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-splitter") {
    const handleSelectSplitPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setSplitError("");
      if (splitPdfUrl) {
        URL.revokeObjectURL(splitPdfUrl);
        setSplitPdfUrl("");
      }

      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setSplitFile(null);
        setSplitTotalPages(0);
        setSplitError(
          lang === "en" ? "Please select a valid PDF file." : "कृपया सही PDF फ़ाइल चुनें।"
        );
        return;
      }

      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const count = doc.getPageCount();
        setSplitFile(file);
        setSplitTotalPages(count);
        setSplitRange(count > 1 ? `1-${Math.min(2, count)}` : "1");
      } catch {
        setSplitFile(null);
        setSplitTotalPages(0);
        setSplitError(
          lang === "en"
            ? "Could not open PDF. It may be encrypted or corrupted."
            : "PDF खुल नहीं सकी। फ़ाइल पासवर्ड-लॉक या खराब हो सकती है।"
        );
      }
    };

    const handleSplitPdf = async () => {
      setSplitError("");
      if (!splitFile || !splitTotalPages) {
        setSplitError(lang === "en" ? "Select a PDF file first." : "पहले PDF फ़ाइल चुनें।");
        return;
      }

      const selectedIndices = parsePageSelection(splitRange, splitTotalPages);
      if (!selectedIndices) {
        setSplitError(
          lang === "en"
            ? `Enter valid page numbers between 1 and ${splitTotalPages} (e.g., 1-2, 4).`
            : `1 से ${splitTotalPages} के बीच सही पेज नंबर लिखें (जैसे: 1-2, 4)।`
        );
        return;
      }

      try {
        setIsSplitting(true);
        const bytes = await splitFile.arrayBuffer();
        const sourceDoc = await PDFDocument.load(bytes);
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(sourceDoc, selectedIndices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        const blob = new Blob([outBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setSplitPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setSplitError(
          lang === "en" ? "Failed to extract pages." : "पेज निकालने में त्रुटि हुई।"
        );
      } finally {
        setIsSplitting(false);
      }
    };

    const handleResetSplit = () => {
      if (splitPdfUrl) URL.revokeObjectURL(splitPdfUrl);
      setSplitFile(null);
      setSplitTotalPages(0);
      setSplitRange("1");
      setSplitPdfUrl("");
      setSplitError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleSelectSplitPdf} />
        </div>

        {splitTotalPages > 0 && (
          <>
            <p className="form-status" style={{ marginBottom: "10px" }}>
              {lang === "en"
                ? `Loaded: ${splitFile.name} (${splitTotalPages} pages)`
                : `फ़ाइल: ${splitFile.name} (${splitTotalPages} पेज)`}
            </p>
            <div className="form-group">
              <label>
                {lang === "en"
                  ? "Pages to Extract (e.g., 1-3, 5)"
                  : "निकालने वाले पेज (जैसे: 1-3, 5)"}
              </label>
              <input
                type="text"
                value={splitRange}
                onChange={(e) => setSplitRange(e.target.value)}
                placeholder="1-2, 4"
              />
            </div>
          </>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleSplitPdf}
            disabled={isSplitting}
          >
            {isSplitting
              ? lang === "en"
                ? "Extracting..."
                : "पेज निकल रहे हैं..."
              : lang === "en"
                ? "Extract Pages"
                : "पेज निकालें"}
          </button>
          <WorkspaceToolbar onClear={handleResetSplit} clearLabel={text.clearBtn} />
        </div>

        {splitError && <p className="error-text">{splitError}</p>}

        {splitPdfUrl && (
          <div className="preview-box">
            <a href={splitPdfUrl} download="extracted-pages.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "images-to-pdf") {
    const handleSelectImagesForPdf = (e) => {
      const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
      setImagesPdfError("");
      if (imagesPdfUrl) {
        URL.revokeObjectURL(imagesPdfUrl);
        setImagesPdfUrl("");
      }
      if (files.length === 0) {
        setImagesPdfError(
          lang === "en" ? "Please select one or more image files." : "कृपया एक या अधिक इमेज चुनें।"
        );
        return;
      }
      if (files.length > MAX_IMAGES_TO_PDF_COUNT) {
        setImagesPdfError(
          lang === "en"
            ? `Select up to ${MAX_IMAGES_TO_PDF_COUNT} images at a time to keep browser memory smooth.`
            : `ब्राउज़र स्मूद रखने के लिए एक बार में अधिकतम ${MAX_IMAGES_TO_PDF_COUNT} इमेज चुनें।`
        );
        return;
      }
      setImgToPdfFiles(files);
    };

    const handleRemoveImgAt = (removeIdx) => {
      setImgToPdfFiles((prev) => prev.filter((_, idx) => idx !== removeIdx));
      if (imagesPdfUrl) {
        URL.revokeObjectURL(imagesPdfUrl);
        setImagesPdfUrl("");
      }
    };

    const handleBuildImagesPdf = async () => {
      setImagesPdfError("");
      if (imgToPdfFiles.length === 0) {
        setImagesPdfError(lang === "en" ? "Select images first." : "कृपया पहले इमेज चुनें।");
        return;
      }

      try {
        setIsBuildingImgPdf(true);
        const doc = await PDFDocument.create();

        for (const imgFile of imgToPdfFiles) {
          const { bytes, width, height } = await fileToImageBytes(imgFile);
          const embedded = await doc.embedJpg(bytes);

          if (imgPageSize === "a4") {
            const pageW = 595.28;
            const pageH = 841.89;
            const margin = 24;
            const maxW = pageW - margin * 2;
            const maxH = pageH - margin * 2;
            const scale = Math.min(maxW / width, maxH / height);
            const drawW = width * scale;
            const drawH = height * scale;
            const page = doc.addPage([pageW, pageH]);
            page.drawImage(embedded, {
              x: (pageW - drawW) / 2,
              y: (pageH - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          } else {
            const page = doc.addPage([width, height]);
            page.drawImage(embedded, { x: 0, y: 0, width, height });
          }
        }

        const pdfBytes = await doc.save();
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setImagesPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setImagesPdfError(
          lang === "en" ? "Could not convert images to PDF." : "इमेज से PDF बनाने में त्रुटि हुई।"
        );
      } finally {
        setIsBuildingImgPdf(false);
      }
    };

    const handleResetImgPdf = () => {
      if (imagesPdfUrl) URL.revokeObjectURL(imagesPdfUrl);
      setImgToPdfFiles([]);
      setImgPageSize("fit");
      setImagesPdfUrl("");
      setImagesPdfError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en"
              ? `Select Images (JPG, PNG, WebP — Max ${MAX_IMAGES_TO_PDF_COUNT})`
              : `इमेज चुनें (JPG, PNG, WebP — अधिकतम ${MAX_IMAGES_TO_PDF_COUNT})`}
          </label>
          <input type="file" accept="image/*" multiple onChange={handleSelectImagesForPdf} />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "PDF Page Size" : "PDF पेज आकार"}</label>
          <select
            className="select-input"
            value={imgPageSize}
            onChange={(e) => setImgPageSize(e.target.value)}
          >
            <option value="fit">
              {lang === "en" ? "Match Image Dimensions" : "इमेज के आकार के अनुसार"}
            </option>
            <option value="a4">A4 Portrait (Fit Centered)</option>
          </select>
        </div>

        {imgToPdfFiles.length > 0 && (
          <ul className="file-list">
            {imgToPdfFiles.map((f, idx) => (
              <li key={`${f.name}-${idx}`}>
                {idx + 1}. {f.name}{" "}
                <button
                  type="button"
                  className="clear-btn"
                  style={{ padding: "2px 8px", fontSize: "0.78rem", marginLeft: "6px" }}
                  onClick={() => handleRemoveImgAt(idx)}
                >
                  {lang === "en" ? "Remove" : "हटाएं"}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleBuildImagesPdf}
            disabled={isBuildingImgPdf}
          >
            {isBuildingImgPdf
              ? lang === "en"
                ? "Creating PDF..."
                : "PDF बन रही है..."
              : lang === "en"
                ? "Convert to PDF"
                : "PDF बनाएं"}
          </button>
          <WorkspaceToolbar onClear={handleResetImgPdf} clearLabel={text.clearBtn} />
        </div>

        {imagesPdfError && <p className="error-text">{imagesPdfError}</p>}

        {imagesPdfUrl && (
          <div className="preview-box">
            <a href={imagesPdfUrl} download="images-to-pdf.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-rotator") {
    const handleSelectRotPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setRotError("");
      if (rotPdfUrl) {
        URL.revokeObjectURL(rotPdfUrl);
        setRotPdfUrl("");
      }

      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setRotFile(file);
        setRotTotalPages(doc.getPageCount());
      } catch {
        setRotFile(null);
        setRotTotalPages(0);
        setRotError(
          lang === "en"
            ? "Could not read PDF file. Check if it is encrypted."
            : "PDF पढ़ी नहीं जा सकी। जांचें कि फ़ाइल पासवर्ड-लॉक तो नहीं है।"
        );
      }
    };

    const handleRotatePdf = async () => {
      setRotError("");
      if (!rotFile || !rotTotalPages) {
        setRotError(lang === "en" ? "Please select a PDF file first." : "कृपया पहले PDF चुनें।");
        return;
      }

      let targetIndices = [];
      if (rotScope === "all") {
        targetIndices = Array.from({ length: rotTotalPages }, (_, i) => i);
      } else {
        const parsed = parsePageSelection(rotPagesInput, rotTotalPages);
        if (!parsed) {
          setRotError(
            lang === "en"
              ? `Enter valid page numbers (1 to ${rotTotalPages}).`
              : `1 से ${rotTotalPages} के बीच सही पेज नंबर लिखें।`
          );
          return;
        }
        targetIndices = parsed;
      }

      try {
        setIsRotating(true);
        const bytes = await rotFile.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pages = doc.getPages();
        const addDeg = Number(rotAngle) || 90;

        targetIndices.forEach((idx) => {
          const page = pages[idx];
          if (page) {
            const current = page.getRotation().angle;
            page.setRotation(degrees((current + addDeg) % 360));
          }
        });

        const saved = await doc.save();
        const blob = new Blob([saved], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setRotPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setRotError(lang === "en" ? "Could not rotate PDF pages." : "PDF पेज रोटेट नहीं हो सके।");
      } finally {
        setIsRotating(false);
      }
    };

    const handleResetRotate = () => {
      if (rotPdfUrl) URL.revokeObjectURL(rotPdfUrl);
      setRotFile(null);
      setRotAngle("90");
      setRotScope("all");
      setRotPagesInput("1");
      setRotTotalPages(0);
      setRotPdfUrl("");
      setRotError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>{lang === "en" ? "Select PDF File" : "PDF फ़ाइल चुनें"}</label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleSelectRotPdf} />
        </div>

        {rotTotalPages > 0 && (
          <p className="form-status" style={{ marginBottom: "10px" }}>
            {lang === "en"
              ? `File: ${rotFile.name} (${rotTotalPages} pages)`
              : `फ़ाइल: ${rotFile.name} (${rotTotalPages} पेज)`}
          </p>
        )}

        <div className="two-col-inputs">
          <div className="form-group">
            <label>{lang === "en" ? "Rotation Angle" : "रोटेशन कोण"}</label>
            <select
              className="select-input"
              value={rotAngle}
              onChange={(e) => setRotAngle(e.target.value)}
            >
              <option value="90">90° Clockwise</option>
              <option value="180">180° Flip</option>
              <option value="270">90° Counter-Clockwise (270°)</option>
            </select>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Apply To" : "किस पर लागू करें"}</label>
            <select
              className="select-input"
              value={rotScope}
              onChange={(e) => setRotScope(e.target.value)}
            >
              <option value="all">{lang === "en" ? "All Pages" : "सभी पेज"}</option>
              <option value="selected">{lang === "en" ? "Specific Pages" : "चुने हुए पेज"}</option>
            </select>
          </div>
        </div>

        {rotScope === "selected" && (
          <div className="form-group">
            <label>{lang === "en" ? "Page Numbers (e.g., 1, 3-4)" : "पेज नंबर (जैसे: 1, 3-4)"}</label>
            <input
              type="text"
              value={rotPagesInput}
              onChange={(e) => setRotPagesInput(e.target.value)}
            />
          </div>
        )}

        <div className="action-row">
          <button
            type="button"
            className="submit-btn"
            onClick={handleRotatePdf}
            disabled={isRotating}
          >
            {isRotating
              ? lang === "en"
                ? "Rotating..."
                : "रोटेट हो रहा है..."
              : lang === "en"
                ? "Rotate PDF"
                : "PDF रोटेट करें"}
          </button>
          <WorkspaceToolbar onClear={handleResetRotate} clearLabel={text.clearBtn} />
        </div>

        {rotError && <p className="error-text">{rotError}</p>}

        {rotPdfUrl && (
          <div className="preview-box">
            <a href={rotPdfUrl} download="rotated-document.pdf" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn} (.pdf)
            </a>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "pdf-inspector") {
    const handleInspectPdf = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setInspectError("");
      setInspectInfo(null);

      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setInspectError(
          lang === "en" ? "Please select a valid PDF file." : "कृपया सही PDF फ़ाइल चुनें।"
        );
        return;
      }

      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pageCount = doc.getPageCount();
        const firstPage = pageCount > 0 ? doc.getPage(0) : null;
        const sizePt = firstPage ? firstPage.getSize() : null;

        setInspectInfo({
          fileName: file.name,
          fileSizeKb: (file.size / 1024).toFixed(1),
          pageCount,
          firstPageSize: sizePt
            ? `${Math.round(sizePt.width)} × ${Math.round(sizePt.height)} pt`
            : "N/A",
          title: doc.getTitle() || (lang === "en" ? "Not specified" : "उपलब्ध नहीं"),
          author: doc.getAuthor() || (lang === "en" ? "Not specified" : "उपलब्ध नहीं"),
        });
      } catch {
        setInspectError(
          lang === "en"
            ? "Could not inspect this PDF. It may be password-protected or corrupted."
            : "यह PDF पढ़ी नहीं जा सकी। यह पासवर्ड से सुरक्षित या खराब हो सकती है।"
        );
      }
    };

    const handleResetInspect = () => {
      setInspectInfo(null);
      setInspectError("");
    };

    return (
      <div>
        <div className="form-group">
          <label>
            {lang === "en" ? "Select PDF File to Inspect" : "जांचने के लिए PDF फ़ाइल चुनें"}
          </label>
          <input type="file" accept="application/pdf,.pdf" onChange={handleInspectPdf} />
        </div>

        <WorkspaceToolbar onClear={handleResetInspect} clearLabel={text.clearBtn} />

        {inspectError && <p className="error-text">{inspectError}</p>}

        {inspectInfo && (
          <div style={{ marginTop: "14px" }}>
            <div className="stats-grid">
              <div className="stat-box">
                <strong>{inspectInfo.pageCount}</strong>
                <span>{lang === "en" ? "Total Pages" : "कुल पेज"}</span>
              </div>
              <div className="stat-box">
                <strong>{inspectInfo.fileSizeKb} KB</strong>
                <span>{lang === "en" ? "File Size" : "फ़ाइल साइज़"}</span>
              </div>
              <div className="stat-box">
                <strong>{inspectInfo.firstPageSize}</strong>
                <span>{lang === "en" ? "Page 1 Size" : "पेज 1 आकार"}</span>
              </div>
            </div>

            <pre className="code-output" style={{ marginTop: "10px" }}>
              {`${lang === "en" ? "File" : "फ़ाइल"}: ${inspectInfo.fileName}\n${
                lang === "en" ? "Title" : "शीर्षक"
              }: ${inspectInfo.title}\n${lang === "en" ? "Author" : "लेखक"}: ${inspectInfo.author}`}
            </pre>
          </div>
        )}
      </div>
    );
  }

  const handlePdfSelect = (e) => {
    const selected = Array.from(e.target.files || []).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl("");
    }
    setPdfError("");
    if (selected.length > MAX_PDF_MERGE_FILES) {
      setPdfError(
        lang === "en"
          ? `Select up to ${MAX_PDF_MERGE_FILES} PDF files at once.`
          : `एक बार में अधिकतम ${MAX_PDF_MERGE_FILES} PDF फ़ाइलें चुनें।`
      );
      return;
    }
    const totalBytes = selected.reduce((acc, f) => acc + f.size, 0);
    if (totalBytes > MAX_PDF_MERGE_BYTES) {
      setPdfError(
        lang === "en"
          ? "Combined PDF size exceeds 50 MB browser limit."
          : "चुनी गई PDF फ़ाइलों का कुल साइज़ 50 MB ब्राउज़र सीमा से अधिक है।"
      );
      return;
    }
    setPdfFiles(selected);
  };

  const handleRemovePdfAt = (removeIdx) => {
    setPdfFiles((prev) => prev.filter((_, idx) => idx !== removeIdx));
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl("");
    }
  };

  const handleMergePdfs = async () => {
    if (pdfFiles.length < 2) {
      setPdfError(
        lang === "en"
          ? "Please select at least 2 PDF files to merge."
          : "मर्ज करने के लिए कम से कम 2 PDF फ़ाइलें चुनें।"
      );
      return;
    }

    try {
      setIsMerging(true);
      setPdfError("");
      const mergedDoc = await PDFDocument.create();

      for (const file of pdfFiles) {
        const bytes = await file.arrayBuffer();
        const donorDoc = await PDFDocument.load(bytes);
        const copiedPages = await mergedDoc.copyPages(donorDoc, donorDoc.getPageIndices());
        copiedPages.forEach((page) => mergedDoc.addPage(page));
      }

      const mergedBytes = await mergedDoc.save();
      const blob = new Blob([mergedBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setMergedPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch {
      setPdfError(
        lang === "en"
          ? "Could not merge one of the PDFs. Check if any file is password-protected or corrupted."
          : "PDF मर्ज नहीं हो सकी। जांचें कि कोई फ़ाइल पासवर्ड से सुरक्षित या खराब तो नहीं है।"
      );
    } finally {
      setIsMerging(false);
    }
  };

  const handleResetPdf = () => {
    setPdfFiles([]);
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl("");
    }
    setPdfError("");
  };

  return (
    <div>
      <div className="form-group">
        <label>
          {lang === "en"
            ? `Select 2 or more PDF files (Max ${MAX_PDF_MERGE_FILES}, Total ≤ 50 MB)`
            : `2 या अधिक PDF फ़ाइलें चुनें (अधिकतम ${MAX_PDF_MERGE_FILES}, कुल ≤ 50 MB)`}
        </label>
        <input type="file" accept="application/pdf" multiple onChange={handlePdfSelect} />
      </div>
      {pdfFiles.length > 0 && (
        <ul className="file-list">
          {pdfFiles.map((f, idx) => (
            <li key={`${f.name}-${idx}`}>
              {idx + 1}. {f.name} ({Math.round(f.size / 1024)} KB){" "}
              <button
                type="button"
                className="clear-btn"
                style={{ padding: "2px 8px", fontSize: "0.78rem", marginLeft: "6px" }}
                onClick={() => handleRemovePdfAt(idx)}
              >
                {lang === "en" ? "Remove" : "हटाएं"}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="action-row">
        <button
          type="button"
          className="submit-btn"
          onClick={handleMergePdfs}
          disabled={isMerging}
        >
          {isMerging
            ? lang === "en"
              ? "Merging..."
              : "मर्ज हो रहा है..."
            : lang === "en"
              ? "Merge PDFs"
              : "PDF मर्ज करें"}
        </button>
        <WorkspaceToolbar onClear={handleResetPdf} clearLabel={text.clearBtn} />
      </div>
      {pdfError && <p className="error-text">{pdfError}</p>}
      {mergedPdfUrl && (
        <div className="preview-box">
          <a
            href={mergedPdfUrl}
            download="merged-global-tech-tools.pdf"
            className="submit-btn inline-link"
          >
            <Download size={15} /> {text.downloadBtn}
          </a>
        </div>
      )}
    </div>
  );
}