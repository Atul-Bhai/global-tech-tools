import { useState } from "react";

const LOGO_CANDIDATES = ["/logo.jpeg", "/logo.jpg", "/logo.png"];

function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12" cy="12" rx="4.5" ry="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18.5" cy="5.5" r="2.5" fill="#facc15" />
    </svg>
  );
}

function InstagramIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
    </svg>
  );
}

function FacebookIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/globaltechtools?knvt=NzEzdGZsYmVjN3Jk",
    Icon: InstagramIcon,
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@globaltechtools77?si=Ej7Nk2kQc3_CcKG4",
    Icon: YoutubeIcon,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1FSSCWXJ2X/",
    Icon: FacebookIcon,
  },
];

export default function Footer({
  brand = "Global Tech Tools",
  rightsText = "All rights reserved.",
  legal = {},
  lang = "en",
  theme = "light",
  onOpenLegal,
  onNavigate,
}) {
  const [logoIdx, setLogoIdx] = useState(0);
  const isHi = lang === "hi";
  const currentLogo = LOGO_CANDIDATES[logoIdx] || null;

  const handleLegalClick = (e, pageId) => {
    e.preventDefault();
    if (typeof onOpenLegal === "function") {
      onOpenLegal(pageId);
    } else if (typeof onNavigate === "function") {
      onNavigate(pageId);
    }
  };

  return (
    <footer className="footer" data-theme={theme}>
      <div className="container footer-card">
        <div className="footer-brand-col">
          <div className="footer-brand-row">
            <span className="footer-logo-box">
              {currentLogo ? (
                <img
                  src={currentLogo}
                  alt={brand}
                  className="footer-logo-img"
                  onError={() => setLogoIdx((prev) => prev + 1)}
                />
              ) : (
                <BrandMark />
              )}
            </span>
            <div>
              <div className="footer-title">{brand}</div>
              <div className="footer-subtitle">{rightsText}</div>
            </div>
          </div>

          <div className="social-links">
            {SOCIAL_LINKS.map((item) => {
              const IconComp = item.Icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="social-pill"
                >
                  <IconComp size={15} />
                  <span>{item.name}</span>
                </a>
              );
            })}
          </div>
        </div>

        <div className="footer-links-col">
          <div className="footer-links">
            <a href="/faq" onClick={(e) => handleLegalClick(e, "faq")}>
              {legal?.faq || (isHi ? "सामान्य प्रश्न (FAQ)" : "FAQ")}
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => handleLegalClick(e, "privacy-policy")}
            >
              {legal?.privacy || (isHi ? "प्राइवेसी पॉलिसी" : "Privacy Policy")}
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleLegalClick(e, "terms-and-conditions")}
            >
              {legal?.terms || (isHi ? "नियम व शर्तें" : "Terms & Conditions")}
            </a>
            <a
              href="/cookie-policy"
              onClick={(e) => handleLegalClick(e, "cookie-policy")}
            >
              {legal?.cookies || (isHi ? "कुकी पॉलिसी" : "Cookie Policy")}
            </a>
            <a
              href="/disclaimer"
              onClick={(e) => handleLegalClick(e, "disclaimer")}
            >
              {legal?.disclaimer || (isHi ? "डिस्क्लेमर" : "Disclaimer")}
            </a>
            <a
              href="/affiliate-disclosure"
              onClick={(e) => handleLegalClick(e, "affiliate-disclosure")}
            >
              {legal?.affiliate || (isHi ? "एफिलिएट डिस्क्लोज़र" : "Affiliate Disclosure")}
            </a>
            <a
              href="/help-support"
              onClick={(e) => handleLegalClick(e, "help-support")}
            >
              {legal?.help || (isHi ? "मदद व सपोर्ट" : "Help & Support")}
            </a>
            <a href="/sitemap.xml" target="_blank" rel="noreferrer">
              {legal?.sitemap || (isHi ? "साइटमैप" : "Sitemap")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}