/** Returns a link that is safe to put in href, or "" for schemes such as javascript:. */
export function safeHref(link: string): string {
  const value = link.trim();
  // Browsers drop tabs and newlines inside URLs, which would turn "/<tab>/host" into "//host".
  if (/[\u0000-\u001f]/.test(value)) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  // One leading slash only: //host and /\host both leave the site.
  if (/^\/(?![/\\])/.test(value) || value.startsWith("#")) return value;
  return "";
}

/** Asks the image host for a resized version when it supports that. */
export function sizedImage(src: string, width: number): string {
  try {
    const url = new URL(src);
    if (url.hostname === "images.ctfassets.net") {
      url.searchParams.set("fm", "webp");
      url.searchParams.set("w", String(width));
      url.searchParams.set("q", "75");
    } else if (url.hostname === "images.unsplash.com") {
      url.searchParams.set("w", String(width));
    }
    return url.toString();
  } catch {
    return src;
  }
}
