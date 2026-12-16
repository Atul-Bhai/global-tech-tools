import React from "react";
import { ExternalLink, Info } from "lucide-react";
import { trackAffiliateClick } from "../services/publicApi";

export function AdSlot({ adsConfig, placementArea, className = "" }) {
  const activeSlot = Array.isArray(adsConfig?.placements)
    ? adsConfig.placements.find(
        (slot) =>
          slot.placementArea === placementArea &&
          (slot.status === "active" || slot.isActive === true)
      )
    : null;

  if (!adsConfig?.adsEnabled || !activeSlot) {
    return null;
  }

  return (
    <aside
      aria-label={`Advertisement ${placementArea}`}
      data-ad-slot={activeSlot.slotKey || placementArea}
      data-ad-unit={activeSlot.adUnitId || ""}
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0c1528]/80 p-3 text-xs ${className}`}
    >
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
        <span>Sponsored</span>
        <span>{activeSlot.format || "auto"}</span>
      </div>
      <div className="min-h-[72px] flex items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700/70 px-3 py-4 text-center text-slate-500 dark:text-slate-400">
        {activeSlot.adUnitId
          ? `Ad Unit: ${activeSlot.adUnitId}`
          : "Ad unit placeholder ready for publisher script"}
      </div>
    </aside>
  );
}

export function AffiliateDisclosureBanner({
  disclosureText = "Some links on this page may be affiliate links. We may earn a commission at no extra cost to you.",
}) {
  return (
    <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 px-3.5 py-2.5 text-xs text-slate-300 flex items-start gap-2">
      <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
      <span>{disclosureText}</span>
    </div>
  );
}

export function AffiliateOfferCard({ offer, lang = "en" }) {
  if (!offer) return null;

  const destinationUrl = offer.affiliateUrl || offer.productUrl || "#";

  const handleClick = () => {
    trackAffiliateClick({
      productId: offer._id || offer.id || offer.slug || offer.name,
      campaign: offer.campaign || offer.merchantName || "public-card",
      utm: { lang },
    });
  };

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] p-4 flex flex-col justify-between gap-3 shadow-sm">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-cyan-400">
            {offer.merchantName || "Partner Offer"}
          </span>
          {offer.discountLabel && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
              {offer.discountLabel}
            </span>
          )}
        </div>
        <h3 className="text-sm font-bold leading-snug">{offer.name}</h3>
        {offer.description && (
          <p className="text-xs text-slate-400 line-clamp-2">{offer.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/40">
        {offer.couponCode ? (
          <span className="text-[11px] font-mono px-2 py-1 rounded-lg bg-purple-500/15 text-purple-300">
            Code: {offer.couponCode}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">Partner Link</span>
        )}

        <a
          href={destinationUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition"
        >
          <span>Visit</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
}