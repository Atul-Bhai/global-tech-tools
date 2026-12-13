import { useMemo, useState } from "react";
import { SearchCheck, Sparkles } from "lucide-react";
import WorkspaceToolbar from "./shared/WorkspaceToolbar";

export default function SeoMediaAiWorkspaces({ tool, lang = "en" }) {
  const isHi = lang === "hi";
  const toolId = String(tool?.id || "").toLowerCase();
  const isAiTool =
    String(tool?.category || "").toLowerCase().includes("ai") || toolId.includes("ai");

  const [pageTitle, setPageTitle] = useState("Global Tech Tools — Free Online Utilities");
  const [pageUrl, setPageUrl] = useState("https://globaltechtools.example/tools");
  const [metaDesc, setMetaDesc] = useState(
    "Fast, free browser tools for text, developer data, calculators, images, PDFs, QR codes, and SEO."
  );
  const [keywords, setKeywords] = useState("online tools, free utilities, seo helper, text tools");

  const [promptGoal, setPromptGoal] = useState("");
  const [promptContext, setPromptContext] = useState("");
  const [promptTone, setPromptTone] = useState("clear & practical");
  const [generatedBlock, setGeneratedBlock] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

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

  const handleBuildPrompt = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!promptGoal.trim()) {
      setErrorMsg(
        isHi
          ? "कृपया अपना मुख्य उद्देश्य या विषय लिखें।"
          : "Please enter your main task or topic."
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
    setStatusMsg(
      isHi ? "स्ट्रक्चर्ड प्रॉम्प्ट तैयार हो गया।" : "Structured prompt generated."
    );
  };

  const handleSeoCheck = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (!pageTitle.trim() || !metaDesc.trim()) {
      setErrorMsg(
        isHi
          ? "कृपया SEO टाइटल और मेटा डिस्क्रिप्शन भरें।"
          : "Please provide both SEO title and meta description."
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
    setPageUrl("https://globaltechtools.example/tools");
    setMetaDesc(
      "Fast, free browser tools for text, developer data, calculators, images, PDFs, QR codes, and SEO."
    );
    setKeywords("online tools, free utilities, seo helper, text tools");
    setPromptGoal("");
    setPromptContext("");
    setGeneratedBlock("");
    setErrorMsg("");
    setStatusMsg("");
  };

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