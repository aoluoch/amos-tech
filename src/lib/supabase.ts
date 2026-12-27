import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !publishableKey) {
  throw new Error("Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env");
}

export const supabase = createClient(supabaseUrl, publishableKey, {
  auth: {
    // Admin sessions end with the tab instead of staying on the device.
    storage: window.sessionStorage,
    detectSessionInUrl: false
  }
});
