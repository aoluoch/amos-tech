// Public read-only proxy: keeps the Contentful token on the server.
const TYPES: Record<string, string> = {
  service: "",
  blogPost: "-fields.publishedAt",
  event: "",
  project: ""
};
const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; body: string }>();

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Content-Type": "application/json",
  "X-Content-Type-Options": "nosniff"
};

function fail(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { ...headers, "Cache-Control": "no-store" }
  });
}

function ok(body: string) {
  return new Response(body, { headers: { ...headers, "Cache-Control": "public, max-age=60" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "GET") return fail(405, "Method not allowed");

  const type = new URL(req.url).searchParams.get("type") ?? "";
  if (!Object.hasOwn(TYPES, type)) return fail(400, "Unknown content type");

  const cached = cache.get(type);
  if (cached && Date.now() - cached.at < CACHE_MS) return ok(cached.body);

  const space = Deno.env.get("CONTENTFUL_SPACE_ID");
  const token = Deno.env.get("CONTENTFUL_DELIVERY_TOKEN");
  const environment = Deno.env.get("CONTENTFUL_ENVIRONMENT") || "master";
  if (!space || !token) {
    console.error("Contentful secrets are not set");
    return fail(503, "Content is unavailable");
  }

  const url = new URL(`https://cdn.contentful.com/spaces/${space}/environments/${environment}/entries`);
  url.searchParams.set("content_type", type);
  url.searchParams.set("limit", "100");
  if (TYPES[type]) url.searchParams.set("order", TYPES[type]);

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error(`Contentful responded ${response.status}`);
    const json = await response.json();
    const items = (json.items ?? []).map((item: { fields?: unknown }) => item.fields).filter(Boolean);
    const body = JSON.stringify({ items });
    cache.set(type, { at: Date.now(), body });
    return ok(body);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Contentful request failed");
    // Stale content beats an empty page while Contentful is down.
    return cached ? ok(cached.body) : fail(502, "Content is unavailable");
  }
});
