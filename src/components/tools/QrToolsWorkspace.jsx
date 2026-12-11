import { useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function escapeWifiValue(str) {
  return String(str || "").replace(/([\\;,:"])/g, "\\$1");
}

function escapeVcardField(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export default function QrToolsWorkspace({
  toolId = "qr-generator",
  lang,
  text,
  copied = false,
  onCopy,
}) {
  const [qrInput, setQrInput] = useState("https://globaltechtools.com");
  const [qrSize, setQrSize] = useState(240);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState("");

  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  const [wifiHidden, setWifiHidden] = useState(false);
  const [wifiQrUrl, setWifiQrUrl] = useState("");
  const [wifiError, setWifiError] = useState("");

  const [waPhone, setWaPhone] = useState("");
  const [waMessage, setWaMessage] = useState("");
  const [waLink, setWaLink] = useState("");
  const [waQrUrl, setWaQrUrl] = useState("");
  const [waError, setWaError] = useState("");

  const [upiId, setUpiId] = useState("");
  const [upiName, setUpiName] = useState("");
  const [upiAmount, setUpiAmount] = useState("");
  const [upiNote, setUpiNote] = useState("");
  const [upiUri, setUpiUri] = useState("");
  const [upiQrUrl, setUpiQrUrl] = useState("");
  const [upiError, setUpiError] = useState("");

  const [vcName, setVcName] = useState("");
  const [vcOrg, setVcOrg] = useState("");
  const [vcTitle, setVcTitle] = useState("");
  const [vcPhone, setVcPhone] = useState("");
  const [vcEmail, setVcEmail] = useState("");
  const [vcWebsite, setVcWebsite] = useState("");
  const [vcQrUrl, setVcQrUrl] = useState("");
  const [vcError, setVcError] = useState("");

  const [msgMode, setMsgMode] = useState("email");
  const [msgTarget, setMsgTarget] = useState("");
  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [msgQrUrl, setMsgQrUrl] = useState("");
  const [msgError, setMsgError] = useState("");

  const [geoLat, setGeoLat] = useState("21.1702");
  const [geoLng, setGeoLng] = useState("72.8311");
  const [geoLabel, setGeoLabel] = useState("Surat");
  const [geoLink, setGeoLink] = useState("");
  const [geoQrUrl, setGeoQrUrl] = useState("");
  const [geoError, setGeoError] = useState("");

  if (toolId === "location-map-qr") {
    const handleGenerateMapQr = async (e) => {
      e.preventDefault();
      setGeoError("");
      setGeoLink("");
      setGeoQrUrl("");

      const lat = Number(geoLat.trim());
      const lng = Number(geoLng.trim());
      if (
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90 ||
        !Number.isFinite(lng) ||
        lng < -180 ||
        lng > 180
      ) {
        setGeoError(
          lang === "en"
            ? "Enter valid latitude (-90 to 90) and longitude (-180 to 180)."
            : "कृपया सही अक्षांश (-90 से 90) और देशांतर (-180 से 180) लिखें।"
        );
        return;
      }

      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      try {
        const url = await QRCode.toDataURL(mapUrl, {
          width: 260,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setGeoLink(mapUrl);
        setGeoQrUrl(url);
      } catch {
        setGeoError(
          lang === "en" ? "Could not generate location QR code." : "लोकेशन QR कोड नहीं बन सका।"
        );
      }
    };

    return (
      <div>
        <form onSubmit={handleGenerateMapQr}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Latitude *" : "अक्षांश (Latitude) *"}</label>
              <input type="text" value={geoLat} onChange={(e) => setGeoLat(e.target.value)} />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Longitude *" : "देशांतर (Longitude) *"}</label>
              <input type="text" value={geoLng} onChange={(e) => setGeoLng(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>{lang === "en" ? "Place Label (Optional)" : "स्थान का नाम (वैकल्पिक)"}</label>
            <input type="text" value={geoLabel} onChange={(e) => setGeoLabel(e.target.value)} />
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate Map QR" : "मैप QR बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={geoLink}
              copied={copied}
              onCopy={onCopy}
              onClear={() => {
                setGeoLink("");
                setGeoQrUrl("");
                setGeoError("");
              }}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {geoError && <p className="error-text">{geoError}</p>}

        {geoQrUrl && (
          <div className="preview-box">
            <p className="form-status" style={{ marginBottom: "10px", wordBreak: "break-all" }}>
              {geoLabel ? `${geoLabel}: ` : ""}
              <a href={geoLink} target="_blank" rel="noreferrer">
                {geoLink}
              </a>
            </p>
            <img src={geoQrUrl} alt="Google Maps QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a href={geoQrUrl} download="location-map-qr.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "vcard-qr-generator") {
    const handleGenerateVcardQr = async (e) => {
      e.preventDefault();
      setVcError("");
      if (!vcName.trim() || (!vcPhone.trim() && !vcEmail.trim())) {
        setVcQrUrl("");
        setVcError(
          lang === "en"
            ? "Enter full name and at least a phone number or email address."
            : "कृपया पूरा नाम और फ़ोन नंबर या ईमेल पता ज़रूर लिखें।"
        );
        return;
      }

      const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVcardField(vcName.trim())}`];
      if (vcOrg.trim()) lines.push(`ORG:${escapeVcardField(vcOrg.trim())}`);
      if (vcTitle.trim()) lines.push(`TITLE:${escapeVcardField(vcTitle.trim())}`);
      if (vcPhone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVcardField(vcPhone.trim())}`);
      if (vcEmail.trim()) lines.push(`EMAIL:${escapeVcardField(vcEmail.trim())}`);
      if (vcWebsite.trim()) lines.push(`URL:${escapeVcardField(vcWebsite.trim())}`);
      lines.push("END:VCARD");

      try {
        const url = await QRCode.toDataURL(lines.join("\n"), {
          width: 260,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setVcQrUrl(url);
      } catch {
        setVcError(
          lang === "en" ? "Could not generate vCard QR code." : "vCard QR कोड नहीं बन सका।"
        );
      }
    };

    const handleResetVcard = () => {
      setVcName("");
      setVcOrg("");
      setVcTitle("");
      setVcPhone("");
      setVcEmail("");
      setVcWebsite("");
      setVcQrUrl("");
      setVcError("");
    };

    return (
      <div>
        <form onSubmit={handleGenerateVcardQr}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Full Name *" : "पूरा नाम *"}</label>
              <input
                type="text"
                value={vcName}
                onChange={(e) => setVcName(e.target.value)}
                placeholder="e.g., Aarav Patel"
              />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Phone Number *" : "फ़ोन नंबर *"}</label>
              <input
                type="text"
                value={vcPhone}
                onChange={(e) => setVcPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
              />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Company / Organization" : "कंपनी / संस्था"}</label>
              <input type="text" value={vcOrg} onChange={(e) => setVcOrg(e.target.value)} />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Job Title / Role" : "पद / भूमिका"}</label>
              <input type="text" value={vcTitle} onChange={(e) => setVcTitle(e.target.value)} />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Email Address" : "ईमेल पता"}</label>
              <input type="email" value={vcEmail} onChange={(e) => setVcEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>{lang === "en" ? "Website URL" : "वेबसाइट URL"}</label>
              <input
                type="text"
                value={vcWebsite}
                onChange={(e) => setVcWebsite(e.target.value)}
                placeholder="https://globaltechtools.com"
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate vCard QR" : "vCard QR बनाएं"}
            </button>
            <WorkspaceToolbar onClear={handleResetVcard} clearLabel={text.clearBtn} />
          </div>
        </form>

        {vcError && <p className="error-text">{vcError}</p>}

        {vcQrUrl && (
          <div className="preview-box">
            <img src={vcQrUrl} alt="vCard Contact QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a href={vcQrUrl} download="contact-vcard-qr.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "email-sms-qr-generator") {
    const handleGenerateMsgQr = async (e) => {
      e.preventDefault();
      setMsgError("");
      const recipient = msgTarget.trim();
      if (!recipient) {
        setMsgQrUrl("");
        setMsgError(
          lang === "en"
            ? "Enter a recipient email address or phone number."
            : "कृपया प्राप्तकर्ता का ईमेल या फ़ोन नंबर लिखें।"
        );
        return;
      }

      let payload = "";
      if (msgMode === "email") {
        const params = [];
        if (msgSubject.trim()) params.push(`subject=${encodeURIComponent(msgSubject.trim())}`);
        if (msgBody.trim()) params.push(`body=${encodeURIComponent(msgBody.trim())}`);
        payload = `mailto:${recipient}${params.length ? `?${params.join("&")}` : ""}`;
      } else {
        const cleanPhone = recipient.replace(/[^\d+]/g, "");
        payload = msgBody.trim()
          ? `SMSTO:${cleanPhone}:${msgBody.trim()}`
          : `SMSTO:${cleanPhone}`;
      }

      try {
        const url = await QRCode.toDataURL(payload, {
          width: 250,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setMsgQrUrl(url);
      } catch {
        setMsgError(
          lang === "en" ? "Could not generate QR code." : "QR कोड तैयार नहीं हो सका।"
        );
      }
    };

    return (
      <div>
        <form onSubmit={handleGenerateMsgQr}>
          <div className="form-group">
            <label>{lang === "en" ? "QR Type" : "QR प्रकार"}</label>
            <select
              className="select-input"
              value={msgMode}
              onChange={(e) => {
                setMsgMode(e.target.value);
                setMsgQrUrl("");
                setMsgError("");
              }}
            >
              <option value="email">
                {lang === "en" ? "Pre-Filled Email (mailto:)" : "ईमेल QR (mailto:)"}
              </option>
              <option value="sms">
                {lang === "en" ? "Pre-Filled SMS (SMSTO:)" : "SMS संदेश QR"}
              </option>
            </select>
          </div>

          <div className="form-group">
            <label>
              {msgMode === "email"
                ? lang === "en"
                  ? "Recipient Email *"
                  : "प्राप्तकर्ता ईमेल *"
                : lang === "en"
                  ? "Recipient Phone Number *"
                  : "प्राप्तकर्ता फ़ोन नंबर *"}
            </label>
            <input
              type="text"
              value={msgTarget}
              onChange={(e) => setMsgTarget(e.target.value)}
              placeholder={msgMode === "email" ? "support@globaltechtools.com" : "+919876543210"}
            />
          </div>

          {msgMode === "email" && (
            <div className="form-group">
              <label>{lang === "en" ? "Email Subject (Optional)" : "ईमेल विषय (वैकल्पिक)"}</label>
              <input
                type="text"
                value={msgSubject}
                onChange={(e) => setMsgSubject(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label>{lang === "en" ? "Message Body (Optional)" : "संदेश (वैकल्पिक)"}</label>
            <textarea rows={3} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate QR Code" : "QR कोड बनाएं"}
            </button>
            <WorkspaceToolbar
              onClear={() => {
                setMsgTarget("");
                setMsgSubject("");
                setMsgBody("");
                setMsgQrUrl("");
                setMsgError("");
              }}
              clearLabel={text.clearBtn}
            />
          </div>
        </form>

        {msgError && <p className="error-text">{msgError}</p>}

        {msgQrUrl && (
          <div className="preview-box">
            <img src={msgQrUrl} alt="Message QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a
                href={msgQrUrl}
                download={`${msgMode}-qr-code.png`}
                className="submit-btn inline-link"
              >
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "upi-qr-generator") {
    const handleGenerateUpiQr = async (e) => {
      e.preventDefault();
      setUpiError("");
      setUpiUri("");
      setUpiQrUrl("");

      const cleanId = upiId.trim();
      const cleanName = upiName.trim();
      const validUpiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;
      if (!validUpiPattern.test(cleanId)) {
        setUpiError(
          lang === "en"
            ? "Enter a valid UPI ID without spaces (e.g., name@okaxis or merchant@upi)."
            : "बिना स्पेस के सही UPI ID लिखें (जैसे: name@okaxis या merchant@upi)।"
        );
        return;
      }

      if (!cleanName) {
        setUpiError(
          lang === "en"
            ? "Enter the payee or business name."
            : "कृपया प्राप्तकर्ता या दुकान का नाम लिखें।"
        );
        return;
      }

      const params = new URLSearchParams();
      params.set("pa", cleanId);
      params.set("pn", cleanName);
      params.set("cu", "INR");

      const amtTrimmed = upiAmount.trim();
      if (amtTrimmed) {
        const amtNum = Number(amtTrimmed);
        if (!Number.isFinite(amtNum) || amtNum <= 0) {
          setUpiError(
            lang === "en"
              ? "Amount must be a positive number."
              : "राशि 0 से बड़ी सही संख्या होनी चाहिए।"
          );
          return;
        }
        params.set("am", amtNum.toFixed(2));
      }

      if (upiNote.trim()) {
        params.set("tn", upiNote.trim());
      }

      const generatedUri = `upi://pay?${params.toString()}`;
      try {
        const url = await QRCode.toDataURL(generatedUri, {
          width: 260,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setUpiUri(generatedUri);
        setUpiQrUrl(url);
      } catch {
        setUpiError(
          lang === "en" ? "Could not generate UPI QR code." : "UPI QR कोड तैयार नहीं हो सका।"
        );
      }
    };

    const handleResetUpi = () => {
      setUpiId("");
      setUpiName("");
      setUpiAmount("");
      setUpiNote("");
      setUpiUri("");
      setUpiQrUrl("");
      setUpiError("");
    };

    return (
      <div>
        <form onSubmit={handleGenerateUpiQr}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "UPI ID (VPA) *" : "UPI ID (VPA) *"}</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g., globaltech@okaxis"
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Payee / Shop Name *" : "प्राप्तकर्ता / दुकान का नाम *"}</label>
              <input
                type="text"
                value={upiName}
                onChange={(e) => setUpiName(e.target.value)}
                placeholder="e.g., Global Tech Tools"
              />
            </div>
          </div>

          <div className="two-col-inputs">
            <div className="form-group">
              <label>
                {lang === "en" ? "Fixed Amount in INR (Optional)" : "निर्धारित राशि ₹ में (वैकल्पिक)"}
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={upiAmount}
                onChange={(e) => setUpiAmount(e.target.value)}
                placeholder="e.g., 199"
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Transaction Note (Optional)" : "पेमेंट नोट (वैकल्पिक)"}</label>
              <input
                type="text"
                value={upiNote}
                onChange={(e) => setUpiNote(e.target.value)}
                placeholder="e.g., Order #102"
              />
            </div>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate UPI QR" : "UPI QR बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={upiUri}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetUpi}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {upiError && <p className="error-text">{upiError}</p>}

        {upiQrUrl && (
          <div className="preview-box">
            <p className="form-status" style={{ marginBottom: "10px", wordBreak: "break-all" }}>
              {upiUri}
            </p>
            <img src={upiQrUrl} alt="UPI Payment QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a href={upiQrUrl} download="upi-payment-qr.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "whatsapp-qr-generator") {
    const handleGenerateWaQr = async (e) => {
      e.preventDefault();
      setWaError("");
      setWaLink("");
      setWaQrUrl("");

      const digitsOnly = waPhone.replace(/\D/g, "");
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        setWaError(
          lang === "en"
            ? "Enter a valid phone number with country code (7 to 15 digits, e.g., 919876543210)."
            : "कंट्री कोड सहित सही फ़ोन नंबर लिखें (7 से 15 अंक, जैसे: 919876543210)।"
        );
        return;
      }

      const encodedMsg = waMessage.trim() ? `?text=${encodeURIComponent(waMessage.trim())}` : "";
      const link = `https://wa.me/${digitsOnly}${encodedMsg}`;

      try {
        const url = await QRCode.toDataURL(link, {
          width: 260,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setWaLink(link);
        setWaQrUrl(url);
      } catch {
        setWaError(
          lang === "en" ? "Could not generate WhatsApp QR." : "WhatsApp QR तैयार नहीं हो सका।"
        );
      }
    };

    const handleResetWa = () => {
      setWaPhone("");
      setWaMessage("");
      setWaLink("");
      setWaQrUrl("");
      setWaError("");
    };

    return (
      <div>
        <form onSubmit={handleGenerateWaQr}>
          <div className="form-group">
            <label>
              {lang === "en"
                ? "Phone Number with Country Code (Digits Only)"
                : "कंट्री कोड सहित फ़ोन नंबर (केवल अंक)"}
            </label>
            <input
              type="text"
              value={waPhone}
              onChange={(e) => setWaPhone(e.target.value)}
              placeholder="e.g., 919876543210"
            />
          </div>

          <div className="form-group">
            <label>
              {lang === "en" ? "Pre-filled Message (Optional)" : "पहले से भरा संदेश (वैकल्पिक)"}
            </label>
            <textarea
              rows={3}
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
              placeholder={
                lang === "en"
                  ? "Hello! I visited Global Tech Tools and would like more details."
                  : "नमस्ते! मुझे आपके उत्पाद/सेवा के बारे में जानकारी चाहिए।"
              }
            />
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate WhatsApp QR" : "WhatsApp QR बनाएं"}
            </button>
            <WorkspaceToolbar
              copyValue={waLink}
              copied={copied}
              onCopy={onCopy}
              onClear={handleResetWa}
              clearLabel={text.clearBtn}
              copyLabel={text.copyBtn}
              copiedLabel={text.copiedBtn}
            />
          </div>
        </form>

        {waError && <p className="error-text">{waError}</p>}

        {waQrUrl && (
          <div className="preview-box">
            <p className="form-status" style={{ marginBottom: "10px", wordBreak: "break-all" }}>
              <a href={waLink} target="_blank" rel="noreferrer">
                {waLink}
              </a>
            </p>
            <img src={waQrUrl} alt="WhatsApp QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a href={waQrUrl} download="whatsapp-qr.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn} (.png)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (toolId === "wifi-qr-generator") {
    const handleGenerateWifiQr = async (e) => {
      e.preventDefault();
      setWifiError("");
      if (!wifiSsid.trim()) {
        setWifiQrUrl("");
        setWifiError(
          lang === "en"
            ? "Please enter your Wi-Fi network name (SSID)."
            : "कृपया Wi-Fi का नाम (SSID) लिखें।"
        );
        return;
      }

      if (wifiSecurity !== "nopass" && !wifiPassword) {
        setWifiQrUrl("");
        setWifiError(
          lang === "en"
            ? "Please enter the Wi-Fi password or select Open (No Password)."
            : "कृपया Wi-Fi पासवर्ड लिखें या Open (बिना पासवर्ड) चुनें।"
        );
        return;
      }

      const payload = `WIFI:T:${wifiSecurity};S:${escapeWifiValue(
        wifiSsid.trim()
      )};P:${wifiSecurity === "nopass" ? "" : escapeWifiValue(wifiPassword)};H:${
        wifiHidden ? "true" : "false"
      };;`;

      try {
        const url = await QRCode.toDataURL(payload, {
          width: 260,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setWifiQrUrl(url);
      } catch {
        setWifiError(
          lang === "en" ? "Could not generate Wi-Fi QR code." : "Wi-Fi QR कोड तैयार नहीं हो सका।"
        );
      }
    };

    const handleResetWifi = () => {
      setWifiSsid("");
      setWifiPassword("");
      setWifiSecurity("WPA");
      setWifiHidden(false);
      setWifiQrUrl("");
      setWifiError("");
    };

    return (
      <div>
        <form onSubmit={handleGenerateWifiQr}>
          <div className="two-col-inputs">
            <div className="form-group">
              <label>{lang === "en" ? "Network Name (SSID)" : "Wi-Fi नाम (SSID)"}</label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="MyHomeWiFi"
              />
            </div>

            <div className="form-group">
              <label>{lang === "en" ? "Encryption / Security" : "सुरक्षा प्रकार"}</label>
              <select
                className="select-input"
                value={wifiSecurity}
                onChange={(e) => setWifiSecurity(e.target.value)}
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">
                  {lang === "en" ? "Open (No Password)" : "ओपन (बिना पासवर्ड)"}
                </option>
              </select>
            </div>
          </div>

          {wifiSecurity !== "nopass" && (
            <div className="form-group">
              <label>{lang === "en" ? "Wi-Fi Password" : "Wi-Fi पासवर्ड"}</label>
              <input
                type="text"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={wifiHidden}
                onChange={(e) => setWifiHidden(e.target.checked)}
              />
              <span>{lang === "en" ? "Hidden Wi-Fi network" : "हिडन Wi-Fi नेटवर्क"}</span>
            </label>
          </div>

          <div className="action-row">
            <button type="submit" className="submit-btn">
              {lang === "en" ? "Generate Wi-Fi QR" : "Wi-Fi QR बनाएं"}
            </button>
            <WorkspaceToolbar onClear={handleResetWifi} clearLabel={text.clearBtn} />
          </div>
        </form>

        {wifiError && <p className="error-text">{wifiError}</p>}

        {wifiQrUrl && (
          <div className="preview-box">
            <img src={wifiQrUrl} alt="Wi-Fi QR Code" />
            <div style={{ marginTop: "8px" }}>
              <a href={wifiQrUrl} download="wifi-qr-code.png" className="submit-btn inline-link">
                <Download size={15} /> {text.downloadBtn}
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleGenerateQr = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) {
      setQrError(
        lang === "en" ? "Please enter text or a URL first." : "कृपया पहले टेक्स्ट या लिंक लिखें।"
      );
      return;
    }
    try {
      const url = await QRCode.toDataURL(qrInput.trim(), {
        width: Number(qrSize) || 240,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      });
      setQrDataUrl(url);
      setQrError("");
    } catch {
      setQrError(
        lang === "en" ? "Could not generate QR code." : "QR कोड तैयार नहीं हो सका।"
      );
    }
  };

  const handleResetQr = () => {
    setQrInput("https://globaltechtools.com");
    setQrSize(240);
    setQrDataUrl("");
    setQrError("");
  };

  return (
    <div>
      <form onSubmit={handleGenerateQr}>
        <div className="form-group">
          <label>{lang === "en" ? "URL or Text" : "लिंक या टेक्स्ट"}</label>
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="https://example.com"
          />
        </div>
        <div className="form-group">
          <label>{lang === "en" ? "QR Size (px)" : "QR आकार (px)"}</label>
          <select
            className="select-input"
            value={qrSize}
            onChange={(e) => setQrSize(Number(e.target.value))}
          >
            <option value={180}>180 × 180</option>
            <option value={240}>240 × 240</option>
            <option value={320}>320 × 320</option>
          </select>
        </div>
        <div className="action-row">
          <button type="submit" className="submit-btn">
            {lang === "en" ? "Generate QR Code" : "QR कोड बनाएं"}
          </button>
          <WorkspaceToolbar onClear={handleResetQr} clearLabel={text.clearBtn} />
        </div>
      </form>
      {qrError && <p className="error-text">{qrError}</p>}
      {qrDataUrl && (
        <div className="preview-box">
          <img src={qrDataUrl} alt="Generated QR Code" />
          <div style={{ marginTop: "8px" }}>
            <a href={qrDataUrl} download="global-tech-tools-qr.png" className="submit-btn inline-link">
              <Download size={15} /> {text.downloadBtn}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}