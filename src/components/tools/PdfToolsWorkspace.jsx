import { useState } from "react";
import { Download, FileText, Printer, RotateCcw } from "lucide-react";

export default function PdfToolsWorkspace({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [docTitle, setDocTitle] = useState("");
  const [docBody, setDocBody] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    setErrorMsg("");
    setStatusMsg("");
    if (files.length === 0) {
      setSelectedFiles([]);
      return;
    }

    const valid = files.filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (valid.length !== files.length) {
      setErrorMsg(
        isHi
          ? "कृपया केवल PDF फ़ाइलें चुनें।"
          : "Please select valid PDF files only."
      );
      return;
    }

    setSelectedFiles(
      valid.map((f) => ({
        name: f.name,
        sizeKb: Math.max(1, Math.round(f.size / 1024)),
      }))
    );
    setStatusMsg(
      isHi
        ? `${valid.length} PDF फ़ाइल चयनित की गई।`
        : `${valid.length} PDF file(s) selected.`
    );
  };

  const handlePrintPdf = () => {
    setErrorMsg("");
    setStatusMsg("");
    if (!docTitle.trim() && !docBody.trim()) {
      setErrorMsg(
        isHi
          ? "कृपया PDF के लिए शीर्षक या सामग्री लिखें।"
          : "Please enter a title or text content to export as PDF."
      );
      return;
    }

    const safeTitle = (docTitle.trim() || "Document").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeBody = (docBody || "")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");

    const printWin = window.open("", "_blank", "width=820,height=640");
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
            body { font-family: system-ui, -apple-system, sans-serif; padding: 36px; color: #0f172a; line-height: 1.65; }
            h1 { margin-top: 0; font-size: 24px; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px; }
          </style>
        </head>
        <body>
          <h1>${safeTitle}</h1>
          <div>${safeBody}</div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
    setStatusMsg(
      isHi
        ? "प्रिंट / Save as PDF डायलॉग खोला गया।"
        : "Print / Save as PDF dialog opened."
    );
  };

  const handleDownloadText = () => {
    setErrorMsg("");
    setStatusMsg("");
    const combined = `${docTitle.trim() ? `${docTitle.trim()}\n\n` : ""}${docBody}`;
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
    link.download = `${(docTitle.trim() || tool?.id || "document").toLowerCase().replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMsg(isHi ? "फ़ाइल डाउनलोड हो गई।" : "Text file downloaded.");
  };

  const handleReset = () => {
    setSelectedFiles([]);
    setDocTitle("");
    setDocBody("");
    setErrorMsg("");
    setStatusMsg("");
  };

  return (
    <div>
      <div className="form-group">
        <label htmlFor="pdf-files-input">
          <FileText size={15} className="inline-icon" />{" "}
          <span>{isHi ? "PDF फ़ाइलें जांचें (वैकल्पिक)" : "Inspect PDF Files (Optional)"}</span>
        </label>
        <input
          id="pdf-files-input"
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={handleFilesChange}
        />
      </div>

      {selectedFiles.length > 0 && (
        <ul className="file-list">
          {selectedFiles.map((f) => (
            <li key={`${f.name}-${f.sizeKb}`}>
              <strong>{f.name}</strong> ({f.sizeKb} KB)
            </li>
          ))}
        </ul>
      )}

      <div className="form-group">
        <label htmlFor="pdf-doc-title">
          {isHi ? "दस्तावेज़ शीर्षक (Text to PDF के लिए)" : "Document Title (for Text to PDF)"}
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