import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { useState } from "react";

export default function WorkspaceToolbar({
  lang = "en",
  copyTextValue = "",
  downloadName = "output.txt",
  downloadMime = "text/plain;charset=utf-8",
  onReset,
}) {
  const isHi = lang === "hi";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!copyTextValue) return;
    try {
      await navigator.clipboard.writeText(copyTextValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const area = document.createElement("textarea");
      area.value = copyTextValue;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!copyTextValue) return;
    const blob = new Blob([copyTextValue], { type: downloadMime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="action-row" style={{ marginTop: "14px" }}>
      {copyTextValue ? (
        <button type="button" className="clear-btn" onClick={handleCopy}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>
            {copied
              ? isHi
                ? "कॉपी हो गया"
                : "Copied"
              : isHi
              ? "कॉपी करें"
              : "Copy"}
          </span>
        </button>
      ) : null}

      {copyTextValue ? (
        <button type="button" className="clear-btn" onClick={handleDownload}>
          <Download size={15} />
          <span>{isHi ? "डाउनलोड" : "Download"}</span>
        </button>
      ) : null}

      {typeof onReset === "function" && (
        <button type="button" className="clear-btn" onClick={onReset}>
          <RotateCcw size={15} />
          <span>{isHi ? "रीसेट" : "Reset"}</span>
        </button>
      )}
    </div>
  );
}