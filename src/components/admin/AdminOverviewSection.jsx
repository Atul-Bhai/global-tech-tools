import React from "react";
import {
  Users,
  UserPlus,
  Wrench,
  CheckCircle2,
  Activity,
  FileText,
  MousePointerClick,
  MessageSquare,
  Mail,
  Download,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

function formatNumber(val) {
  if (val === null || val === undefined) return "0";
  return Number(val).toLocaleString("en-US");
}

function BarSeriesCard({ title, subtitle, items = [], labelKey, valueKey, barColorClass }) {
  const maxVal = items.reduce((m, item) => Math.max(m, Number(item[valueKey]) || 0), 0);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-sm font-bold">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-700/40 rounded-xl">
          No recorded activity for the selected period.
        </div>
      ) : (
        <div className="space-y-3">
          {items.slice(0, 8).map((item, idx) => {
            const val = Number(item[valueKey]) || 0;
            const pct = maxVal > 0 ? Math.max(4, Math.round((val / maxVal) * 100)) : 0;
            return (
              <div key={`${item[labelKey]}-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium truncate max-w-[70%]">
                    {item[labelKey] || "unknown"}
                  </span>
                  <span className="font-semibold tabular-nums text-cyan-400">
                    {formatNumber(val)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColorClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminOverviewSection({
  overviewData,
  chartsData,
  loading,
  error,
  dateRange,
  onRetry,
  onNavigateTab,
}) {
  const handleExportAnalyticsCsv = async () => {
    try {
      const csv = await adminRequest(
        `/api/analytics/admin/export?range=${encodeURIComponent(dateRange)}`
      );
      downloadCsv(csv, `gtt-analytics-${dateRange}.csv`);
    } catch (err) {
      alert(err.message || "Failed to export CSV.");
    }
  };

  if (loading && !overviewData) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-slate-800/50 bg-slate-900/30 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error && !overviewData) {
    return (
      <div className="rounded-2xl border border-orange-500/40 bg-orange-500/10 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-orange-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-orange-300">
              Could not load dashboard overview
            </p>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const kpis = overviewData?.kpis || overviewData || {};
  const recentLogs = overviewData?.recentActivity || [];

  const cards = [
    {
      label: "Total Users",
      value: formatNumber(kpis.totalUsers),
      icon: Users,
      accent: "text-blue-400 bg-blue-500/15",
    },
    {
      label: "New Users",
      value: formatNumber(kpis.newUsers),
      icon: UserPlus,
      accent: "text-cyan-400 bg-cyan-500/15",
    },
    {
      label: "Total Tools",
      value: formatNumber(kpis.totalTools),
      icon: Wrench,
      accent: "text-purple-400 bg-purple-500/15",
    },
    {
      label: "Active Tools",
      value: formatNumber(kpis.activeTools),
      icon: CheckCircle2,
      accent: "text-emerald-400 bg-emerald-500/15",
    },
    {
      label: "Total Tool Usage",
      value: formatNumber(kpis.totalToolUsage),
      icon: Activity,
      accent: "text-cyan-400 bg-cyan-500/15",
    },
    {
      label: "Published Posts",
      value: formatNumber(kpis.publishedBlogPosts),
      icon: FileText,
      accent: "text-blue-400 bg-blue-500/15",
    },
    {
      label: "Affiliate Clicks",
      value: formatNumber(kpis.affiliateClicks),
      icon: MousePointerClick,
      accent: "text-purple-400 bg-purple-500/15",
    },
    {
      label: "Messages / Subscribers",
      value: `${formatNumber(kpis.contactMessages)} / ${formatNumber(
        kpis.newsletterSubscribers
      )}`,
      icon: MessageSquare,
      accent: "text-orange-400 bg-orange-500/15",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">
          Showing verified database totals ({dateRange})
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportAnalyticsCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700/60 hover:bg-blue-500/10 transition"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("logs")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-blue-600/30 transition"
          >
            <span>View All Activity</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] p-4 shadow-sm hover:border-blue-500/40 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {card.label}
                </span>
                <span className={`p-2 rounded-xl ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Real-Data Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BarSeriesCard
          title="Top Used Tools"
          subtitle="Ranked by recorded tool runs"
          items={chartsData?.topTools || []}
          labelKey="toolSlug"
          valueKey="runs"
          barColorClass="bg-gradient-to-r from-blue-500 to-cyan-400"
        />

        <BarSeriesCard
          title="Category Distribution"
          subtitle="Tool usage grouped by category"
          items={chartsData?.categoryDistribution || []}
          labelKey="categorySlug"
          valueKey="runs"
          barColorClass="bg-gradient-to-r from-purple-500 to-blue-500"
        />

        <BarSeriesCard
          title="Daily Tool Runs"
          subtitle="Recorded daily executions"
          items={chartsData?.usageOverTime || []}
          labelKey="date"
          valueKey="runs"
          barColorClass="bg-gradient-to-r from-emerald-500 to-cyan-400"
        />

        <BarSeriesCard
          title="Affiliate Outbound Clicks"
          subtitle="Verified outbound click events by date"
          items={chartsData?.affiliateClicksOverTime || []}
          labelKey="date"
          valueKey="clicks"
          barColorClass="bg-gradient-to-r from-orange-500 to-purple-500"
        />
      </div>

      {/* Recent Admin Activity */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Recent Admin Activity</h3>
          <span className="text-xs text-slate-400">Audit Trail</span>
        </div>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No recent admin actions logged yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/60 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Action</th>
                  <th className="py-2.5 pr-4 font-semibold">Target</th>
                  <th className="py-2.5 pr-4 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {recentLogs.slice(0, 8).map((log) => (
                  <tr key={log._id} className="hover:bg-blue-500/5">
                    <td className="py-2.5 pr-4 font-medium text-cyan-400">
                      {log.action}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {log.targetType} {log.targetId ? `(${log.targetId})` : ""}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-400">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}