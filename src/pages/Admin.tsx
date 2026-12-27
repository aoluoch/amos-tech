import { Inbox, LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthCard } from "../components/admin/AuthCard";
import { AdminMessages } from "../components/admin/AdminMessages";
import { PageEditor } from "../components/admin/PageEditor";
import { TextField } from "../components/ui/Field";
import { FormError } from "../components/ui/FormFeedback";
import { Seo } from "../components/ui/Seo";
import { ListState, PageSkeleton } from "../components/ui/States";
import { useSiteContent } from "../content/ContentProvider";
import { pageKeys, type PageKey } from "../content/defaults";
import { useAuth } from "../hooks/useAuth";

const pages: Record<PageKey, { title: string; path: string }> = {
  site: { title: "Menu, footer and contact", path: "/" },
  home: { title: "Home", path: "/" },
  about: { title: "About", path: "/about" },
  services: { title: "Services", path: "/services" },
  projects: { title: "Projects", path: "/projects" },
  blog: { title: "Blog", path: "/blog" },
  events: { title: "Events", path: "/events" },
  technologies: { title: "Technologies", path: "/technologies" },
  contact: { title: "Contact", path: "/contact" },
  quote: { title: "Request a quote", path: "/request-quote" },
  notFound: { title: "Page not found", path: "/page-not-found" }
};

export function Admin() {
  const auth = useAuth();
  return (
    <>
      <Seo title="Admin" description="Site administration" noindex />
      {auth.loading ? (
        <PageSkeleton />
      ) : auth.email ? (
        <Workspace email={auth.email} onLogout={auth.logout} />
      ) : (
        <LoginPanel login={auth.login} timedOut={auth.timedOut} />
      )}
    </>
  );
}

function LoginPanel({ login, timedOut }: { login: (email: string, password: string) => Promise<void>; timedOut: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in is unavailable. Please try again.");
      setPassword("");
      setSubmitting(false);
    }
  }

  return (
    <AuthCard title="Admin sign in" onSubmit={onSubmit}>
        {timedOut ? (
          <p className="rounded-md bg-mist px-4 py-3" role="status">
            You were signed out after 3 minutes without activity.
          </p>
        ) : null}
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <FormError message={error} />
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>
        <div className="flex flex-wrap justify-between gap-x-6">
          <Link className="text-link" to="/admin/forgot-password">
            Forgot password?
          </Link>
          <Link className="text-link" to="/">
            Back to the website
          </Link>
        </div>
    </AuthCard>
  );
}

function Workspace({ email, onLogout }: { email: string; onLogout: () => Promise<void> }) {
  const { status, reload } = useSiteContent();
  const [params, setParams] = useSearchParams();
  const view = params.get("view");
  const pageKey = pageKeys.find((key) => key === view);
  const navClass =
    "flex min-h-11 w-full items-center gap-2 whitespace-nowrap rounded-md px-3 text-left text-white/75 hover:bg-white/10 hover:text-white aria-[current=page]:bg-teal aria-[current=page]:font-medium aria-[current=page]:text-ink";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="on-dark flex flex-col bg-ink text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-auto">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <Link to="/" className="flex items-center gap-3 font-semibold">
            <img src="/logo-mark.png" alt="" width={36} height={36} className="rounded" />
            ATS admin
          </Link>
          <button className="btn btn-ghost px-3 text-white hover:bg-white/10 lg:hidden" type="button" onClick={() => void onLogout()}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
        <nav aria-label="Admin" className="overflow-auto px-3 pb-3">
          <ul className="flex gap-1 lg:grid">
            <li>
              <button type="button" className={navClass} aria-current={pageKey ? undefined : "page"} onClick={() => setParams({})}>
                <Inbox size={18} aria-hidden="true" /> Messages
              </button>
            </li>
            {pageKeys.map((key) => (
              <li key={key} className={key === "site" ? "lg:mt-4" : ""}>
                <button
                  type="button"
                  className={navClass}
                  aria-current={pageKey === key ? "page" : undefined}
                  onClick={() => setParams({ view: key })}
                >
                  {pages[key].title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto hidden border-t border-white/20 p-5 lg:block">
          <p className="truncate text-sm text-white/75" title={email}>
            {email}
          </p>
          <button className="btn mt-3 w-full border-white/30 bg-transparent text-white hover:border-white hover:bg-white/10" type="button" onClick={() => void onLogout()}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 px-5 pb-20 md:px-8">
        {!pageKey ? (
          <AdminMessages />
        ) : status === "ready" ? (
          <PageEditor key={pageKey} pageKey={pageKey} {...pages[pageKey]} />
        ) : (
          // Never edit over content that failed to load: autosave would replace it with defaults.
          <div className="py-8">
            <ListState status={status} count={0} onRetry={reload} empty="">
              {null}
            </ListState>
          </div>
        )}
      </main>
    </div>
  );
}
