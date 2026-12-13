import { ArrowUpRight } from "lucide-react";
import ToolIcon from "./ToolIcon";
import StatusState from "./StatusState";

export default function ToolSection({
  id,
  title,
  countLabel,
  tools = [],
  categories = [],
  lang = "en",
  openToolLabel = "Open Tool",
  emptyText = "No matching tools found.",
  recentToolIds = [],
  favoriteToolIds = [],
  onSelectTool,
  onToggleFavorite,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const safeTools = Array.isArray(tools) ? tools : [];
  const safeCategories = Array.isArray(categories) ? categories : [];
  const recentSet = new Set(Array.isArray(recentToolIds) ? recentToolIds : []);
  const favoriteSet = new Set(Array.isArray(favoriteToolIds) ? favoriteToolIds : []);

  const categoryMap = new Map(
    safeCategories.map((c) => [
      c.id,
      typeof c.name === "object" ? c.name?.[activeLang] || c.name?.en || c.id : c.name || c.id,
    ])
  );

  return (
    <section id={id} className="section" aria-label={title || "Tools"}>
      <div className="container">
        <div className="section-header">
          <h2>{title}</h2>
          {countLabel && <span className="section-meta">{countLabel}</span>}
        </div>

        {safeTools.length === 0 ? (
          <StatusState
            variant="empty"
            title={isHi ? "कोई टूल नहीं मिला" : "No Matching Tools Found"}
            description={emptyText}
          />
        ) : (
          <div className="grid-tools">
            {safeTools.map((tool) => {
              const toolName =
                typeof tool.name === "object"
                  ? tool.name?.[activeLang] || tool.name?.en || tool.id
                  : tool.name || tool.id;
              const toolDesc =
                typeof tool.desc === "object"
                  ? tool.desc?.[activeLang] || tool.desc?.en || ""
                  : tool.desc || "";
              const toolBadge =
                typeof tool.badge === "object"
                  ? tool.badge?.[activeLang] || tool.badge?.en || ""
                  : tool.badge || "";

              const isRecent = recentSet.has(tool.id);
              const isFavorite = favoriteSet.has(tool.id);
              const badgeText =
                toolBadge ||
                (isFavorite
                  ? isHi
                    ? "पसंदीदा"
                    : "Saved"
                  : isRecent
                  ? isHi
                    ? "हाल ही में प्रयुक्त"
                    : "Recent"
                  : "");

              return (
                <article key={tool.id} className="tool-card">
                  <div>
                    <div className="tool-top">
                      <span
                        className="tool-tag"
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        <ToolIcon tool={tool} categoryId={tool.category} size={14} />
                        <span>{categoryMap.get(tool.category) || tool.category}</span>
                      </span>
                      {badgeText && <span className="tool-badge">{badgeText}</span>}
                    </div>
                    <h3>{toolName}</h3>
                    <p>{toolDesc}</p>
                  </div>

                  <div className="action-row">
                    <a
                      href={`/tools/${tool.id}`}
                      className="tool-link"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool?.(tool);
                      }}
                    >
                      <span>{openToolLabel}</span>
                      <ArrowUpRight size={17} />
                    </a>

                    {typeof onToggleFavorite === "function" && (
                      <button
                        type="button"
                        className={isFavorite ? "submit-btn" : "clear-btn"}
                        onClick={() => onToggleFavorite(tool.id)}
                        aria-pressed={isFavorite}
                      >
                        {isFavorite
                          ? isHi
                            ? "सेव्ड"
                            : "Saved"
                          : isHi
                          ? "सेव"
                          : "Save"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}