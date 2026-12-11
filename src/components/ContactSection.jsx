import { useState } from "react";
import { CheckCircle2, Info, Mail } from "lucide-react";

const API_BASE_URL =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, "")
    : "";

export default function ContactSection({
  id = "contact",
  lang = "en",
  text = {},
  onSubmitMessage,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [statusType, setStatusType] = useState(null); // "backend" | "offline" | null
  const [statusMessage, setStatusMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";

  const validateForm = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      return isHi ? "कृपया अपना नाम दर्ज करें।" : "Please enter your name.";
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return isHi
        ? "कृपया एक मान्य ईमेल पता दर्ज करें।"
        : "Please enter a valid email address.";
    }

    if (!cleanSubject) {
      return isHi ? "कृपया विषय (Subject) लिखें।" : "Please enter a subject.";
    }

    if (cleanMessage.length < 5) {
      return isHi
        ? "कृपया कम से कम 5 अक्षरों का संदेश लिखें।"
        : "Please enter a message of at least 5 characters.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusType(null);
    setStatusMessage("");

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      lang: activeLang,
      submittedAt: new Date().toISOString(),
    };

    setFormError("");
    setSubmitting(true);

    try {
      if (typeof onSubmitMessage === "function") {
        await onSubmitMessage(payload);
        setStatusType("backend");
        setStatusMessage(
          isHi
            ? "आपका संदेश सबमिट हो गया है।"
            : "Your message has been submitted."
        );
      } else if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/api/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        setStatusType("backend");
        setStatusMessage(
          isHi
            ? "आपका संदेश सर्वर पर भेज दिया गया है।"
            : "Your message was sent to the server."
        );
      } else {
        setStatusType("offline");
        setStatusMessage(
          isHi
            ? "बैकएंड सर्वर अभी कनेक्ट नहीं है। आपका संदेश केवल इस ब्राउज़र सेशन में दर्ज किया गया है; कोई ईमेल नहीं भेजा गया और सर्वर डेटाबेस में सेव नहीं हुआ है।"
            : "No backend server is configured. Your note was recorded only in this browser session—no email was sent and nothing was saved to a server."
        );
      }

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatusType("offline");
      setStatusMessage(
        isHi
          ? "बैकएंड सर्वर से संपर्क नहीं हो सका। आपका संदेश केवल इस ब्राउज़र सेशन में रखा गया है; ईमेल नहीं भेजा गया है।"
          : "Could not reach the backend server. Your note was kept only in this browser session; no email was sent."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id={id} className="section" aria-labelledby="contact-heading">
      <div className="container">
        <div className="info-card" style={{ maxWidth: "780px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <Mail size={18} className="inline-icon" />
            <h2 id="contact-heading" style={{ margin: 0 }}>
              {text?.contactTitle || (isHi ? "संपर्क करें" : "Contact Us")}
            </h2>
          </div>

          <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: 0 }}>
            {isHi
              ? "नए टूल का सुझाव, बग रिपोर्ट या सामान्य प्रश्न के लिए नीचे दिया गया फ़ॉर्म भरें।"
              : "Send a tool suggestion, bug report, or general inquiry using the form below."}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="contact-name">
                {text?.nameLabel || (isHi ? "आपका नाम" : "Your Name")}
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError("");
                }}
                placeholder={text?.namePlaceholder || (isHi ? "अपना नाम लिखें" : "Enter your name")}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">
                {text?.emailLabel || (isHi ? "ईमेल पता" : "Email Address")}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError("");
                }}
                placeholder={text?.emailPlaceholder || "you@example.com"}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-subject">
                {isHi ? "विषय (Subject)" : "Subject"}
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setFormError("");
                }}
                placeholder={
                  isHi
                    ? "जैसे: नया टूल सुझाव या बग रिपोर्ट"
                    : "e.g. Tool suggestion, bug report, or question"
                }
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">
                {text?.messageLabel || (isHi ? "संदेश" : "Message")}
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setFormError("");
                }}
                placeholder={
                  text?.messagePlaceholder ||
                  (isHi ? "अपना संदेश यहाँ लिखें..." : "Write your message here...")
                }
              />
            </div>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting
                ? isHi
                  ? "भेजा जा रहा है..."
                  : "Submitting..."
                : text?.sendBtn || (isHi ? "संदेश भेजें" : "Send Message")}
            </button>

            {formError && (
              <p className="error-text" role="alert">
                {formError}
              </p>
            )}

            {statusMessage && (
              <p
                className="form-status"
                role="status"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                {statusType === "backend" ? <CheckCircle2 size={16} /> : <Info size={16} />}
                <span>{statusMessage}</span>
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}