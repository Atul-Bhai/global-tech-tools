import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Wrench,
  FolderTree,
  Users,
  ShieldCheck,
  FileText,
  Link2,
  Megaphone,
  BarChart3,
  MessageSquare,
  Mail,
  Languages,
  SearchCheck,
  Image as ImageIcon,
  Bell,
  History,
  Settings,
  UserCog,
  Sun,
  Moon,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Globe,
} from "lucide-react";

export const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tools", label: "Tools Management", icon: Wrench },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "users", label: "Users", icon: Users },
  { id: "roles", label: "Roles & Permissions", icon: ShieldCheck },
  { id: "blog", label: "Blog Management", icon: FileText },
  { id: "affiliates", label: "Affiliate Management", icon: Link2 },
  { id: "ads", label: "Ads Management", icon: Megaphone },
  { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
  { id: "messages", label: "Messages & Support", icon: MessageSquare },
  { id: "newsletter", label: "Newsletter", icon: Mail },
  { id: "languages", label: "Language Management", icon: Languages },
  { id: "seo", label: "SEO Management", icon: SearchCheck },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "logs", label: "Activity Logs", icon: History },
  { id: "settings", label: "Site Settings", icon: Settings },
  { id: "profile", label: "Admin Profile", icon: UserCog },
];

export default function AdminLayout({
  activeTab,
  onSelectTab,
  adminUser,
  unreadNotifications = 0,
  dateRange = "30d",
  onDateRangeChange,
  onRefresh,
  isRefreshing = false,
  onLogout,
  children,
}) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem("gtt_admin_theme");
      return saved ? saved === "dark" : true;
    } catch {
      return true;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("gtt_admin_theme", darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const currentNav =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeTab) || ADMIN_NAV_ITEMS[0];

  const shellClass = darkMode
    ? "bg-[#070d1b] text-slate-100"
    : "bg-slate-50 text-slate-900";

  const sidebarClass = darkMode
    ? "bg-[#0c1528] border-slate-800/80 text-slate-300"
    : "bg-white border-slate-200 text-slate-700";

  const topbarClass = darkMode
    ? "bg-[#0c1528]/90 border-slate-800/80 backdrop-blur"
    : "bg-white/90 border-slate-200 backdrop-blur";

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/40">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.45)] shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-wide truncate">
              GLOBAL TECH TOOLS
            </p>
            <p className="text-[11px] text-cyan-400 truncate">
              Admin Control Center
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800/20"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 18 Admin Navigation Links */}
      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-blue-600/25 via-cyan-500/15 to-transparent text-cyan-300 border border-cyan-400/40 shadow-[0_0_16px_rgba(59,130,246,0.28)]"
                  : darkMode
                  ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-cyan-400" : "text-blue-400/80"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === "notifications" && unreadNotifications > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-orange-500 text-white">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Footer */}
      <div className="p-3 border-t border-slate-800/40 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <p className="text-xs font-semibold truncate">
            {adminUser?.name || "Admin Account"}
          </p>
          <p className="text-[11px] text-purple-400 uppercase tracking-wider truncate">
            {adminUser?.role || "admin"}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-orange-500/15 text-orange-400 hover:bg-orange-500/25 border border-orange-500/30 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${shellClass} ${darkMode ? "dark" : ""}`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block w-64 shrink-0 border-r ${sidebarClass}`}>
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className={`relative w-72 max-w-[85vw] h-full border-r z-10 ${sidebarClass}`}>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`sticky top-0 z-30 border-b px-4 py-3 ${topbarClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl border border-slate-700/40 hover:bg-blue-500/10"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-base sm:text-lg font-bold tracking-tight">
                  {currentNav.label}
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Explore • Learn • Create • Grow
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onDateRangeChange && (
                <select
                  aria-label="Select date range"
                  value={dateRange}
                  onChange={(e) => onDateRangeChange(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border outline-none ${
                    darkMode
                      ? "bg-[#070d1b] border-slate-700 text-slate-100"
                      : "bg-slate-100 border-slate-300 text-slate-900"
                  }`}
                >
                  <option value="today">Today</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              )}

              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white shadow-[0_0_14px_rgba(37,99,235,0.35)] transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab("notifications")}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-slate-700/40 hover:bg-blue-500/10 transition"
              >
                <Bell className="w-4 h-4 text-cyan-400" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle theme"
                className="p-2 rounded-xl border border-slate-700/40 hover:bg-blue-500/10 transition"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}