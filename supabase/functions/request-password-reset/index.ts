import { createClient } from "npm:@supabase/supabase-js@2.121.0";

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store"
};
const secretKey = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!).default as string;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });

const reply = (status: number, body: unknown) => Response.json(body, { status, headers });

async function hashIp(ip: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secretKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(`reset:${ip}`));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sendIfAdmin(email: string, origin: string | null) {
  const { data: allowed, error } = await admin.rpc("is_admin_email", { p_email: email });
  if (error) throw error;
  if (!allowed) return;
  // Supabase only honours addresses on the project's redirect allow list, so a forged Origin is ignored.
  const { error: sendError } = await admin.auth.resetPasswordForEmail(email, {
    redirectTo: origin ? `${origin}/admin/reset-password` : undefined
  });
  if (sendError) throw sendError;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });
  if (Number(req.headers.get("content-length") ?? 0) > 2000) return reply(413, { error: "Invalid request." });

  const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(400, { error: "Please enter a valid email address." });
  }

  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const { data: allowed, error } = await admin.rpc("allow_form_submission", { p_ip_hash: await hashIp(ip) });
  if (error) {
    console.error("rate limit check failed", error.message);
    return reply(500, { error: "Something went wrong. Please try again." });
  }
  if (!allowed) return reply(429, { error: "Too many requests. Please try again in a few minutes." });

  // Runs after the reply: neither the answer nor its timing shows whether the address is an admin.
  EdgeRuntime.waitUntil(
    sendIfAdmin(email, req.headers.get("origin")).catch((err) => console.error("password reset failed", err?.message))
  );
  return reply(200, { ok: true });
});
