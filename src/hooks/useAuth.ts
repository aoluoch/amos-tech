import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const INACTIVITY_LIMIT_MS = 3 * 60 * 1000;
const ACTIVITY_EVENTS = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"] as const;

/** Ends the session here even when the server cannot be reached. */
async function endSession() {
  const { error } = await supabase.auth.signOut();
  if (error) window.sessionStorage.clear();
}

/** The database decides who is an admin; row level security enforces the same rule on every request. */
async function isAdmin() {
  const { data, error } = await supabase.rpc("is_admin");
  if (error) throw error;
  return data === true;
}

export function useAuth() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        if (await isAdmin()) {
          if (active) setEmail(data.session.user.email ?? "Admin");
        } else {
          await endSession();
        }
      } catch {
        // Stay signed out if the check itself fails.
      } finally {
        if (active) setLoading(false);
      }
    }
    void restore();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setEmail(null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (address: string, password: string) => {
    setTimedOut(false);
    const { data, error } = await supabase.auth.signInWithPassword({ email: address.trim(), password });
    if (error) {
      throw new Error(
        error.status === 429 ? "Too many attempts. Please wait a few minutes and try again." : "Invalid email or password."
      );
    }
    let allowed = false;
    try {
      allowed = await isAdmin();
    } finally {
      if (!allowed) await endSession();
    }
    // Same message as a wrong password, so accounts cannot be probed.
    if (!allowed) throw new Error("Invalid email or password.");
    setEmail(data.user.email ?? "Admin");
  }, []);

  const logout = useCallback(async () => {
    await endSession();
    setEmail(null);
  }, []);

  useEffect(() => {
    if (!email) return;
    let last = Date.now();
    let expired = false;
    const check = () => {
      if (expired || Date.now() - last < INACTIVITY_LIMIT_MS) return;
      expired = true;
      setTimedOut(true);
      void logout();
    };
    // Check first: after the computer wakes, the first movement must not extend the session.
    const onActivity = () => {
      check();
      last = Date.now();
    };
    const timer = window.setInterval(check, 5000);
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    return () => {
      window.clearInterval(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity));
    };
  }, [email, logout]);

  return { email, loading, timedOut, login, logout };
}
