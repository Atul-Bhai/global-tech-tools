import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Music, RotateCcw, SearchCheck, Sparkles, Volume2 } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

function audioBufferToWavBlob(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}

export default function SeoMediaAiWorkspaces({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();
  const category = String(tool?.category || "").toLowerCase();

  const isAiTool = category.includes("ai") || toolId.includes("ai");
  const isMediaTool =
    !isAiTool &&
    (category.includes("media") ||
      toolId.includes("audio") ||
      toolId.includes("youtube") ||
      toolId.includes("video") ||
      toolId.includes("bpm"));

  // SEO state
  const [pageTitle, setPageTitle] = useState("Global Tech Tools — Free Online Utilities");
  const [pageUrl, setPageUrl] = useState("https://global.techtoolss.workers.dev/tools");
  const [metaDesc, setMetaDesc] = useState(
    "Fast, free browser tools for text, developer data, calculators, images, PDFs, QR codes, and SEO."
  );
  const [keywords, setKeywords] = useState("online tools, free utilities, seo helper, text tools");

  // AI state
  const [promptGoal, setPromptGoal] = useState("");
  const [promptContext, setPromptContext] = useState("");
  const [promptTone, setPromptTone] = useState("clear & practical");
  const [generatedBlock, setGeneratedBlock] = useState("");

  // Media state
  const audioInputRef = useRef(null);
  const [audioFileName, setAudioFileName] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [durationSec, setDurationSec] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(15);
  const [bitrateKbps, setBitrateKbps] = useState(192);
  const [trimmedWavUrl, setTrimmedWavUrl] = useState("");
  const [ytTitle, setYtTitle] = useState("Global Tech Tools — Free Browser Utilities");
  const [ytDuration, setYtDuration] = useState("08:24");
  const [tapTimes, setTapTimes] = useState([]);

  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (trimmedWavUrl) URL.revokeObjectURL(trimmedWavUrl);
    };
  }, [audioUrl, trimmedWavUrl]);

  const metaSnippet = useMemo(() => {
    const cleanTitle = pageTitle.replace(/"/g, "&quot;");
    const cleanDesc = metaDesc.replace(/"/g, "&quot;");
    const cleanUrl = pageUrl.replace(/"/g, "&quot;");
    return [
      `<title>${cleanTitle}</title>`,
      `<meta name="description" content="${cleanDesc}" />`,
      `<meta name="keywords" content="${keywords.replace(/"/g, "&quot;")}" />`,
      `<link rel="canonical" href="${cleanUrl}" />`,
      `<meta property="og:title" content="${cleanTitle}" />`,
      `<meta property="og:description" content="${cleanDesc}" />`,
      `<meta property="og:url" content="${cleanUrl}" />`,
    ].join("\n");
  }, [pageTitle, pageUrl, metaDesc, keywords]);

  const estimatedSizeMb = useMemo(() => {
    const span = Math.max(0, Number(trimEnd) - Number(trimStart));
    return ((span * 1000 * Number(bitrateKbps || 192)) / 8 / (1024 * 1024)).toFixed(2);
  }, [trimStart, trimEnd, bitrateKbps]);

  const bpmValue = useMemo(() => {
    if (tapTimes.length < 2) return 0;
    const intervals = [];
    for (let i = 1; i < tapTimes.length; i += 1) {
      intervals.push(tapTimes[i] - tapTimes[i - 1]);
    }
    const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return avgMs > 0 ? Math.round(60000 / avgMs) : 0;
  }, [tapTimes]);

  const handleAudioSelect = async (e) => {
    const file = e.target.files?.[0];
    setErrorMsg("");
    setStatusMsg("");
    if (!file) return;

    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (trimmedWavUrl) URL.revokeObjectURL(trimmedWavUrl);
    setTrimmedWavUrl("");

    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioFileName(file.name.replace(/\.[^/.]+$/, "") || "audio");

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const buf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf);
      setDurationSec(decoded.duration);
      setTrimStart(0);
      setTrimEnd(Number(decoded.duration.toFixed(1)));
      await ctx.close();
      setStatusMsg(
        isHi
          ? `ऑडियो लोड हो गया (${decoded.duration.toFixed(1)}s).`
          : `Audio loaded (${decoded.duration.toFixed(1)}s).`
      );
    } catch {
      setStatusMsg(isHi ? "ऑडियो फ़ाइल चयनित की गई।" : "Audio file selected.");
    }
  };

  const handleTrimAudio = async () => {
    setErrorMsg("");
    setStatusMsg("");
    if (!audioUrl) {
      setErrorMsg(isHi ? "कृपया पहले ऑडियो फ़ाइल चुनें।" : "Please select an audio file first.");
      return;
    }

    const start = Math.max(0, Number(trimStart) || 0);
    const end = Math.max(start + 0.5, Number(trimEnd) || start + 1);

    try {
      const res = await fetch(audioUrl);
      const rawBuf = await res.arrayBuffer();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(rawBuf);

      const sSample = Math.min(decoded.length - 1, Math.floor(start * decoded.sampleRate));
      const eSample = Math.min(decoded.length, Math.floor(end * decoded.sampleRate));
      const frameCount = Math.max(1, eSample - sSample);

      const outBuf = ctx.createBuffer(decoded.numberOfChannels, frameCount, decoded.sampleRate);
      for (let ch = 0; ch < decoded.numberOfChannels; ch += 1) {
        const srcData = decoded.getChannelData(ch).subarray(sSample, eSample);
        outBuf.copyToChannel(srcData, ch, 0);
      }

      const wavBlob = audioBufferToWavBlob(outBuf);
      if (trimmedWavUrl) URL.revokeObjectURL(trimmedWavUrl);
      const wavUrl = URL.createObjectURL(wavBlob);
      setTrimmedWavUrl(wavUrl);
      await ctx.close();
      setStatusMsg(isHi ? "WAV क्लिप तैयार है।" : "Trimmed WAV ready to download.");
    } catch {
      setErrorMsg(
        isHi
          ? "यह ऑडियो फ़ॉर्मेट ब्राउज़र में डिकोड नहीं हो सका।"
          : "Could not decode this audio format in browser."
      );
    }
  };

  const handleTapTempo = () => {
    const now = Date.now();
    setTapTimes((prev) => {
      const next = prev.length && now - prev[prev.length - 1] > 3000 ? [now] : [...prev, now];
      return next.slice(-12);
    });
  };

  const handleBuildPrompt = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!promptGoal.trim()) {
      setErrorMsg(
        isHi ? "कृपया अपना मुख्य उद्देश्य या विषय लिखें।" : "Please enter your main task or topic."
      );
      return;
    }

    const structured = [
      `Goal: ${promptGoal.trim()}`,
      promptContext.trim() ? `Context: ${promptContext.trim()}` : null,
      `Tone & Style: ${promptTone}`,
      `Output Requirements: Provide accurate, structured, and actionable steps without filler.`,
    ]
      .filter(Boolean)
      .join("\n\n");

    setGeneratedBlock(structured);
    setStatusMsg(isHi ? "स्ट्रक्चर्ड प्रॉम्प्ट तैयार हो गया।" : "Structured prompt generated.");
  };

  const handleSeoCheck = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!pageTitle.trim() || !metaDesc.trim()) {
      setErrorMsg(
        isHi ? "कृपया SEO टाइटल और मेटा डिस्क्रिप्शन भरें।" : "Please provide both SEO title and meta description."
      );
      return;
    }
    setStatusMsg(
      isHi
        ? `टाइटल: ${pageTitle.length} अक्षर | डिस्क्रिप्शन: ${metaDesc.length} अक्षर`
        : `Title: ${pageTitle.length} chars | Description: ${metaDesc.length} chars`
    );
  };

  const handleReset = () => {
    setPageTitle("Global Tech Tools — Free Online Utilities");
    setPageUrl("https://global.techtoolss.workers.dev/tools");
    setMetaDesc(
      "Fast, free browser tools for text, developer data, calculators, images, PDFs, QR codes, and SEO."
    );
    setKeywords("online tools, free utilities, seo helper, text tools");
    setPromptGoal("");
    setPromptContext("");
    setGeneratedBlock("");
    setTapTimes([]);
    setErrorMsg("");
    setStatusMsg("");
    if (audioInputRef.current) audioInputRef.current.value = "";
  };

  if (isMediaTool) {
    return (
      <div>
        <div className="two-col-inputs">
          <div className="form-group">
            <label htmlFor="media-audio-input">
              <Volume2 size={15} className="inline-icon" />{" "}
              <span>{isHi ? "ऑडियो फ़ाइल चुनें" : "Choose Audio File"}</span>
            </label>
            <input
              ref={audioInputRef}
              id="media-audio-input"
              type="file"
              accept="audio/*"
              onChange={handleAudioSelect}
            />
          </div>

          <div className="form-group">
            <label htmlFor="media-bitrate">
              {isHi ? "अनुमानित बिटरेट (kbps)" : "Estimated Bitrate (kbps)"}
            </label>
            <select
              id="media-bitrate"
              className="select-input"
              value={bitrateKbps}
              onChange={(e) => setBitrateKbps(Number(e.target.value))}
            >
              <option value={128}>128 kbps</option>
              <option value={192}>192 kbps</option>
              <option value={256}>256 kbps</option>
              <option value={320}>320 kbps</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="media-start">{isHi ? "शुरू (सेकंड)" : "Start (sec)"}</label>
            <input
              id="media-start"
              type="number"
              min={0}
              step="0.5"
              value={trimStart}
              onChange={(e) => setTrimStart(Number(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="media-end">
              {isHi ? `अंत (सेकंड)${durationSec ? ` • कुल ${durationSec.toFixed(1)}s` : ""}` : `End (sec)${durationSec ? ` • Total ${durationSec.toFixed(1)}s` : ""}`}
            </label>
            <input
              id="media-end"
              type="number"
              min={0.5}
              step="0.5"
              value={trimEnd}
              onChange={(e) => setTrimEnd(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom: "14px" }}>
          <div className="stat-box">
            <strong>{estimatedSizeMb} MB</strong>
            <span>{isHi ? "अनुमानित आकार" : "Estimated Size"}</span>
          </div>
          <div className="stat-box">
            <strong>{bpmValue || "--"} BPM</strong>
            <span>{isHi ? "टैप टेम्पो" : "Tap Tempo"}</span>
          </div>
        </div>

        <div className="action-row" style={{ marginBottom: "14px" }}>
          <button type="button" className="submit-btn" onClick={handleTrimAudio}>
            <Volume2 size={15} />
            <span>{isHi ? "WAV ट्रिम करें" : "Trim to WAV"}</span>
          </button>
          <button type="button" className="clear-btn" onClick={handleTapTempo}>
            <Music size={15} />
            <span>{isHi ? "BPM टैप करें" : "Tap BPM"}</span>
          </button>
          {trimmedWavUrl && (
            <a
              href={trimmedWavUrl}
              download={`${audioFileName || "trimmed"}-clip.wav`}
              className="clear-btn inline-link"
            >
              <Download size={15} />
              <span>{isHi ? "WAV डाउनलोड" : "Download WAV"}</span>
            </a>
          )}
          <button type="button" className="clear-btn" onClick={handleReset}>
            <RotateCcw size={15} />
            <span>{isHi ? "रीसेट" : "Reset"}</span>
          </button>
        </div>

        {audioUrl && (
          <div className="preview-box">
            <div className="blog-meta">{isHi ? "ऑडियो प्रिव्यू" : "Audio Preview"}</div>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
          </div>
        )}

        <div className="two-col-inputs" style={{ marginTop: "14px" }}>
          <div className="form-group">
            <label htmlFor="yt-title">{isHi ? "वीडियो / थंबनेल शीर्षक" : "Video / Thumbnail Title"}</label>
            <input
              id="yt-title"
              type="text"
              value={ytTitle}
              onChange={(e) => setYtTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="yt-dur">{isHi ? "अवधि बैज" : "Duration Badge"}</label>
            <input
              id="yt-dur"
              type="text"
              value={ytDuration}
              onChange={(e) => setYtDuration(e.target.value)}
            />
          </div>
        </div>

        <div className="serp-preview">
          <div className="blog-meta">{isHi ? "थंबनेल / 9:16 सेफ़-ज़ोन प्रिव्यू" : "Thumbnail & Safe-Zone Preview"}</div>
          <div className="serp-title">{ytTitle}</div>
          <div className="serp-url">{isHi ? `अवधि: ${ytDuration}` : `Duration: ${ytDuration}`}</div>
        </div>

        {errorMsg && <div className="error-text" role="alert">{errorMsg}</div>}
        {statusMsg && <div className="form-status" role="status">{statusMsg}</div>}
      </div>
    );
  }

  if (isAiTool) {
    return (
      <div>
        <form onSubmit={handleBuildPrompt}>
          <div className="form-group">
            <label htmlFor="ai-goal-input">
              {isHi ? "मुख्य कार्य / विषय" : "Main Task or Topic"}
            </label>
            <input
              id="ai-goal-input"
              type="text"
              value={promptGoal}
              onChange={(e) => {
                setPromptGoal(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder={
                isHi
                  ? "जैसे: SQL query को आसान भाषा में समझाएं"
                  : "e.g. Explain how REST API pagination works"
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="ai-context-input">
              {isHi ? "अतिरिक्त संदर्भ (वैकल्पिक)" : "Additional Context (Optional)"}
            </label>
            <textarea
              id="ai-context-input"
              rows={3}
              value={promptContext}
              onChange={(e) => setPromptContext(e.target.value)}
              placeholder={
                isHi
                  ? "लक्ष्य दर्शक, फ़ॉर्मेट या सीमाएं लिखें..."
                  : "Audience, format, or constraints..."
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="ai-tone-input">{isHi ? "टोन / शैली" : "Tone & Style"}</label>
            <input
              id="ai-tone-input"
              type="text"
              value={promptTone}
              onChange={(e) => setPromptTone(e.target.value)}
            />
          </div>

          <button type="submit" className="submit-btn">
            <Sparkles size={15} />
            <span>{isHi ? "प्रॉम्प्ट बनाएं" : "Build Prompt"}</span>
          </button>
        </form>

        {generatedBlock && (
          <div style={{ marginTop: "16px" }}>
            <div className="blog-meta">{isHi ? "तैयार प्रॉम्प्ट" : "Generated Prompt"}</div>
            <pre className="code-output">
              <code>{generatedBlock}</code>
            </pre>
          </div>
        )}

        <WorkspaceToolbar
          lang={lang}
          copyTextValue={generatedBlock}
          downloadName={`${tool?.id || "prompt"}.txt`}
          onReset={handleReset}
        />

        {errorMsg && <div className="error-text" role="alert">{errorMsg}</div>}
        {statusMsg && <div className="form-status" role="status">{statusMsg}</div>}
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={handleSeoCheck}>
        <div className="two-col-inputs">
          <div className="form-group">
            <label htmlFor="seo-title-input">
              {isHi ? `SEO टाइटल (${pageTitle.length} अक्षर)` : `SEO Title (${pageTitle.length} chars)`}
            </label>
            <input
              id="seo-title-input"
              type="text"
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="seo-url-input">{isHi ? "कैनोनिकल URL" : "Canonical URL"}</label>
            <input
              id="seo-url-input"
              type="url"
              value={pageUrl}
              onChange={(e) => setPageUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="seo-desc-input">
            {isHi
              ? `मेटा डिस्क्रिप्शन (${metaDesc.length} अक्षर)`
              : `Meta Description (${metaDesc.length} chars)`}
          </label>
          <textarea
            id="seo-desc-input"
            rows={3}
            value={metaDesc}
            onChange={(e) => setMetaDesc(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="seo-kw-input">{isHi ? "कीवर्ड्स (कॉमा से अलग)" : "Keywords (Comma-separated)"}</label>
          <input
            id="seo-kw-input"
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
        </div>

        <button type="submit" className="submit-btn">
          <SearchCheck size={15} />
          <span>{isHi ? "मेटा टैग जांचें व अपडेट करें" : "Update & Check Meta Tags"}</span>
        </button>
      </form>

      <div className="serp-preview">
        <div className="blog-meta">{isHi ? "सर्च प्रिव्यू (SERP)" : "Search Snippet Preview"}</div>
        <div className="serp-url">{pageUrl}</div>
        <div className="serp-title">{pageTitle || "Page Title"}</div>
        <div className="serp-desc">{metaDesc || "Meta description preview..."}</div>
      </div>

      <div style={{ marginTop: "16px" }}>
        <div className="blog-meta">{isHi ? "HTML मेटा टैग्स" : "Generated HTML Meta Tags"}</div>
        <pre className="code-output">
          <code>{metaSnippet}</code>
        </pre>
      </div>

      <WorkspaceToolbar
        lang={lang}
        copyTextValue={metaSnippet}
        downloadName={`${tool?.id || "meta-tags"}.html`}
        downloadMime="text/html;charset=utf-8"
        onReset={handleReset}
      />

      {errorMsg && <div className="error-text" role="alert">{errorMsg}</div>}
      {statusMsg && <div className="form-status" role="status">{statusMsg}</div>}
    </div>
  );
}