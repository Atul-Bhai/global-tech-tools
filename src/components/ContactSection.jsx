import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const CONTACT_ENDPOINT = "/contact";

export default function ContactSection({ id = "contact", lang = "en", text = {} }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatusMsg("");
    setIsError(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setIsError(true);
      setStatusMsg(
        lang === "en"
          ? "Please fill in your name, email, and message."
          : "Kripya naam, email aur message bhar dein."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}${CONTACT_ENDPOINT}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || "General Inquiry",
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        setIsError(true);
        setStatusMsg(data.message || "Message send nahi ho paya.");
        setSubmitting(false);
        return;
      }

      setIsError(false);
      setStatusMsg(
        data.message ||
          (lang === "en"
            ? "Message sent successfully!"
            : "Message bhej diya gaya hai!")
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setSubmitting(false);
    } catch {
      setIsError(true);
      setStatusMsg(
        lang === "en"
          ? "Cannot reach backend server."
          : "Backend server se connect nahi ho pa raha."
      );
      setSubmitting(false);
    }
  }

  return (
    <section id={id} className="tool-section" style={{ maxWidth: "680px", margin: "24px auto" }}>
      <h2>{text.contactTitle || (lang === "en" ? "Contact Us" : "Contact Us")}</h2>
      <p style={{ color: "var(--muted)", marginBottom: "16px" }}>
        {text.contactSubtitle ||
          (lang === "en"
            ? "Send us a message and we will get back to you."
            : "Apna message bhejein, hum jald jawab denge.")}
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>{lang === "en" ? "Your Name" : "Aapka Naam"}</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === "en" ? "Your name" : "Aapka naam"}
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Email Address" : "Email"}</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Subject" : "Subject"}</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={lang === "en" ? "Subject" : "Topic"}
          />
        </div>

        <div className="form-group">
          <label>{lang === "en" ? "Message" : "Message"}</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === "en" ? "Write your message..." : "Apna message likhein..."}
          />
        </div>

        {statusMsg && (
          <p className="form-status" style={{ color: isError ? "#b91c1c" : "#047857" }}>
            {statusMsg}
          </p>
        )}

        <div className="action-row">
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting
              ? lang === "en"
                ? "Sending..."
                : "Bheja ja raha hai..."
              : lang === "en"
              ? "Send Message"
              : "Message Bhejein"}
          </button>
        </div>
      </form>
    </section>
  );
}