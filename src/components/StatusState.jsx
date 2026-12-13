import { AlertTriangle, FolderOpen, Loader2 } from "lucide-react";

export default function StatusState({
  variant = "empty",
  title = "",
  description = "",
  actionLabel = "",
  onAction,
}) {
  const IconComp =
    variant === "loading"
      ? Loader2
      : variant === "error"
      ? AlertTriangle
      : FolderOpen;

  return (
    <div className="status-state-card" role={variant === "error" ? "alert" : "status"}>
      <div className="status-state-icon">
        <IconComp size={22} className={variant === "loading" ? "spin-icon" : ""} />
      </div>
      {title && <h3>{title}</h3>}
      {description && <p>{description}</p>}
      {actionLabel && typeof onAction === "function" && (
        <button type="button" className="clear-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}