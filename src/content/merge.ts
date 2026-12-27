export type Json = string | Json[] | { [key: string]: Json };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Lays saved content over the defaults. Missing or wrongly typed values keep the default. */
export function mergeContent<T>(fallback: T, saved: unknown): T {
  if (Array.isArray(fallback)) {
    if (!Array.isArray(saved)) return fallback;
    const template = blankLike(fallback[0] as Json);
    return saved
      .filter((item) => (typeof template === "string" ? typeof item === "string" : isObject(item)))
      .map((item) => mergeContent(template, item)) as T;
  }
  if (isObject(fallback)) {
    if (!isObject(saved)) return fallback;
    return Object.fromEntries(
      Object.entries(fallback).map(([key, value]) => [key, mergeContent(value, saved[key])])
    ) as T;
  }
  return typeof saved === typeof fallback ? (saved as T) : fallback;
}

/** An empty copy of a list item, used when an admin adds a new one. */
export function blankLike(value: Json): Json {
  if (typeof value === "string") return "";
  if (Array.isArray(value)) return value.slice(0, 1).map(blankLike);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, blankLike(item)]));
}

/** Drops blank lines from string lists before saving. */
export function cleanContent<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .map(cleanContent)
      .filter((item) => typeof item !== "string" || item.trim() !== "") as T;
  }
  if (isObject(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanContent(item)])) as T;
  }
  return value;
}
