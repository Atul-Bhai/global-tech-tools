import { Sparkles, Zap, ShieldCheck, Globe } from "lucide-react";

export default function HeroVisual({ lang = "en" }) {
  const isHi = lang === "hi";

  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-visual-card">
        <div className="hero-visual-badge">
          <Sparkles size={15} />
          <span>{isHi ? "ऑल-इन-वन यूटिलिटीज़" : "All-in-One Utilities"}</span>
        </div>

        <div className="hero-visual-grid">
          <div className="hero-mini-tile">
            <Zap size={16} />
            <span>{isHi ? "तेज़ प्रोसेसिंग" : "Instant Run"}</span>
          </div>
          <div className="hero-mini-tile">
            <ShieldCheck size={16} />
            <span>{isHi ? "ब्राउज़र सुरक्षित" : "Privacy First"}</span>
          </div>
          <div className="hero-mini-tile">
            <Globe size={16} />
            <span>{isHi ? "EN + HI सपोर्ट" : "EN + HI Ready"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}