import { Check, Copy, Download, RotateCcw } from "lucide-react";

export default function WorkspaceToolbar({
  copyValue = "",
  copied = false,
  lang = "en",
  onCopy,
  onClear,
  onDownload,
  clearLabel,
  copyLabel,
  copiedLabel,
  downloadLabel,
}) {
  const isHi = lang === "hi";
  const resolvedCopyLabel = copyLabel || (isHi ? "रिज़ल्ट कॉपी करें" : "Copy Result");
  const resolvedCopiedLabel = copiedLabel || (isHi ? "कॉपी हो गया" : "Copied");
  const resolvedClearLabel = clearLabel || (isHi ? "साफ़ करें" : "Clear");
  const resolvedDownloadLabel =
    downloadLabel || (isHi ? "रिज़ल्ट डाउनलोड करें" : "Download Result");

  const normalizedCopyValue =
    typeof copyValue === "string"
      ? copyValue
      : copyValue == null
      ? ""
      : String(copyValue);

  return (
    <div className="action-row">
      {typeof onCopy === "function" && (
        <button
          type="button"
          className="submit-btn"
          disabled={!normalizedCopyValue}
          onClick={() => onCopy(normalizedCopyValue)}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? resolvedCopiedLabel : resolvedCopyLabel}</span>
        </button>
      )}

      {typeof onDownload === "function" && (
        <button
          type="button"
          className="clear-btn"
          disabled={!normalizedCopyValue}
          onClick={() => onDownload(normalizedCopyValue)}
        >
          <Download size={14} />
          <span>{resolvedDownloadLabel}</span>
        </button>
      )}

      {typeof onClear === "function" && (
        <button type="button" className="clear-btn" onClick={onClear}>
          <RotateCcw size={14} />
          <span>{resolvedClearLabel}</span>
        </button>
      )}
    </div>
  );
}