import { useState } from "react";
import { ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ALLOWED_ADMIN_ROLES = new Set(["super_admin", "admin", "editor"]);

export default function AdminLoginPage({
  lang = "en",
  theme = "light",
  onAdminLoginSuccess,
  onBackUserAuth,
  onBackHome,
}) {
  const isHi = lang === "hi";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg(
        isHi
          ? "कृपया एडमिन ईमेल और पासवर्ड दर्ज करें।"
          : "Please enter your admin email and password."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: cleanEmail,
          password,
          loginPortal: "admin",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(
          data?.message ||
            (isHi ? "एडमिन लॉगिन विफल रहा।" : "Admin sign-in failed.")
        );
        return;
      }

      const userObj = data?.user || data?.data?.user || {
        email: cleanEmail,
        role: data?.role || "user",
      };
      const role = String(userObj?.role || "user").toLowerCase();

      if (!ALLOWED_ADMIN_ROLES.has(role)) {
        setErrorMsg(
          isHi
            ? "इस अकाउंट के पास एडमिन पैनल एक्सेस की अनुमति नहीं है।"
            : "This account does not have admin panel privileges."
        );
        return;
      }

      const token = data?.token || data?.accessToken || data?.data?.token;
      try {
        if (token) {
          window.localStorage.setItem("gtt_token", token);
        }
        window.localStorage.setItem("gtt_user", JSON.stringify(userObj));
      } catch {
        // Ignore storage errors
      }

      setStatusMsg(
        isHi
          ? "एडमिन सेशन सत्यापित हो गया।"
          : "Admin session verified. Redirecting..."
      );

      onAdminLoginSuccess?.(userObj);
    } catch {
      setErrorMsg(
        isHi
          ? "बैकएंड सर्वर से कनेक्ट नहीं हो सका। कृपया सर्वर स्थिति जांचें।"
          : "Could not reach backend server. Please check server status."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className="auth-page-wrap"
      data-theme={theme}
      aria-label={isHi ? "एडमिन लॉगिन" : "Admin Login"}
    >
      <button type="button" className="back-btn" onClick={() => onBackHome?.()}>
        <ArrowLeft size={16} />
        <span>{isHi ? "होम पर वापस जाएं" : "Back to Home"}</span>
      </button>

      <div className="auth-card">
        <span className="auth-badge">
          <ShieldCheck size={14} className="inline-icon" />{" "}
          <span>{isHi ? "एडमिन पोर्टल" : "Admin Portal"}</span>
        </span>

        <h1 style={{ margin: "0 0 6px", fontSize: "1.5rem" }}>
          {isHi ? "एडमिन पैनल लॉगिन" : "Admin Panel Sign In"}
        </h1>

        <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.9rem" }}>
          {isHi
            ? "केवल अधिकृत एडमिन या एडिटर अकाउंट से लॉगिन करें।"
            : "Restricted to authorized administrator or editor accounts."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="admin-email">
              <Mail size={14} className="inline-icon" />{" "}
              <span>{isHi ? "एडमिन ईमेल" : "Admin Email"}</span>
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">
              <Lock size={14} className="inline-icon" />{" "}
              <span>{isHi ? "पासवर्ड" : "Password"}</span>
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isHi ? "पासवर्ड दर्ज करें" : "Enter password"}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            style={{ width: "100%" }}
            disabled={loading}
          >
            <span>
              {loading
                ? isHi
                  ? "सत्यापित किया जा रहा है..."
                  : "Verifying..."
                : isHi
                ? "एडमिन लॉगिन"
                : "Sign In to Admin"}
            </span>
          </button>

          {errorMsg && (
            <div className="error-text" role="alert">
              {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div className="form-status" role="status">
              {statusMsg}
            </div>
          )}
        </form>

        <div
          style={{
            marginTop: "18px",
            paddingTop: "14px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <span className="blog-meta" style={{ marginBottom: 0 }}>
            {isHi ? "सामान्य यूज़र हैं?" : "Standard user account?"}
          </span>
          <button
            type="button"
            className="clear-btn"
            onClick={() => onBackUserAuth?.()}
          >
            <span>{isHi ? "यूज़र लॉगिन" : "User Login"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}