import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/admin/AuthCard";
import { TextField } from "../components/ui/Field";
import { FormError } from "../components/ui/FormFeedback";
import { Seo } from "../components/ui/Seo";
import { postJson } from "../lib/forms";
import { readRecoveryLink, type RecoveryLink } from "../lib/recovery";
import { supabase } from "../lib/supabase";

const MIN_PASSWORD = 12;
const EXPIRED = "This link has expired or was already used. Please request a new one.";
const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await postJson("request-password-reset", { email: email.trim() });
      setState("sent");
    } catch (err) {
      setError(messageOf(err));
      setState("idle");
    }
  }

  return (
    <AuthCard title="Reset your password" onSubmit={onSubmit}>
      <Seo title="Reset password" description="Admin password reset" noindex />
      {state === "sent" ? (
        <p role="status" className="leading-relaxed">
          If that address belongs to an administrator, a reset link is on its way. It can take a few minutes, so check your
          spam folder too.
        </p>
      ) : (
        <>
          <p className="leading-relaxed text-steel">Enter your admin email and we will send you a link to choose a new password.</p>
          <TextField
            label="Email"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FormError message={error} />
          <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending..." : "Send reset link"}
          </button>
        </>
      )}
      <Link className="text-link justify-self-start" to="/admin">
        Back to sign in
      </Link>
    </AuthCard>
  );
}

async function openLink(link: RecoveryLink) {
  if (link.kind === "invalid") throw new Error(EXPIRED);
  const { error } =
    link.kind === "token"
      ? await supabase.auth.verifyOtp({ token_hash: link.tokenHash, type: link.type })
      : await supabase.auth.setSession({ access_token: link.accessToken, refresh_token: link.refreshToken });
  if (!error) return;
  throw new Error(error.status && error.status < 500 ? EXPIRED : "We could not reach the server. Please try again.");
}

export function ResetPassword() {
  const [link] = useState(() => readRecoveryLink(window.location.hash));
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState(link.kind === "invalid" ? EXPIRED : "");
  // The link works once, so a retry after a rejected password must not open it again.
  const opened = useRef(false);
  const unusable = error === EXPIRED;

  // Keep the one-time token out of the address bar and browser history.
  useEffect(() => {
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password !== repeat) {
      setError("The two passwords do not match.");
      return;
    }
    setError("");
    setState("saving");
    try {
      if (!opened.current) {
        await openLink(link);
        opened.current = true;
      }
      const { data: isAdmin, error: checkError } = await supabase.rpc("is_admin");
      if (checkError) throw new Error("We could not reach the server. Please try again.");
      if (isAdmin !== true) {
        await supabase.auth.signOut();
        throw new Error(EXPIRED);
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        throw new Error(
          updateError.code === "same_password"
            ? "Choose a password you have not used here before."
            : updateError.code === "weak_password"
              ? "That password is too easy to guess. Try a longer one."
              : "The password could not be changed. Please try again."
        );
      }
      // Ends every session, including any an intruder might hold.
      const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
      if (signOutError) window.sessionStorage.clear();
      setState("done");
    } catch (err) {
      setError(messageOf(err));
      setState("idle");
    }
  }

  return (
    <AuthCard title={state === "done" ? "Password changed" : "Choose a new password"} onSubmit={onSubmit}>
      <Seo title="Choose a new password" description="Admin password reset" noindex />
      {state === "done" ? (
        <>
          <p role="status" className="leading-relaxed">
            You have been signed out everywhere. Sign in with your new password.
          </p>
          <Link className="btn btn-primary" to="/admin">
            Sign in
          </Link>
        </>
      ) : unusable ? (
        <>
          <FormError message={error} />
          <Link className="btn btn-primary" to="/admin/forgot-password">
            Request a new link
          </Link>
        </>
      ) : (
        <>
          <p className="leading-relaxed text-steel">Use at least {MIN_PASSWORD} characters. Three or four random words work well.</p>
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD}
            maxLength={72}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <TextField
            label="Repeat new password"
            type="password"
            autoComplete="new-password"
            maxLength={72}
            required
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
          />
          <FormError message={error} />
          <button className="btn btn-primary" type="submit" disabled={state === "saving"}>
            {state === "saving" ? "Saving..." : "Change password"}
          </button>
        </>
      )}
    </AuthCard>
  );
}
