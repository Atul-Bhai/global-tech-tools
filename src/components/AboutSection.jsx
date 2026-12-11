import { Globe, Layers, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutSection({
  id = "about",
  lang = "en",
  text = {},
  totalToolsCount = 106,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";

  const heading =
    text?.aboutTitle ||
    (isHi ? "Global Tech Tools के बारे में" : "About Global Tech Tools");

  const p1 =
    text?.aboutP1 ||
    (isHi
      ? "Global Tech Tools छात्रों, क्रिएटर्स, डेवलपर्स और रोज़मर्रा के उपयोगकर्ताओं के लिए एक तेज़ और साफ़ ऑनलाइन यूटिलिटी प्लेटफॉर्म है।"
      : "Global Tech Tools is a fast, clutter-free online utility workspace built for students, creators, developers, and everyday users.");

  const p2 =
    text?.aboutP2 ||
    (isHi
      ? "अंग्रेज़ी और हिंदी सपोर्ट के साथ आप टेक्स्ट, इमेज, PDF, कैलकुलेटर, QR, SEO, मीडिया और AI टूल्स आसानी से उपयोग कर सकते हैं।"
      : "With bilingual English and Hindi support, visitors can find and use text, image, PDF, calculator, QR, SEO, media, and AI utilities without unnecessary friction.");

  return (
    <section id={id} className="section" aria-labelledby="about-heading">
      <div className="container">
        <div className="info-card">
          <span className="tool-tag" style={{ marginBottom: "10px", display: "inline-block" }}>
            {isHi ? "हमारे बारे में • विज़न और उद्देश्य" : "About • Purpose & Vision"}
          </span>

          <h2 id="about-heading">{heading}</h2>
          <p>{p1}</p>
          <p>{p2}</p>

          <p style={{ color: "var(--muted)", fontSize: "0.95rem" }}>
            {isHi
              ? "हमारा उद्देश्य एक ऐसा वैश्विक, सुलभ और सरल टूल हब बनाना है जहाँ रोज़मर्रा के डिजिटल काम बिना भारी सॉफ़्टवेयर इंस्टॉल किए पूरे हो सकें।"
              : "Our vision is to build a reliable, accessible global utility hub where everyday digital tasks can be handled quickly without heavy desktop software."}
          </p>

          <div className="stats-grid" style={{ marginTop: "18px" }}>
            <div className="stat-box">
              <strong>{totalToolsCount}+</strong>
              <span>{isHi ? "उपलब्ध टूल्स" : "Catalog Utilities"}</span>
            </div>
            <div className="stat-box">
              <strong>EN / HI</strong>
              <span>{isHi ? "अंग्रेज़ी व हिंदी" : "Bilingual Experience"}</span>
            </div>
            <div className="stat-box">
              <strong>9</strong>
              <span>{isHi ? "मुख्य कैटेगरी" : "Core Categories"}</span>
            </div>
          </div>

          <div
            style={{
              marginTop: "16px",
              display: "grid",
              gap: "8px",
              fontSize: "0.9rem",
              color: "var(--muted)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Globe size={16} className="inline-icon" />
              <span>
                {isHi
                  ? "वैश्विक उपयोगकर्ताओं के लिए अंग्रेज़ी और हिंदी इंटरफ़ेस।"
                  : "Bilingual English and Hindi labels designed for a global audience."}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Layers size={16} className="inline-icon" />
              <span>
                {isHi
                  ? "एक ही जगह पर 9 कैटेगरी में व्यवस्थित टूल्स, गाइड्स और संदर्भ पेज।"
                  : "Organized across 9 core categories alongside guides and reference pages."}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <ShieldCheck size={16} className="inline-icon" />
              <span>
                {isHi
                  ? "साफ़ नेविगेशन, तेज़ लोडिंग और पारदर्शी नीतियों पर केंद्रित।"
                  : "Focused on clean navigation, fast load times, and clear policy disclosures."}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Sparkles size={16} className="inline-icon" />
              <span>
                {isHi
                  ? "नए टूल्स और बेहतर यूज़र अनुभव के साथ निरंतर विस्तार।"
                  : "Continuously expanding with practical utilities and workflow improvements."}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}