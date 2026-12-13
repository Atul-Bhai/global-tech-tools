const PALETTES = [
  { bg: "linear-gradient(135deg, #0b1936 0%, #2563eb 100%)", tag: "AI & Productivity" },
  { bg: "linear-gradient(135deg, #1e1b4b 0%, #7c3aed 100%)", tag: "Web & Creator Guide" },
  { bg: "linear-gradient(135deg, #064e3b 0%, #059669 100%)", tag: "SEO & Growth" },
  { bg: "linear-gradient(135deg, #451a03 0%, #d97706 100%)", tag: "Digital Workflows" },
];

function hashIndex(str = "", len = 4) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) % 99991;
  }
  return Math.abs(h) % len;
}

export default function BlogVisual({ articleId = "post", title = "Article", height = 140 }) {
  const palette = PALETTES[hashIndex(articleId, PALETTES.length)];
  const safeId = String(articleId || "post").replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <div
      className="blog-cover-visual"
      style={{ background: palette.bg, height: `${height}px` }}
      role="img"
      aria-label={`${title} — ${palette.tag}`}
    >
      <svg
        width="100%"
        height={height}
        viewBox="0 0 400 140"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${safeId}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="400" height="140" fill={`url(#grid-${safeId})`} />
        <circle cx="345" cy="30" r="46" fill="rgba(255,255,255,0.08)" />
        <circle cx="55" cy="115" r="34" fill="rgba(255,255,255,0.06)" />
      </svg>
      <span className="blog-cover-label">{palette.tag}</span>
    </div>
  );
}