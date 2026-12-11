export const AFFILIATE_PARTNERS = [
  {
    id: "cloud-hosting-partner",
    isActive: true,
    showWhenEmpty: true,
    category: "developer",
    toolIds: ["json-formatter", "regex-tester"],
    disclosureNote: {
      en: "Partner link — we may earn a commission at no extra cost to you.",
      hi: "पार्टनर लिंक — इससे आपको कोई अतिरिक्त शुल्क नहीं देना होगा और हमें कमीशन मिल सकता है।",
    },
    title: {
      en: "Fast Web Hosting & Deployment",
      hi: "तेज़ वेब होस्टिंग और डिप्लॉयमेंट",
    },
    desc: {
      en: "Deploy static sites, React apps, and APIs with free SSL and global CDN.",
      hi: "मुफ़्त SSL और तेज़ CDN के साथ वेबसाइट और React ऐप्स होस्ट करें।",
    },
    cta: {
      en: "Explore Hosting",
      hi: "होस्टिंग देखें",
    },
    url: "",
  },
  {
    id: "design-assets-partner",
    isActive: true,
    showWhenEmpty: false,
    category: "image",
    toolIds: ["image-resizer", "image-compressor", "svg-to-png"],
    disclosureNote: {
      en: "Partner link — we may earn a commission at no extra cost to you.",
      hi: "पार्टनर लिंक — इससे आपको कोई अतिरिक्त शुल्क नहीं देना होगा और हमें कमीशन मिल सकता है।",
    },
    title: {
      en: "Templates, Fonts & Design Kits",
      hi: "टेम्पलेट्स, फ़ॉन्ट्स और डिज़ाइन किट्स",
    },
    desc: {
      en: "Ready-made UI kits, icons, and social media templates for faster workflows.",
      hi: "तेज़ काम के लिए तैयार UI किट्स, आइकन और सोशल मीडिया टेम्पलेट्स।",
    },
    cta: {
      en: "Browse Assets",
      hi: "एसेट्स देखें",
    },
    url: "",
  },
  {
    id: "ai-writing-suite-partner",
    isActive: true,
    showWhenEmpty: false,
    category: "ai",
    toolIds: ["ai-prompt-helper", "ai-email-prompt-builder", "ai-flashcard-maker"],
    disclosureNote: {
      en: "Partner link — we may earn a commission at no extra cost to you.",
      hi: "पार्टनर लिंक — इससे आपको कोई अतिरिक्त शुल्क नहीं देना होगा और हमें कमीशन मिल सकता है।",
    },
    title: {
      en: "AI Writing & Productivity Tools",
      hi: "AI लेखन और प्रोडक्टिविटी टूल्स",
    },
    desc: {
      en: "Helpful workspaces for drafting, note-taking, and study workflows.",
      hi: "ड्राफ्टिंग, नोट्स और पढ़ाई के काम को आसान बनाने वाले टूल्स।",
    },
    cta: {
      en: "View Tools",
      hi: "टूल्स देखें",
    },
    url: "",
  },
];

export function hasValidAffiliateUrl(url) {
  return Boolean(url && /^https?:\/\//i.test(String(url).trim()));
}

export function getLocalizedAffiliateField(field, lang = "en", fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  const activeLang = lang === "hi" ? "hi" : "en";
  return field[activeLang] || field.en || field.hi || fallback;
}

export function getActiveAffiliatesForContext({ toolId, category } = {}) {
  return AFFILIATE_PARTNERS.filter((item) => {
    if (!item || !item.isActive) return false;

    const validUrl = hasValidAffiliateUrl(item.url);
    if (!validUrl && !item.showWhenEmpty) {
      return false;
    }

    if (toolId && Array.isArray(item.toolIds) && item.toolIds.includes(toolId)) {
      return true;
    }
    if (category && item.category === category) {
      return true;
    }
    return !toolId && !category;
  });
}

export function buildAffiliateTrackingPayload(partner, context = {}) {
  if (!partner) return null;
  return {
    partnerId: partner.id,
    category: partner.category || null,
    toolId: context.toolId || null,
    lang: context.lang === "hi" ? "hi" : "en",
    hasDestinationUrl: hasValidAffiliateUrl(partner.url),
    timestamp: new Date().toISOString(),
  };
}