import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Copy,
  ExternalLink,
  Trash2,
  Download,
  Save,
  AlertTriangle,
} from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

export default function AdminMonetizationSection({ initialMode = "affiliates" }) {
  const [mode, setMode] = useState(initialMode);
  const [products, setProducts] = useState([]);
  const [clickSummary, setClickSummary] = useState({
    totalClicks: 0,
    verifiedConversions: 0,
    confirmedCommission: 0,
    note: "",
  });

  const [adsState, setAdsState] = useState({
    adsEnabled: false,
    adsensePublisherId: "",
    adsenseScriptUrl: "",
    adsTxtContent: "",
    consentRequired: true,
    excludedRoutes: "/admin, /login, /dashboard",
  });
  const [placements, setPlacements] = useState([]);
  const [reportingStatus, setReportingStatus] = useState(
    "Reporting integration not connected."
  );

  const [newOffer, setNewOffer] = useState({
    name: "",
    merchantName: "",
    affiliateUrl: "",
    categorySlug: "general",
    discountLabel: "",
    couponCode: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, clicksRes, adsRes] = await Promise.all([
        adminRequest("/api/affiliate/admin/all"),
        adminRequest("/api/affiliate/admin/clicks?limit=1"),
        adminRequest("/api/ads/admin"),
      ]);

      setProducts(prodRes.data || []);
      if (clicksRes.data?.summary) {
        setClickSummary(clicksRes.data.summary);
      }

      const s = adsRes.data?.settings || {};
      setAdsState({
        adsEnabled: Boolean(s.adsEnabled),
        adsensePublisherId: s.adsensePublisherId || "",
        adsenseScriptUrl: s.adsenseScriptUrl || "",
        adsTxtContent: s.adsTxtContent || "",
        consentRequired: Boolean(s.consentRequired),
        excludedRoutes: Array.isArray(s.excludedRoutes)
          ? s.excludedRoutes.join(", ")
          : "/admin, /login, /dashboard",
      });
      setPlacements(adsRes.data?.placements || []);
      if (adsRes.data?.reporting?.statusMessage) {
        setReportingStatus(adsRes.data.reporting.statusMessage);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/affiliate/admin/products", {
        method: "POST",
        body: newOffer,
      });
      setNewOffer({
        name: "",
        merchantName: "",
        affiliateUrl: "",
        categorySlug: "general",
        discountLabel: "",
        couponCode: "",
      });
      await loadAll();
    } catch (err) {
      alert(err.message || "Could not add affiliate offer.");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      alert("Affiliate link copied.");
    } catch {
      alert(url);
    }
  };

  const handleDeleteOffer = async (offer) => {
    if (!window.confirm(`Delete affiliate offer "${offer.name}"?`)) return;
    try {
      await adminRequest(`/api/affiliate/admin/products/${offer._id}`, {
        method: "DELETE",
      });
      await loadAll();
    } catch (err) {
      alert(err.message || "Delete failed.");
    }
  };

  const handleExportAffiliateCsv = async () => {
    try {
      const csv = await adminRequest("/api/affiliate/admin/all?export=csv");
      downloadCsv(csv, "gtt-affiliate-products.csv");
    } catch (err) {
      alert(err.message || "Export failed.");
    }
  };

  const handleSaveAdsSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/ads/admin/settings", {
        method: "PUT",
        body: {
          adsEnabled: adsState.adsEnabled,
          adsensePublisherId: adsState.adsensePublisherId,
          adsenseScriptUrl: adsState.adsenseScriptUrl,
          adsTxtContent: adsState.adsTxtContent,
          consentRequired: adsState.consentRequired,
          excludedRoutes: adsState.excludedRoutes
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean),
        },
      });
      alert("AdSense settings saved.");
      await loadAll();
    } catch (err) {
      alert(err.message || "Failed to save AdSense settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePlacement = async (slot) => {
    try {
      await adminRequest(`/api/ads/admin/placements/${slot._id}`, {
        method: "PATCH",
        body: { status: slot.status === "active" ? "inactive" : "active" },
      });
      await loadAll();
    } catch (err) {
      alert(err.message || "Could not toggle ad placement.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("affiliates")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            mode === "affiliates"
              ? "bg-blue-600 text-white"
              : "border border-slate-700/60 text-slate-400 hover:text-white"
          }`}
        >
          Affiliate Marketing
        </button>
        <button
          type="button"
          onClick={() => setMode("ads")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            mode === "ads"
              ? "bg-blue-600 text-white"
              : "border border-slate-700/60 text-slate-400 hover:text-white"
          }`}
        >
          Google AdSense & Placements
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400">
          Loading monetization configuration...
        </div>
      ) : mode === "affiliates" ? (
        <div className="space-y-6">
          {/* Verified Metrics Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4">
              <p className="text-xs text-slate-400">Recorded Outbound Clicks</p>
              <p className="text-2xl font-bold mt-2 tabular-nums text-cyan-400">
                {Number(clickSummary.totalClicks || 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4">
              <p className="text-xs text-slate-400">Verified Conversions</p>
              <p className="text-2xl font-bold mt-2 tabular-nums text-emerald-400">
                {Number(clickSummary.verifiedConversions || 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4">
              <p className="text-xs text-slate-400">Confirmed Commission</p>
              <p className="text-2xl font-bold mt-2 tabular-nums text-purple-400">
                {Number(clickSummary.confirmedCommission || 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Verified network records only
              </p>
            </div>
          </div>

          {/* Add Manual Affiliate Link Form */}
          <form
            onSubmit={handleCreateOffer}
            className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Add Affiliate Product / Offer</h3>
              <button
                type="button"
                onClick={handleExportAffiliateCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border border-slate-700 hover:bg-blue-500/10"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                placeholder="Product / Offer Name *"
                value={newOffer.name}
                onChange={(e) => setNewOffer({ ...newOffer, name: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
              />
              <input
                required
                placeholder="Merchant Name *"
                value={newOffer.merchantName}
                onChange={(e) =>
                  setNewOffer({ ...newOffer, merchantName: e.target.value })
                }
                className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
              />
              <input
                required
                type="url"
                placeholder="Affiliate Destination URL (https://...) *"
                value={newOffer.affiliateUrl}
                onChange={(e) =>
                  setNewOffer({ ...newOffer, affiliateUrl: e.target.value })
                }
                className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Add Offer"}</span>
            </button>
          </form>

          {/* Offers Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1528] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-3 px-4">Offer</th>
                  <th className="py-3 px-4">Merchant</th>
                  <th className="py-3 px-4">Clicks</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No affiliate products configured yet.
                    </td>
                  </tr>
                ) : (
                  products.map((item) => (
                    <tr key={item._id} className="hover:bg-blue-500/5">
                      <td className="py-3 px-4 font-semibold">{item.name}</td>
                      <td className="py-3 px-4 text-slate-300">{item.merchantName}</td>
                      <td className="py-3 px-4 tabular-nums text-cyan-400">
                        {Number(item.clickCount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Copy Affiliate Link"
                            onClick={() => handleCopyLink(item.affiliateUrl)}
                            className="p-1.5 rounded-lg border border-slate-700 text-cyan-400 hover:bg-cyan-500/10"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            title="Test Destination"
                            className="p-1.5 rounded-lg border border-slate-700 text-blue-400 hover:bg-blue-500/10"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            title="Delete Offer"
                            onClick={() => handleDeleteOffer(item)}
                            className="p-1.5 rounded-lg border border-slate-700 text-orange-400 hover:bg-orange-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Honest Reporting Notice */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center gap-3 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>AdSense Reporting Status: {reportingStatus}</span>
          </div>

          <form
            onSubmit={handleSaveAdsSettings}
            className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-4 text-xs"
          >
            <h3 className="text-sm font-bold">Google AdSense Configuration</h3>

            <label className="inline-flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={adsState.adsEnabled}
                onChange={(e) =>
                  setAdsState({ ...adsState, adsEnabled: e.target.checked })
                }
              />
              <span>Enable Google AdSense Globally</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">
                  Publisher ID (ca-pub-...)
                </label>
                <input
                  value={adsState.adsensePublisherId}
                  onChange={(e) =>
                    setAdsState({ ...adsState, adsensePublisherId: e.target.value })
                  }
                  placeholder="ca-pub-0000000000000000"
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">
                  Excluded Route Prefixes
                </label>
                <input
                  value={adsState.excludedRoutes}
                  onChange={(e) =>
                    setAdsState({ ...adsState, excludedRoutes: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">ads.txt Content</label>
              <textarea
                rows={3}
                value={adsState.adsTxtContent}
                onChange={(e) =>
                  setAdsState({ ...adsState, adsTxtContent: e.target.value })
                }
                placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0"
                className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
          </form>

          {/* Placements List */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-3">
            <h3 className="text-sm font-bold">Configured Ad Placements</h3>
            {placements.length === 0 ? (
              <p className="text-xs text-slate-400">
                No ad placement slots configured yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-800/50 text-xs">
                {placements.map((slot) => (
                  <div
                    key={slot._id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold">{slot.label}</p>
                      <p className="text-slate-400">
                        Area: {slot.placementArea} • Unit: {slot.adUnitId || "unset"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePlacement(slot)}
                      className={`px-3 py-1.5 rounded-xl font-semibold ${
                        slot.status === "active"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {slot.status === "active" ? "Active" : "Inactive"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}