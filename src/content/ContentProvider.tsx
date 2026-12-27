import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import { defaultContent, pageKeys, type PageKey, type SiteContent } from "./defaults";
import { cleanContent, mergeContent } from "./merge";

type Status = "loading" | "ready" | "error";

type ContentValue = {
  content: SiteContent;
  status: Status;
  reload: () => void;
  savePage: <K extends PageKey>(key: K, page: SiteContent[K]) => Promise<SiteContent[K]>;
};

const ContentContext = createContext<ContentValue | null>(null);

const isPageKey = (key: unknown): key is PageKey => pageKeys.includes(key as PageKey);

function withPage(content: SiteContent, key: PageKey, saved: unknown): SiteContent {
  return { ...content, [key]: mergeContent(defaultContent[key], saved) };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    supabase
      .from("pages")
      .select("key, content")
      .abortSignal(AbortSignal.timeout(8000))
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Could not load site content", error.message);
          setStatus("error");
          return;
        }
        setContent(
          data.reduce((all, row) => (isPageKey(row.key) ? withPage(all, row.key, row.content) : all), defaultContent)
        );
        setStatus("ready");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    const channel = supabase
      .channel("pages")
      .on("postgres_changes", { event: "*", schema: "public", table: "pages" }, (change) => {
        const row = change.new as { key?: string; content?: unknown };
        if (isPageKey(row.key)) {
          const key = row.key;
          setContent((current) => withPage(current, key, row.content));
        }
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const reload = useCallback(() => {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }, []);

  const savePage = useCallback(async <K extends PageKey>(key: K, page: SiteContent[K]) => {
    const cleaned = cleanContent(page);
    const { error } = await supabase.from("pages").upsert({ key, content: cleaned });
    if (error) throw error;
    setContent((current) => ({ ...current, [key]: cleaned }));
    return cleaned;
  }, []);

  const value = useMemo(() => ({ content, status, reload, savePage }), [content, status, reload, savePage]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useSiteContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useSiteContent must be used within ContentProvider");
  return context;
}

export function usePage<K extends PageKey>(key: K): SiteContent[K] {
  return useSiteContent().content[key];
}
