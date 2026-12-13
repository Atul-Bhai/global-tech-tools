import { CategoryIcon } from "./CategoryIcon";

export default function ToolIcon({ tool, size = 18, className = "" }) {
  const label = `${tool?.id || ""} ${tool?.category || ""} ${tool?.name?.en || ""}`;
  return <CategoryIcon category={label} size={size} className={className} />;
}