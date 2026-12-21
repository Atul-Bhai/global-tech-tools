import SeoMediaAiWorkspaces from "./SeoMediaAiWorkspaces";

export default function MediaToolsWorkspace({ tool, lang = "en" }) {
  return (
    <SeoMediaAiWorkspaces
      tool={{ ...tool, category: "media" }}
      lang={lang}
    />
  );
}