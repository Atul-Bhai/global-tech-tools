import express from "express";
import Language from "../models/Language.js";
import Translation from "../models/Translation.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const EDITOR_ROLES = ["editor", "admin", "super_admin"];
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

async function logLanguageAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "Language",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Language AdminLog error:", err?.message || err);
  }
}

async function recalculateCompleteness(langCode) {
  const code = String(langCode || "").trim().toLowerCase();
  if (!code || code === "en") {
    await Language.updateOne({ code: "en" }, { $set: { completenessPercent: 100 } });
    return 100;
  }

  const [baseCount, targetCount] = await Promise.all([
    Translation.countDocuments({ langCode: "en" }),
    Translation.countDocuments({ langCode: code }),
  ]);

  const percent =
    baseCount > 0 ? Math.min(100, Math.round((targetCount / baseCount) * 100)) : 0;

  await Language.updateOne({ code }, { $set: { completenessPercent: percent } });
  return percent;
}

// GET /api/languages — Public list of enabled languages (LTR/RTL, nativeName, default)
router.get("/", async (req, res, next) => {
  try {
    const languages = await Language.find({ isEnabled: true })
      .sort({ isDefault: -1, name: 1 })
      .lean();

    return sendSuccess(res, {
      status: 200,
      message: "Enabled languages fetched.",
      data: languages,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/languages/bundle/:code — Public translation dictionary with automatic fallback
router.get("/bundle/:code", async (req, res, next) => {
  try {
    const code = String(req.params.code || "en").trim().toLowerCase();
    const namespace = req.query.namespace
      ? String(req.query.namespace).trim()
      : null;

    const langDoc = await Language.findOne({ code, isEnabled: true }).lean();
    const activeCode = langDoc ? langDoc.code : "en";
    const fallbackCode = langDoc?.fallbackCode || "en";

    const baseQuery = namespace ? { namespace } : {};
    const [fallbackItems, targetItems] = await Promise.all([
      Translation.find({ ...baseQuery, langCode: fallbackCode }).lean(),
      activeCode !== fallbackCode
        ? Translation.find({ ...baseQuery, langCode: activeCode }).lean()
        : Promise.resolve([]),
    ]);

    const dictionary = {};
    for (const item of fallbackItems) {
      dictionary[item.key] = item.value;
    }
    for (const item of targetItems) {
      dictionary[item.key] = item.value;
    }

    return sendSuccess(res, {
      status: 200,
      message: "Translation bundle fetched.",
      data: {
        code: activeCode,
        direction: langDoc?.direction || "ltr",
        locale: langDoc?.locale || "en-US",
        fallbackCode,
        translations: dictionary,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/languages/admin/all — Admin list of all configured languages
router.get("/admin/all", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const languages = await Language.find({})
      .sort({ isDefault: -1, isEnabled: -1, name: 1 })
      .lean();

    return sendSuccess(res, {
      status: 200,
      message: "All languages fetched.",
      data: languages,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/languages/admin — Add a new language (supports any LTR or RTL language)
router.post("/admin", protect, requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const code = String(req.body?.code || "").trim().toLowerCase();
    const locale = String(req.body?.locale || code).trim();
    const name = String(req.body?.name || "").trim();
    const nativeName = String(req.body?.nativeName || name).trim();
    const direction = req.body?.direction === "rtl" ? "rtl" : "ltr";

    if (!code || !name) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Language code and name are required.",
      });
    }

    const isDefault = Boolean(req.body?.isDefault);
    if (isDefault) {
      await Language.updateMany({}, { $set: { isDefault: false } });
    }

    const language = await Language.findOneAndUpdate(
      { code },
      {
        code,
        locale,
        name,
        nativeName,
        direction,
        fallbackCode: String(req.body?.fallbackCode || "en").trim().toLowerCase(),
        isDefault,
        isEnabled: req.body?.isEnabled !== undefined ? Boolean(req.body.isEnabled) : true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await recalculateCompleteness(code);
    await logLanguageAction(req, "LANGUAGE_SAVED", language._id, {
      code: language.code,
      direction: language.direction,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Language saved.",
      data: language,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/languages/admin/:code — Enable/disable, switch RTL/LTR, or set default language
router.patch(
  "/admin/:code",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const code = String(req.params.code || "").trim().toLowerCase();
      const lang = await Language.findOne({ code });
      if (!lang) {
        return sendError(res, {
          status: 404,
          code: "LANGUAGE_NOT_FOUND",
          message: "Language not found.",
        });
      }

      if (req.body?.name !== undefined) lang.name = String(req.body.name).trim();
      if (req.body?.nativeName !== undefined) {
        lang.nativeName = String(req.body.nativeName).trim();
      }
      if (req.body?.locale !== undefined) lang.locale = String(req.body.locale).trim();
      if (req.body?.direction && ["ltr", "rtl"].includes(req.body.direction)) {
        lang.direction = req.body.direction;
      }
      if (req.body?.isEnabled !== undefined) {
        if (lang.isDefault && req.body.isEnabled === false) {
          return sendError(res, {
            status: 400,
            code: "DEFAULT_LANGUAGE_REQUIRED",
            message: "Cannot disable the default language.",
          });
        }
        lang.isEnabled = Boolean(req.body.isEnabled);
      }
      if (req.body?.isDefault === true) {
        await Language.updateMany({}, { $set: { isDefault: false } });
        lang.isDefault = true;
        lang.isEnabled = true;
      }

      await lang.save();
      await logLanguageAction(req, "LANGUAGE_UPDATED", lang._id, {
        code: lang.code,
        isEnabled: lang.isEnabled,
        isDefault: lang.isDefault,
      });

      return sendSuccess(res, {
        status: 200,
        message: "Language updated.",
        data: lang,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/languages/admin/:code/translations — Paginated keys or JSON export
router.get(
  "/admin/:code/translations",
  protect,
  requireRole(EDITOR_ROLES),
  async (req, res, next) => {
    try {
      const langCode = String(req.params.code || "").trim().toLowerCase();
      const filter = { langCode };

      if (req.query.namespace) {
        filter.namespace = String(req.query.namespace).trim();
      }
      if (req.query.search) {
        const q = String(req.query.search).trim();
        filter.$or = [
          { key: { $regex: q, $options: "i" } },
          { value: { $regex: q, $options: "i" } },
        ];
      }

      if (String(req.query.format || "").toLowerCase() === "json") {
        const all = await Translation.find(filter).sort({ key: 1 }).lean();
        const map = {};
        for (const row of all) {
          map[row.key] = row.value;
        }
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="translations-${langCode}.json"`
        );
        return res.status(200).send(JSON.stringify(map, null, 2));
      }

      const { page, limit, skip } = parsePagination(req.query, {
        defaultLimit: 50,
        maxLimit: 200,
      });

      const [items, total] = await Promise.all([
        Translation.find(filter).sort({ key: 1 }).skip(skip).limit(limit).lean(),
        Translation.countDocuments(filter),
      ]);

      return sendSuccess(res, {
        status: 200,
        message: "Translations fetched.",
        data: items,
        meta: buildPaginationMeta({ total, page, limit }),
      });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/languages/admin/:code/translations — Upsert single key or bulk JSON import
router.put(
  "/admin/:code/translations",
  protect,
  requireRole(EDITOR_ROLES),
  async (req, res, next) => {
    try {
      const langCode = String(req.params.code || "").trim().toLowerCase();
      const namespace = String(req.body?.namespace || "common").trim();

      // Bulk JSON object mode: { entries: { "nav.home": "Home", ... } }
      if (req.body?.entries && typeof req.body.entries === "object") {
        const ops = Object.entries(req.body.entries)
          .filter(([k, v]) => String(k).trim() && typeof v === "string")
          .map(([k, v]) => ({
            updateOne: {
              filter: { langCode, key: String(k).trim() },
              update: {
                $set: {
                  langCode,
                  key: String(k).trim(),
                  namespace,
                  value: v,
                },
              },
              upsert: true,
            },
          }));

        if (ops.length === 0) {
          return sendError(res, {
            status: 400,
            code: "VALIDATION_ERROR",
            message: "No valid translation entries provided.",
          });
        }

        await Translation.bulkWrite(ops);
        const completenessPercent = await recalculateCompleteness(langCode);
        await logLanguageAction(req, "TRANSLATIONS_BULK_IMPORTED", langCode, {
          count: ops.length,
        });

        return sendSuccess(res, {
          status: 200,
          message: `${ops.length} translation(s) saved.`,
          data: { langCode, count: ops.length, completenessPercent },
        });
      }

      // Single key mode: { key, value, pluralForms }
      const key = String(req.body?.key || "").trim();
      const value = req.body?.value !== undefined ? String(req.body.value) : "";
      if (!key || !value) {
        return sendError(res, {
          status: 400,
          code: "VALIDATION_ERROR",
          message: "Translation key and value are required.",
        });
      }

      const saved = await Translation.findOneAndUpdate(
        { langCode, key },
        {
          langCode,
          key,
          namespace,
          value,
          pluralForms: req.body?.pluralForms || null,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const completenessPercent = await recalculateCompleteness(langCode);
      await logLanguageAction(req, "TRANSLATION_KEY_SAVED", langCode, { key });

      return sendSuccess(res, {
        status: 200,
        message: "Translation key saved.",
        data: { item: saved, completenessPercent },
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;