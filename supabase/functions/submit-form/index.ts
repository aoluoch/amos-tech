import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { validateSubmission } from "./validate.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store"
};
const MAX_BODY_BYTES = 40_000;
const secretKey = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!).default as string;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });

const reply = (status: number, body: unknown) => Response.json(body, { status, headers });

async function hashIp(ip: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secretKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function readBody(req: Request) {
  // Count bytes while reading; Content-Length can be absent or wrong.
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return new TextDecoder().decode(await new Blob(chunks as BlobPart[]).arrayBuffer());
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });

  try {
    const text = await readBody(req);
    if (text === null) return reply(413, { error: "Your message is too long." });

    let body: { kind?: unknown; data?: unknown; website?: unknown } | null;
    try {
      body = JSON.parse(text);
    } catch {
      return reply(400, { error: "Invalid submission." });
    }

    // Honeypot: people never see this field, so a value means a bot. Pretend it worked.
    if (body?.website) return reply(200, { ok: true });

    const result = validateSubmission(body?.kind, body?.data);
    if (!result.ok) return reply(400, { error: result.error });

    const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const { data: allowed, error: limitError } = await admin.rpc("allow_form_submission", { p_ip_hash: await hashIp(ip) });
    if (limitError) throw limitError;
    if (!allowed) return reply(429, { error: "Too many messages. Please try again in a few minutes." });

    const { error } = await admin.from(result.table).insert(result.row);
    if (error) throw error;
    return reply(200, { ok: true });
  } catch (error) {
    console.error("submit-form failed", (error as { message?: string })?.message);
    return reply(500, { error: "We could not send your message. Please try again." });
  }
});
