import { ExternalLink } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteContent } from "../../content/ContentProvider";
import { defaultContent, type PageKey } from "../../content/defaults";
import type { Json } from "../../content/merge";
import { ContentFields } from "./ContentFields";

const AUTOSAVE_DELAY_MS = 800;
type SaveState = "idle" | "pending" | "saving" | "saved" | "error";
type Draft = Record<string, Json>;

const STATUS: Record<SaveState, string> = {
  idle: "Changes save automatically and go live right away.",
  pending: "Unsaved changes...",
  saving: "Saving...",
  saved: "Saved and live.",
  error: "Not saved. Check your connection and try again."
};

/** Mount with key={pageKey}: each page gets its own draft and save queue. */
export function PageEditor({ pageKey, title, path }: { pageKey: PageKey; title: string; path: string }) {
  const { content, savePage } = useSiteContent();
  const saved = content[pageKey] as Draft;
  const [draft, setDraft] = useState<Draft>(saved);
  const [state, setState] = useState<SaveState>("idle");
  const latest = useRef(draft);
  const dirty = useRef(false);
  const saving = useRef(false);
  const timer = useRef<number>();
  const queue = useRef<Promise<void>>(Promise.resolve());
  const lastSaved = useRef(JSON.stringify(saved));

  // Adopt changes made in another tab, but never the echo of our own save or over unsaved work.
  useEffect(() => {
    const incoming = JSON.stringify(saved);
    if (dirty.current || saving.current || incoming === lastSaved.current) return;
    lastSaved.current = incoming;
    latest.current = saved;
    setDraft(saved);
  }, [saved]);

  const save = useCallback(() => {
    window.clearTimeout(timer.current);
    // One save at a time, so an older draft can never land after a newer one.
    queue.current = queue.current.then(async () => {
      if (!dirty.current) return;
      const snapshot = latest.current;
      setState("saving");
      saving.current = true;
      dirty.current = false;
      try {
        const stored = await savePage(pageKey, snapshot as never);
        lastSaved.current = JSON.stringify(stored);
        setState(dirty.current ? "pending" : "saved");
      } catch (error) {
        console.error("Save failed", error);
        dirty.current = true;
        setState("error");
      } finally {
        saving.current = false;
      }
    });
    return queue.current;
  }, [pageKey, savePage]);

  function change(next: Draft) {
    latest.current = next;
    dirty.current = true;
    setDraft(next);
    setState("pending");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(save, AUTOSAVE_DELAY_MS);
  }

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      void save();
    };
  }, [save]);

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper px-5 py-4 md:-mx-8 md:px-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className={state === "error" ? "text-danger" : "text-steel"} role="status">
            {STATUS[state]}
          </p>
        </div>
        <div className="flex gap-2">
          {state === "error" ? (
            <button className="btn btn-primary" type="button" onClick={() => void save()}>
              Save again
            </button>
          ) : null}
          <a className="btn" href={path} target="_blank" rel="noopener">
            View page <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <form className="panel mt-6 max-w-3xl p-5 md:p-7" onSubmit={(event) => event.preventDefault()}>
        <ContentFields value={draft} template={defaultContent[pageKey] as Draft} onChange={change} />
      </form>
    </div>
  );
}
