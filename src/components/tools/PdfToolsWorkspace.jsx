import { useRef, useState } from "react";
import { Download, FileText, Image as ImageIcon, Printer, RotateCcw } from "lucide-react";

function inspectPdfMeta(file, arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const sample = new TextDecoder("latin1").decode(bytes.slice(0, Math.min(bytes.length, 250000)));
  const versionMatch = sample.match(/%PDF-(\d+\.\d+)/);
  const pageMatches = sample.match(/\/Type\s*\/Page\b/g);
  const pagesCount = pageMatches ? Math.max(1, pageMatches.length) : null;

  return {
    name: file.name,
    sizeKb: Math.max(1, Math.round(file.size / 1024)),
    version: versionMatch ? versionMatch[1] : "Unknown",
    pages: pagesCount,
  };
}

export default function PdfToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const pdfInputRef = useRef(null);
  const imgInputRef = useRef(null);

  const [pdfFiles, setPdfFiles] = useState([]);
  const [imageItems, setImageItems] = useState([]);
  const [docTitle, setDocTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [watermarkText, setWatermarkText] = useState("");
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [docBody, setDocBody] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handlePdfChange = async (e) => {
    const files = Array.from(e.target.files || []);
    setErrorMsg("");
    setStatusMsg("");

    if (!files.length) {
      setPdfFiles([]);
      return;
    }

    const valid = files.filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (valid.length !== files.length) {
      setErrorMsg(isHi ? "कृपया केवल PDF फ़ाइलें चुनें।" : "Please select valid PDF files only.");
      return;
    }

    const inspected = await Promise.all(
      valid.map(async (file) => {
        try {
          const buf = await file.arrayBuffer();
          return inspectPdfMeta(file, buf);
        } catch {
          return {
            name: file.name,
            sizeKb: Math.max(1, Math.round(file.size / 1024)),
            version: "Unknown",
            pages: null,
          };
        }
      })
    );

    setPdfFiles(inspected);
    setStatusMsg(
      isHi
        ? `${inspected.length} PDF फ़ाइल का मेटाडेटा पढ़ा गया।`
        : `Inspected ${inspected.length} PDF file(s).`
    );
  };

  const handleImagesChange = async (e) => {
    const files = Array.from(e.target.files || []);
    setErrorMsg("");
    setStatusMsg("");

    if (!files.length) {
      setImageItems([]);
      return;
    }

    const valid = files.filter((f) => f.type.startsWith("image/"));
    if (valid.length !== files.length) {
      setErrorMsg(isHi ? "कृपया केवल इमेज फ़ाइलें चुनें।" : "Please select valid image files only.");
      return;
    }

    const dataUrls = await Promise.all(
      valid.map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ name: file.name, src: String(reader.result || "") });
            reader.onerror = () => reject(new Error("Read failed"));
            reader.readAsDataURL(file);
          })
      )
    );

    setImageItems(dataUrls);
    setStatusMsg(
      isHi
        ? `${dataUrls.length} इमेज PDF एक्सपोर्ट के लिए तैयार हैं।`
        : `${dataUrls.length} image(s) ready for PDF export.`
    );
  };

  const handlePrintPdf = () => {
    setErrorMsg("");
    setStatusMsg("");

    const hasContent =
      docTitle.trim() || docBody.trim() || imageItems.length > 0 || pdfFiles.length > 0;
    if (!hasContent) {
      setErrorMsg(
        isHi
          ? "कृपया शीर्षक, टेक्स्ट, PDF या इमेज चुनें।"
          : "Enter a title, text, PDF list, or images to export."
      );
      return;
    }

    const escapeHtml = (val) =>
      String(val || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const safeTitle = escapeHtml(docTitle.trim() || tool?.name?.[lang] || "Document");
    const safeAuthor = escapeHtml(authorName.trim());
    const safeWatermark = escapeHtml(watermarkText.trim());
    const safeBody = escapeHtml(docBody).replace(/\n/g, "<br/>");

    const pdfSummaryHtml =
      pdfFiles.length > 0
        ? `<div class="meta-box"><strong>PDF Summary:</strong><ul>${pdfFiles
            .map(
              (p) =>
                `<li>${escapeHtml(p.name)} — ${p.sizeKb} KB, PDF ${escapeHtml(p.version)}${
                  p.pages ? `, ~${p.pages} pages` : ""
                }</li>`
            )
            .join("")}</ul></div>`
        : "";

    const imagesHtml =
      imageItems.length > 0
        ? `<div class="img-grid">${imageItems
            .map(
              (img) =>
                `<figure><img src="${img.src}" alt="${escapeHtml(img.name)}" /><figcaption>${escapeHtml(
                  img.name
                )}</figcaption></figure>`
            )
            .join("")}</div>`
        : "";

    const printWin = window.open("", "_blank", "width=860,height=680");
    if (!printWin) {
      setErrorMsg(
        isHi
          ? "पॉप-अप ब्लॉक है। कृपया ब्राउज़र में पॉप-अप अनुमति दें।"
          : "Pop-up blocked. Please allow pop-ups to open the print-to-PDF view."
      );
      return;
    }

    printWin.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${safeTitle}</title>
          <style>
            @page { margin: 24mm; }
            body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.65; position: relative; }
            h1 { margin: 0 0 8px; font-size: 24px; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px; }
            .author { color: #475569; font-size: 13px; margin-bottom: 18px; }
            .meta-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 18px; font-size: 13px; }
            .img-grid { display: grid; gap: 16px; margin-top: 16px; }
            figure { margin: 0; page-break-inside: avoid; }
            img { max-width: 100%; height: auto; border-radius: 6px; display: block; }
            figcaption { font-size: 12px; color: #64748b; margin-top: 4px; }
            .watermark {
              position: fixed;
              inset: 0;
              display: flex;
              align-items: center;
              justify-content: center;
              pointer-events: none;
              font-size: 52px;
              font-weight: 800;
              color: rgba(15, 23, 42, 0.08);
              transform: rotate(-28deg);
              z-index: 0;
            }
            ${
              includePageNumbers
                ? `.page-num::after { content: "Page " counter(page); }
                   .page-num { position: fixed; bottom: 8mm; right: 0; font-size: 11px; color: #64748b; }`
                : ""
            }
          </style>
        </head>
        <body>
          ${safeWatermark ? `<div class="watermark">${safeWatermark}</div>` : ""}
          <div style="position:relative;z-index:1;">
            <h1>${safeTitle}</h1>
            ${safeAuthor ? `<div class="author">Author: ${safeAuthor}</div>` : ""}
            ${pdfSummaryHtml}
            ${safeBody ? `<div>${safeBody}</div>` : ""}
            ${imagesHtml}
          </div>
          ${includePageNumbers ? `<div class="page-num"></div>` : ""}
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
    setStatusMsg(
      isHi ? "प्रिंट / Save as PDF डायलॉग खोला गया।" : "Print / Save as PDF dialog opened."
    );
  };

  const handleDownloadText = () => {
    setErrorMsg("");
    setStatusMsg("");
    const lines = [];
    if (docTitle.trim()) lines.push(docTitle.trim());
    if (authorName.trim()) lines.push(`Author: ${authorName.trim()}`);
    if (pdfFiles.length > 0) {
      lines.push(
        "PDF Files:\n" +
          pdfFiles
            .map(
              (p) =>
                `- ${p.name} (${p.sizeKb} KB, PDF ${p.version}${p.pages ? `, ~${p.pages} pages` : ""})`
            )
            .join("\n")
      );
    }
    if (docBody.trim()) lines.push(docBody.trim());

    const combined = lines.join("\n\n");
    if (!combined.trim()) {
      setErrorMsg(
        isHi ? "डाउनलोड करने के लिए सामग्री लिखें।" : "Enter text content before downloading."
      );
      return;
    }

    const blob = new Blob([combined], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(docTitle.trim() || tool?.id || "document")
      .toLowerCase()
      .replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMsg(isHi ? "फ़ाइल डाउनलोड हो गई।" : "Text file downloaded.");
  };

  const handleReset = () => {
    setPdfFiles([]);
    setImageItems([]);
    setDocTitle("");
    setAuthorName("");
    setWatermarkText("");
    setIncludePageNumbers(true);
    setDocBody("");
    setErrorMsg("");
    setStatusMsg("");
    if (pdfInputRef.current) pdfInputRef.current.value = "";
    if (imgInputRef.current) imgInputRef.current.value = "";
  };

  return (
    <div>
      <div className="two-col-inputs">
        <div className="form-group">
          <label htmlFor="pdf-files-input">
            <FileText size={15} className="inline-icon" />{" "}
            <span>{isHi ? "PDF फ़ाइलें जांचें" : "Inspect PDF Files"}</span>
          </label>
          <input
            ref={pdfInputRef}
            id="pdf-files-input"
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handlePdfChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pdf-images-input">
            <ImageIcon size={15} className="inline-icon" />{" "}
            <span>{isHi ? "इमेज से PDF (Images to PDF)" : "Images to PDF"}</span>
          </label>
          <input
            ref={imgInputRef}
            id="pdf-images-input"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImagesChange}
          />
        </div>
      </div>

      {pdfFiles.length > 0 && (
        <ul className="file-list">
          {pdfFiles.map((f) => (
            <li key={`${f.name}-${f.sizeKb}`}>
              <strong>{f.name}</strong> ({f.sizeKb} KB • PDF {f.version}
              {f.pages ? ` • ~${f.pages} pages` : ""})
            </li>
          ))}
        </ul>
      )}

      <div className="two-col-inputs">
        <div className="form-group">
          <label htmlFor="pdf-doc-title">
            {isHi ? "दस्तावेज़ शीर्षक" : "Document Title"}
          </label>
          <input
            id="pdf-doc-title"
            type="text"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            placeholder={isHi ? "शीर्षक लिखें..." : "Enter document title..."}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pdf-author">{isHi ? "लेखक / मेटाडेटा" : "Author / Metadata"}</label>
          <input
            id="pdf-author"
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder={isHi ? "लेखक का नाम (वैकल्पिक)" : "Author name (optional)"}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pdf-watermark">{isHi ? "वॉटरमार्क टेक्स्ट" : "Watermark Text"}</label>
          <input
            id="pdf-watermark"
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            placeholder={isHi ? "जैसे DRAFT या CONFIDENTIAL" : "e.g. DRAFT or CONFIDENTIAL"}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={includePageNumbers}
            onChange={(e) => setIncludePageNumbers(e.target.checked)}
          />
          <span>{isHi ? "प्रिंट PDF में पेज नंबर जोड़ें" : "Include page numbers in print PDF"}</span>
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="pdf-doc-body">
          {isHi ? "दस्तावेज़ सामग्री" : "Document Content"}
        </label>
        <textarea
          id="pdf-doc-body"
          rows={6}
          value={docBody}
          onChange={(e) => setDocBody(e.target.value)}
          placeholder={
            isHi
              ? "यहाँ अपना टेक्स्ट लिखें जिसे PDF में सेव करना है..."
              : "Write text content to export via Save as PDF..."
          }
        />
      </div>

      <div className="action-row">
        <button type="button" className="submit-btn" onClick={handlePrintPdf}>
          <Printer size={15} />
          <span>{isHi ? "PDF के रूप में सेव / प्रिंट करें" : "Save / Print as PDF"}</span>
        </button>

        <button type="button" className="clear-btn" onClick={handleDownloadText}>
          <Download size={15} />
          <span>{isHi ? "टेक्स्ट डाउनलोड" : "Download .TXT"}</span>
        </button>

        <button type="button" className="clear-btn" onClick={handleReset}>
          <RotateCcw size={15} />
          <span>{isHi ? "रीसेट" : "Reset"}</span>
        </button>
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