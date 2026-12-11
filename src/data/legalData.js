export const LEGAL_PAGES = [
  {
    id: "privacy-policy",
    slug: "privacy-policy",
    lastUpdated: "December 2026",
    title: { en: "Privacy Policy", hi: "प्राइवेसी पॉलिसी" },
    summary: {
      en: "How Global Tech Tools handles browser processing, contact inputs, and future advertising/analytics.",
      hi: "Global Tech Tools ब्राउज़र प्रोसेसिंग, कॉन्टैक्ट इनपुट और भविष्य के विज्ञापन/एनालिटिक्स को कैसे संभालता है।",
    },
    sections: [
      {
        heading: { en: "Browser-Side Tool Usage", hi: "ब्राउज़र में टूल्स का उपयोग" },
        body: {
          en: "Many utilities on Global Tech Tools run directly inside your browser session without requiring user registration or login. Avoid entering sensitive passwords, private keys, or confidential personal records into general browser tools.",
          hi: "Global Tech Tools के कई टूल्स बिना लॉगिन या रजिस्ट्रेशन के आपके ब्राउज़र में ही काम करते हैं। सामान्य वेब टूल्स में संवेदनशील पासवर्ड या निजी गोपनीय डेटा न डालें।",
        },
      },
      {
        heading: { en: "Contact Form & Future Backend", hi: "कॉन्टैक्ट फ़ॉर्म और भविष्य का बैकएंड" },
        body: {
          en: "In the current frontend version, contact submissions are handled in the active browser session and are not yet stored in a permanent database. When backend services and analytics/advertising tools are added later, this policy will be updated accordingly.",
          hi: "मौजूदा फ्रंटएंड वर्शन में कॉन्टैक्ट संदेश केवल वर्तमान ब्राउज़र सेशन में दिखते हैं और अभी किसी स्थायी डेटाबेस में सेव नहीं होते। भविष्य में बैकएंड, एनालिटिक्स या विज्ञापन जुड़ने पर यह नीति अपडेट की जाएगी।",
        },
      },
    ],
  },
  {
    id: "terms-and-conditions",
    slug: "terms-and-conditions",
    lastUpdated: "December 2026",
    title: { en: "Terms & Conditions", hi: "नियम और शर्तें" },
    summary: {
      en: "Basic usage terms for accessing free online utilities and guides on Global Tech Tools.",
      hi: "Global Tech Tools पर मुफ़्त ऑनलाइन टूल्स और गाइड्स का उपयोग करने के सामान्य नियम।",
    },
    sections: [
      {
        heading: { en: "Acceptable Use", hi: "उचित उपयोग" },
        body: {
          en: "You may use the tools and articles on Global Tech Tools for lawful personal, educational, or work purposes. Do not attempt to disrupt the site, scrape excessively, or upload unlawful or harmful files.",
          hi: "आप Global Tech Tools के टूल्स और लेखों का उपयोग वैध व्यक्तिगत, शैक्षणिक या कार्य उद्देश्यों के लिए कर सकते हैं। वेबसाइट को नुकसान पहुँचाने या अनुचित फ़ाइलों के उपयोग से बचें।",
        },
      },
      {
        heading: { en: "No Warranties", hi: "किसी गारंटी का अभाव" },
        body: {
          en: "Tools are provided 'as is' and 'as available' for free. Always verify important outputs—such as financial estimates, formatted code, resized images, or merged documents—before relying on them.",
          hi: "टूल्स मुफ़्त और 'जैसा है' (as-is) आधार पर उपलब्ध हैं। लोन/EMI अनुमान, फ़ॉर्मेटेड डेटा, इमेज या PDF जैसे महत्वपूर्ण परिणामों को उपयोग से पहले स्वयं जांच लें।",
        },
      },
    ],
  },
  {
    id: "disclaimer",
    slug: "disclaimer",
    lastUpdated: "December 2026",
    title: { en: "Disclaimer", hi: "अस्वीकरण (Disclaimer)" },
    summary: {
      en: "Important accuracy and informational boundaries for calculators, guides, and helper tools.",
      hi: "कैलकुलेटर, गाइड और हेल्पर टूल्स की सटीकता और उपयोग सीमाओं से जुड़ी जानकारी।",
    },
    sections: [
      {
        heading: { en: "Informational & Helper Purpose", hi: "केवल जानकारी व सहायता के लिए" },
        body: {
          en: "Calculators (such as Loan & EMI), SEO helpers, bitrate estimators, and prompt builders provide general estimates and structure only. They do not constitute financial, legal, tax, or professional advice.",
          hi: "कैलकुलेटर (जैसे लोन व EMI), SEO हेल्पर, बिटरेट अनुमानक और प्रॉम्प्ट बिल्डर केवल सामान्य गणना व सहायता के लिए हैं; यह वित्तीय, कानूनी या पेशेवर सलाह नहीं है।",
        },
      },
      {
        heading: { en: "External Links & Future Blog", hi: "बाहरी लिंक और ब्लॉग" },
        body: {
          en: "Articles and external links are shared for general learning. Third-party services or future external platforms have their own policies and availability.",
          hi: "लेख और बाहरी लिंक सामान्य जानकारी के लिए दिए जाते हैं; अन्य सेवाओं की नीतियां और उपलब्धता उन्हीं के अनुसार होती हैं।",
        },
      },
    ],
  },
  {
    id: "cookie-policy",
    slug: "cookie-policy",
    lastUpdated: "December 2026",
    title: { en: "Cookie Policy", hi: "कुकी पॉलिसी" },
    summary: {
      en: "How browser storage and cookies work for language preferences and site functionality.",
      hi: "भाषा व वेबसाइट कार्यक्षमता के लिए ब्राउज़र स्टोरेज और कुकीज़ कैसे काम करती हैं।",
    },
    sections: [
      {
        heading: { en: "Essential Preferences", hi: "ज़रूरी प्राथमिकताएं" },
        body: {
          en: "Browsers use local storage, session state, or cookies to keep interface state responsive (such as English/Hindi selection). You can clear browser storage or cookies anytime in your browser settings.",
          hi: "ब्राउज़र सेटिंग्स और सेशन स्टेट से इंटरफ़ेस सुचारू चलता है। आप अपने ब्राउज़र की सेटिंग्स से कुकीज़ या साइट डेटा कभी भी साफ़ कर सकते हैं।",
        },
      },
    ],
  },
  {
    id: "affiliate-disclosure",
    slug: "affiliate-disclosure",
    lastUpdated: "December 2026",
    title: { en: "Affiliate Disclosure", hi: "एफिलिएट डिस्क्लोज़र" },
    summary: {
      en: "Transparency note regarding future affiliate links or sponsored recommendations.",
      hi: "भविष्य में संभावित एफिलिएट लिंक या अनुशंसाओं से जुड़ी पारदर्शी जानकारी।",
    },
    sections: [
      {
        heading: { en: "Future Monetization Transparency", hi: "भविष्य की पारदर्शिता" },
        body: {
          en: "Global Tech Tools aims to keep core utilities free. If affiliate links or partner recommendations are added in the future, they will be disclosed clearly without inflating prices for visitors.",
          hi: "Global Tech Tools का उद्देश्य टूल्स को मुफ़्त रखना है। यदि भविष्य में कोई एफिलिएट लिंक जोड़ा जाता है, तो उसकी स्पष्ट जानकारी दी जाएगी।",
        },
      },
    ],
  },
  {
    id: "faq",
    slug: "faq",
    lastUpdated: "December 2026",
    title: { en: "Frequently Asked Questions (FAQ)", hi: "अक्सर पूछे जाने वाले प्रश्न (FAQ)" },
    summary: {
      en: "Quick answers about free usage, languages, tools, and upcoming features.",
      hi: "मुफ़्त उपयोग, भाषाओं, टूल्स और आने वाले फीचर्स से जुड़े सामान्य सवालों के जवाब।",
    },
    sections: [
      {
        heading: { en: "Are the tools free to use?", hi: "क्या ये टूल्स इस्तेमाल करने के लिए मुफ़्त हैं?" },
        body: {
          en: "Yes, the tools currently available on Global Tech Tools are free to use in your browser without paying a fee or creating an account.",
          hi: "हाँ, Global Tech Tools पर उपलब्ध टूल्स बिना किसी शुल्क या अकाउंट के मुफ़्त इस्तेमाल किए जा सकते हैं।",
        },
      },
      {
        heading: {
          en: "Why are some account/database features marked coming soon?",
          hi: "कुछ अकाउंट/डेटाबेस फीचर्स 'जल्द आ रहा है' क्यों दिखाते हैं?",
        },
        body: {
          en: "We do not fake backend features. User accounts, cloud saving, and database-backed features are planned for a later stage once backend services are set up.",
          hi: "हम अधूरे या नकली बैकएंड फीचर्स नहीं दिखाते। अकाउंट और क्लाउड सेव जैसे फीचर बैकएंड तैयार होने के बाद जोड़े जाएंगे।",
        },
      },
    ],
  },
  {
    id: "help-support",
    slug: "help-support",
    lastUpdated: "December 2026",
    title: { en: "Help & Support", hi: "मदद और सपोर्ट" },
    summary: {
      en: "Troubleshooting tips and how to reach out if a tool behaves unexpectedly.",
      hi: "समस्या हल करने के सुझाव और किसी टूल में गड़बड़ी होने पर संपर्क करने का तरीका।",
    },
    sections: [
      {
        heading: { en: "Quick Troubleshooting", hi: "तुरंत जांचने योग्य बातें" },
        body: {
          en: "If a tool does not respond as expected, refresh the page, check that your file format is supported (for example, valid unencrypted PDFs for PDF Merger), and ensure your browser is up to date.",
          hi: "यदि कोई टूल सही काम न करे तो पेज रिफ्रेश करें, फ़ाइल फ़ॉर्मेट जांचें (जैसे PDF Merger में बिना पासवर्ड वाली वैध PDF), और ब्राउज़र अपडेट रखें।",
        },
      },
      {
        heading: { en: "Send Feedback", hi: "सुझाव या रिपोर्ट भेजें" },
        body: {
          en: "Use the Contact section on the homepage to share tool suggestions or report issues.",
          hi: "नए टूल का सुझाव देने या समस्या बताने के लिए होमपेज के Contact सेक्शन का उपयोग करें।",
        },
      },
    ],
  },
  {
    id: "sitemap",
    slug: "sitemap",
    lastUpdated: "December 2026",
    title: { en: "HTML Sitemap", hi: "HTML साइटमैप" },
    summary: {
      en: "Quick directory of main sections, working tools, blog articles, and policy pages.",
      hi: "मुख्य सेक्शन, वर्किंग टूल्स, ब्लॉग लेख और पॉलिसी पेजों की डायरेक्टरी।",
    },
    sections: [
      {
        heading: { en: "Site Structure", hi: "वेबसाइट का ढांचा" },
        body: {
          en: "Navigate from the top bar or footer to explore Categories, Popular Tools, Trending Tools, Recently Added Tools, Blog Articles, About, Contact, and Legal & Information pages.",
          hi: "ऊपर नेविगेशन बार या नीचे फ़ुटर से कैटेगरी, लोकप्रिय टूल्स, ट्रेंडिंग टूल्स, हाल के टूल्स, ब्लॉग लेख, About, Contact और पॉलिसी पेजों पर जाया जा सकता है।",
        },
      },
    ],
  },
  {
    id: "not-found",
    slug: "404",
    lastUpdated: "December 2026",
    title: { en: "Page Not Found (404)", hi: "पेज नहीं मिला (404)" },
    summary: {
      en: "The requested page or view could not be found.",
      hi: "आपने जो पेज या व्यू खोला है वह उपलब्ध नहीं है।",
    },
    sections: [
      {
        heading: { en: "Return to Safe Pages", hi: "मुख्य पेज पर लौटें" },
        body: {
          en: "Use Back to Home to return to Global Tech Tools and browse categories, tools, or articles.",
          hi: "Global Tech Tools के मुख्य पेज पर लौटने और टूल्स या लेख देखने के लिए Back to Home दबाएं।",
        },
      },
    ],
  },
];

const LEGAL_PAGE_BY_ID = new Map(LEGAL_PAGES.map((page) => [page.id, page]));

export const LEGAL_PAGE_SLUGS = LEGAL_PAGES.filter((page) => page.id !== "not-found").map(
  (page) => page.id
);

export function getLegalPageById(id) {
  if (!id) return null;
  return LEGAL_PAGE_BY_ID.get(String(id).toLowerCase()) || null;
}