import SeoMediaAiWorkspaces from "./SeoMediaAiWorkspaces";

export default function AiToolsWorkspace({ tool, lang = "en" }) {
  return (
    <SeoMediaAiWorkspaces
      tool={{ ...tool, category: "ai" }}
      lang={lang}
    />
  );
}