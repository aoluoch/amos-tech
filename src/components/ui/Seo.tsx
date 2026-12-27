import { useEffect } from "react";
import { usePage } from "../../content/ContentProvider";

export function Seo({ title, description, noindex = false }: { title: string; description: string; noindex?: boolean }) {
  const { brandName } = usePage("site");

  useEffect(() => {
    document.title = title ? `${title} | ${brandName}` : brandName;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [brandName, description, title]);

  useEffect(() => {
    if (!noindex) return;
    const tag = document.createElement("meta");
    tag.name = "robots";
    tag.content = "noindex";
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [noindex]);

  return null;
}
