import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AuthModal({
  isOpen,
  initialTab = "login",
  onClose,
  onAuthSuccess,
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // "login" | "signup" | "admin"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (!isOpen) return null;

  function switchTab(tab) {
    setActiveTab(tab);
    setError("");
    setInfo("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const isSignup = activeTab === "signup";
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const payload = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Request failed. Please check details.");
        setLoading(false);
        return;
      }

      if (activeTab === "admin" && data.user?.role !== "admin") {
        setError("Is account ke paas Admin role nahi hai.");
        setLoading(false);
        return;
      }

      if (data.token) {
        localStorage.setItem("gtt_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("gtt_user", JSON.stringify(data.user));
      }

      setInfo(data.message || "Success!");
      setLoading(false);

      if (onAuthSuccess) {
        onAuthSuccess(data.user, data.token);
      }

      setTimeout(() => {
        setName("");
        setPassword("");
        onClose();
      }, 600);
    } catch {
      setError("Backend server se connect nahi ho pa raha (check port 5000).");
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#ffffff",
          color: "#111827",
          borderRadius: "14px",
          padding: "24px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "14px",
            right: "16px",
            border: "none",
            background: "transparent",
            fontSize: "20px",
            cursor: "pointer",
            color: "#4b5563",
          }}
        >
          ✕
        </button>

        <h2 style={{ margin: "0 0 14px", fontSize: "20px", fontWeight: 700 }}>
          Global Tech Tools Account
        </h2>

        {/* 3 Alag Tabs: Login | Sign Up | Admin */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "18px" }}>
          {[
            { id: "login", label: "Login" },
            { id: "signup", label: "Sign Up" },
            { id: "admin", label: "Admin Login" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "13px",
                background: activeTab === tab.id ? "#111827" : "#f9fafb",
                color: activeTab === tab.id ? "#ffffff" : "#111827",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
          {activeTab === "signup" && (
            <div>
              <label style={{ display: "block", fontSize: "13px", marginBottom: "4px" }}>
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Atul Baghel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  boxSizing: "border-box",
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: "block", fontSize: "13px", marginBottom: "4px" }}>
              Email
            </label>
            <input
              type="email"
              required
              placeholder={
                activeTab === "admin" ? "admin@example.com" : "you@example.com"
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "13px", marginBottom: "4px" }}>
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <div
              style={{
                background: "#fef2f2",
                color: "#b91c1c",
                padding: "8px 10px",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            >
              {error}
            </div>
          )}

          {info && (
            <div
              style={{
                background: "#ecfdf5",
                color: "#047857",
                padding: "8px 10px",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            >
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "4px",
              padding: "10px 14px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: "#2563eb",
              color: "#ffffff",
            }}
          >
            {loading
              ? "Please wait..."
              : activeTab === "signup"
              ? "Create Account"
              : activeTab === "admin"
              ? "Login as Admin"
              : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}