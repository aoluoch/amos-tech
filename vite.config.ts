import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

/** Adds a Content-Security-Policy to the built page. Skipped in dev, where Vite needs inline scripts. */
function contentSecurityPolicy(supabaseUrl: string): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://images.ctfassets.net https://images.unsplash.com",
    `connect-src 'self' ${supabaseUrl} ${supabaseUrl.replace(/^http/, "ws")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join("; ");
  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: policy }, injectTo: "head-prepend" }
    ]
  };
}

export default defineConfig(({ mode }) => {
  const { VITE_SUPABASE_URL } = loadEnv(mode, process.cwd());
  if (!VITE_SUPABASE_URL) throw new Error("Set VITE_SUPABASE_URL in .env");
  return { plugins: [react(), contentSecurityPolicy(VITE_SUPABASE_URL)] };
});
