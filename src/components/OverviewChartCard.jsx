export default function OverviewChartCard({ totalTools = 122, categoriesCount = 9, lang = "en" }) {
  const isHi = lang === "hi";
  const bars = [
    { label: "PDF", val: 82, color: "#2563eb" },
    { label: "Image", val: 94, color: "#0ea5e9" },
    { label: "Text", val: 76, color: "#6366f1" },
    { label: "Dev", val: 68, color: "#10b981" },
    { label: "SEO", val: 58, color: "#f59e0b" },
    { label: "AI", val: 88, color: "#8b5cf6" },
  ];

  return (
    <section className="container" style={{ marginTop: "18px", marginBottom: "28px" }}>
      <div className="chart-panel">
        <div className="chart-panel-head">
          <div>
            <h3>{isHi ? "प्लेटफ़ॉर्म टूल डिस्ट्रीब्यूशन" : "Platform Tool Distribution"}</h3>
            <p>{totalTools} {isHi ? "टूल्स" : "tools"} • {categoriesCount} {isHi ? "कैटेगरी" : "categories"}</p>
          </div>
          <svg viewBox="0 0 140 36" width="140" height="36" aria-hidden="true">
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points="2,30 28,22 54,26 82,12 110,16 138,5"
            />
          </svg>
        </div>

        <svg viewBox="0 0 600 130" width="100%" height="130" role="img" aria-label="Category usage chart">
          {bars.map((b, i) => {
            const x = 24 + i * 94;
            const h = b.val;
            const y = 102 - h;
            return (
              <g key={b.label}>
                <rect x={x} y={y} width="54" height={h} rx="8" fill={b.color} />
                <text x={x + 27} y="122" textAnchor="middle" fontSize="12" fill="#475569">
                  {b.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}