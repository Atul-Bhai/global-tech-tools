import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound, Lock, Mail, Shield, User } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AuthPage({
  lang = "en",
  theme = "light",
  initialMode = "login",
  onAuthSuccess,
  onGoAdminLogin,
  onBackHome,
}) {
  const isHi = lang === "hi";
  const [mode, setMode] = useState(initialMode === "signup" ? "signup" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setMode(initialMode === "signup" ? "signup" : "login");
    setErrorMsg("");
    setStatusMsg("");
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setErrorMsg(
        isHi ? "कृपया ईमेल और पासवर्ड दर्ज करें।" : "Please enter your email and password."
      );
      return;
    }

    if (mode === "signup") {
      if (!cleanName) {
        setErrorMsg(isHi ? "कृपया अपना नाम दर्ज करें।" : "Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg(
          isHi
            ? "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
            : "Password must be at least 6 characters long."
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(
          isHi ? "पासवर्ड और कन्फ़र्म पासवर्ड मेल नहीं खाते।" : "Passwords do not match."
        );
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/auth/signup" : "/auth/login";
      const payload =
        mode === "signup"
          ? { name: cleanName, email: cleanEmail, password }
          : { email: cleanEmail, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(
          data?.message ||
            (mode === "signup"
              ? isHi
                ? "अकाउंट बनाने में समस्या आई।"
                : "Could not complete sign up."
              : isHi
              ? "लॉगिन विफल रहा।"
              : "Login failed.")
        );
        return;
      }

      const authedUser = data?.user || data?.data?.user || {
        name: data?.name || cleanName || cleanEmail.split("@")[0],
        email: data?.email || cleanEmail,
        role: data?.role || "user",
      };

      const token = data?.token || data?.accessToken || data?.data?.token;
      try {
        if (token) {
          window.localStorage.setItem("gtt_token", token);
        }
        window.localStorage.setItem("gtt_user", JSON.stringify(authedUser));
      } catch {
        // Ignore storage errors
      }

      setStatusMsg(
        mode === "signup"
          ? isHi
            ? "अकाउंट सफलतापूर्वक बन गया है।"
            : "Account created successfully."
          : isHi
          ? "सफलतापूर्वक लॉगिन हो गया।"
          : "Logged in successfully."
      );

      onAuthSuccess?.(authedUser);
    } catch {
      setErrorMsg(
        isHi
          ? "बैकएंड सर्वर से कनेक्ट नहीं हो सका। कृपया सर्वर स्थिति जांचें।"
          : "Could not reach backend server. Please check server connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page-wrap" data-theme={theme} aria-label="User Authentication">
      <button
        type="button"
        className="back-btn"
        onClick={() => onBackHome?.()}
      >
        <ArrowLeft size={16} />
        <span>{isHi ? "होम पर वापस जाएं" : "Back to Home"}</span>
      </button>

      <div className="auth-card">
        <span className="auth-badge">
          {isHi ? "यूज़र अकाउंट" : "User Account"}
        </span>

        <h1 style={{ margin: "0 0 6px", fontSize: "1.5rem" }}>
          {mode === "signup"
            ? isHi
              ? "नया अकाउंट बनाएं"
              : "Create Your Account"
            : isHi
            ? "अपने अकाउंट में लॉगिन करें"
            : "Sign In to Your Account"}
        </h1>

        <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.9rem" }}>
          {isHi
            ? "टूल्स बिना लॉगिन के भी उपलब्ध हैं; अकाउंट से पसंदीदा और प्राथमिकताएं सेव रहती हैं।"
            : "Tools stay open without login; an account lets you save preferences and activity."}
        </p>

        <div className="auth-switcher" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setErrorMsg("");
              setStatusMsg("");
            }}
          >
            {isHi ? "लॉगिन" : "Login"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setMode("signup");
              setErrorMsg("");
              setStatusMsg("");
            }}
          >
            {isHi ? "साइन अप" : "Sign Up"}
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === "signup" && (
            <div className="form-group">
              <label htmlFor="auth-name">
                <User size={14} className="inline-icon" />{" "}
                <span>{isHi ? "पूरा नाम" : "Full Name"}</span>
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isHi ? "अपना नाम लिखें" : "Enter your full name"}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">
              <Mail size={14} className="inline-icon" />{" "}
              <span>{isHi ? "ईमेल पता" : "Email Address"}</span>
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">
              <Lock size={14} className="inline-icon" />{" "}
              <span>{isHi ? "पासवर्ड" : "Password"}</span>
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isHi ? "पासवर्ड दर्ज करें" : "Enter your password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
            />
          </div>

          {mode === "signup" && (
            <div className="form-group">
              <label htmlFor="auth-confirm-password">
                <KeyRound size={14} className="inline-icon" />{" "}
                <span>{isHi ? "पासवर्ड की पुष्टि करें" : "Confirm Password"}</span>
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={isHi ? "पासवर्ड दोबारा लिखें" : "Re-enter your password"}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          <button type="submit" className="submit-btn" style={{ width: "100%" }} disabled={loading}>
            <span>
              {loading
                ? isHi
                  ? "प्रतीक्षा करें..."
                  : "Please wait..."
                : mode === "signup"
                ? isHi
                  ? "अकाउंट बनाएं"
                  : "Create Account"
                : isHi
                ? "लॉगिन करें"
                : "Sign In"}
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
            {isHi ? "एडमिन एक्सेस?" : "Admin access?"}
          </span>
          <button
            type="button"
            className="clear-btn"
            onClick={() => onGoAdminLogin?.()}
          >
            <Shield size={14} />
            <span>{isHi ? "एडमिन लॉगिन" : "Admin Login"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}