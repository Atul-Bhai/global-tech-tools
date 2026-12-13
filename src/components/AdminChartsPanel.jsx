import { BarChart3 } from "lucide-react";
import StatusState from "./StatusState";

export default function AdminChartsPanel({
  lang = "en",
  loading = false,
  error = "",
  dailyUsage = [],
  dailyClicks = [],
  topTools = [],
  onRetry,
}) {
  const isHi = lang === "hi";

  if (loading) {
    return (
      <StatusState
        variant="loading"
        title={isHi ? "एनालिटिक्स डेटा लोड हो रहा है..." : "Loading analytics data..."}
        description={
          isHi
            ? "डेटाबेस से वास्तविक आंकड़े प्राप्त किए जा रहे हैं।"
            : "Fetching real database metrics and time-series records."
        }
      />
    );
  }

  if (error) {
    return (
      <StatusState
        variant="error"
        title={isHi ? "एनालिटिक्स लोड नहीं हो सका" : "Could Not Load Analytics"}
        description={error}
        actionLabel={isHi ? "पुनः प्रयास करें" : "Retry"}
        onAction={onRetry}
      />
    );
  }

  const safeUsage = Array.isArray(dailyUsage) ? dailyUsage : [];
  const safeClicks = Array.isArray(dailyClicks) ? dailyClicks : [];
  const safeTopTools = Array.isArray(topTools) ? topTools : [];

  const maxUsage = Math.max(1, ...safeUsage.map((d) => Number(d?.count) || 0));
  const maxClicks = Math.max(1, ...safeClicks.map((d) => Number(d?.count) || 0));
  const maxToolRuns = Math.max(1, ...safeTopTools.map((t) => Number(t?.usageCount) || 0));

  return (
    <div className="info-card" style={{ marginTop: "18px" }}>
      <div className="tool-top">
        <span className="tool-tag">
          <BarChart3 size={14} className="inline-icon" />{" "}
          <span>{isHi ? "विज़ुअल एनालिटिक्स" : "Visual Analytics"}</span>
        </span>
        <span className="section-meta">
          {isHi ? "लाइव डेटाबेस डेटा (अंतिम 14 दिन)" : "Live Database Series (Last 14 Days)"}
        </span>
      </div>

      <div className="two-col" style={{ marginTop: "14px" }}>
        <section className="info-card" aria-label={isHi ? "दैनिक टूल उपयोग" : "Daily Tool Runs"}>
          <h3>{isHi ? "दैनिक टूल उपयोग" : "Daily Tool Runs"}</h3>
          {safeUsage.length === 0 ? (
            <p className="blog-meta">
              {isHi
                ? "इस अवधि के लिए कोई टूल उपयोग लॉग उपलब्ध नहीं है।"
                : "No tool usage logs recorded in this period yet."}
            </p>
          ) : (
            <div className="detail-list">
              {safeUsage.map((row) => {
                const count = Number(row?.count) || 0;
                const pct = Math.min(100, Math.round((count / maxUsage) * 100));
                return (
                  <div key={row.date} style={{ marginBottom: "10px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.85rem",
                        marginBottom: "4px",
                      }}
                    >
                      <span>{row.date}</span>
                      <strong>{count}</strong>
                    </div>
                    <div
                      style={{
                        height: "8px",
                        borderRadius: "999px",
                        background: "var(--border)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "var(--primary)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section
          className="info-card"
          aria-label={isHi ? "दैनिक एफिलिएट क्लिक" : "Daily Affiliate Clicks"}
        >
          <h3>{isHi ? "दैनिक एफिलिएट क्लिक" : "Daily Affiliate Clicks"}</h3>
          {safeClicks.length === 0 ? (
            <p className="blog-meta">
              {isHi
                ? "इस अवधि के लिए कोई एफिलिएट क्लिक रिकॉर्ड उपलब्ध नहीं है।"
                : "No affiliate click records available for this period yet."}
            </p>
          ) : (
            <div className="detail-list">
              {safeClicks.map((row) => {
                const count = Number(row?.count) || 0;
                const pct = Math.min(100, Math.round((count / maxClicks) * 100));
                return (
                  <div key={row.date} style={{ marginBottom: "10px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.85rem",
                        marginBottom: "4px",
                      }}
                    >
                      <span>{row.date}</span>
                      <strong>{count}</strong>
                    </div>
                    <div
                      style={{
                        height: "8px",
                        borderRadius: "999px",
                        background: "var(--border)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "var(--accent, var(--primary))",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section style={{ marginTop: "18px" }} aria-label={isHi ? "सबसे अधिक प्रयुक्त टूल्स" : "Top Used Tools"}>
        <h3>{isHi ? "सबसे अधिक प्रयुक्त टूल्स" : "Top Used Tools"}</h3>
        {safeTopTools.length === 0 ? (
          <p className="blog-meta">
            {isHi
              ? "अभी तक किसी टूल के उपयोग की गिनती दर्ज नहीं हुई है।"
              : "No tool run counts recorded yet."}
          </p>
        ) : (
          <div className="detail-list">
            {safeTopTools.map((item) => {
              const label =
                typeof item?.name === "object"
                  ? item.name?.[lang] || item.name?.en || item.slug
                  : item?.name || item?.slug;
              const runs = Number(item?.usageCount) || 0;
              const pct = Math.min(100, Math.round((runs / maxToolRuns) * 100));
              return (
                <div key={item.slug} style={{ marginBottom: "10px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.88rem",
                      marginBottom: "4px",
                    }}
                  >
                    <span>{label}</span>
                    <strong>{runs}</strong>
                  </div>
                  <div
                    style={{
                      height: "8px",
                      borderRadius: "999px",
                      background: "var(--border)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "var(--primary)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}