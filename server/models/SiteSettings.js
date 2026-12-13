import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: "default", unique: true },
    siteName: { type: String, trim: true, default: "Global Tech Tools" },
    siteDescription: {
      type: localizedTextSchema,
      default: () => ({
        en: "Smart, Fast & Free Online Tools for Everyday Work",
        hi: "रोज़मर्रा के काम के लिए तेज़ और आसान ऑनलाइन टूल्स",
      }),
    },
    logoUrl: { type: String, trim: true, default: "/logo.jpeg" },
    faviconUrl: { type: String, trim: true, default: "/favicon.svg" },
    defaultLanguage: { type: String, enum: ["en", "hi"], default: "en" },
    enabledLanguages: { type: [String], default: ["en", "hi"] },
    defaultTheme: { type: String, enum: ["light", "dark"], default: "light" },
    contactEmail: { type: String, trim: true, default: "support@globaltechtools.example" },
    socialLinks: {
      instagram: { type: String, trim: true, default: "" },
      facebook: { type: String, trim: true, default: "" },
      youtube: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
    },
    maintenanceMode: { type: Boolean, default: false },
    allowRegistration: { type: Boolean, default: true },
    cookieConsentEnabled: { type: Boolean, default: true },
    seoDefaults: {
      metaTitle: { type: localizedTextSchema, default: () => ({}) },
      metaDescription: { type: localizedTextSchema, default: () => ({}) },
      canonicalBaseUrl: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "/logo.jpeg" },
      robotsIndex: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);