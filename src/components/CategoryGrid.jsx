import {
  Braces,
  Calculator,
  Code2,
  FileText,
  Image,
  QrCode,
  SearchCheck,
  Sparkles,
  Type,
  Video,
  Wrench,
} from "lucide-react";
import StatusState from "./StatusState";

const CATEGORY_ICON_MAP = {
  pdf: FileText,
  image: Image,
  text: Type,
  developer: Code2,
  calculator: Calculator,
  qr: QrCode,
  seo: SearchCheck,
  media: Video,
  ai: Sparkles,
  FileText,
  Image,
  Type,
  Code2,
  Calculator,
  QrCode,
  SearchCheck,
  Video,
  Sparkles,
  Braces,
  Wrench,
};

export default function CategoryGrid({
  id = "categories",
  title = "Explore Categories",
  countLabel = "",
  categories = [],
  toolCounts = {},
  selectedCategory = "all",
  lang = "en",
  onSelectCategory,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const safeCategories = Array.isArray(categories) ? categories : [];
  const activeCat = selectedCategory ?? "all";

  return (
    <section id={id} className="section" aria-label={title}>
      <div className="container">
        <div className="section-header">
          <h2>{title}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {activeCat !== "all" && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => onSelectCategory?.("all")}
              >
                {isHi ? "सभी कैटेगरी दिखाएं" : "Show All Categories"}
              </button>
            )}
            {countLabel && <span className="section-meta">{countLabel}</span>}
          </div>
        </div>

        {safeCategories.length === 0 ? (
          <StatusState
            variant="empty"
            title={isHi ? "कोई कैटेगरी उपलब्ध नहीं है" : "No Categories Available"}
            description={
              isHi
                ? "फिलहाल दिखाने के लिए कोई कैटेगरी नहीं है।"
                : "There are no categories to display right now."
            }
          />
        ) : (
          <div className="grid-categories">
            {safeCategories.map((cat) => {
              const IconComp =
                CATEGORY_ICON_MAP[cat.icon] || CATEGORY_ICON_MAP[cat.id] || Wrench;
              const isSelected = activeCat === cat.id;
              const catName =
                typeof cat.name === "object"
                  ? cat.name?.[activeLang] || cat.name?.en || cat.id
                  : cat.name || cat.id;
              const catDesc =
                typeof cat.desc === "object"
                  ? cat.desc?.[activeLang] || cat.desc?.en || ""
                  : cat.desc || "";
              const itemCount =
                toolCounts && typeof toolCounts === "object" ? toolCounts[cat.id] : undefined;

              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-card ${isSelected ? "selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectCategory?.(cat.id)}
                >
                  <span className="category-icon">
                    <IconComp size={20} />
                  </span>
                  <div>
                    <h3>
                      {catName}
                      {typeof itemCount === "number" ? ` (${itemCount})` : ""}
                    </h3>
                    <p>{catDesc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}