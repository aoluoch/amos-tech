import { useCallback, useEffect, useState } from "react";

export function useContentfulList<T>(loader: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    loader().then(
      (nextItems) => {
        if (!mounted) return;
        setItems(nextItems);
        setStatus("ready");
      },
      (error) => {
        if (!mounted) return;
        console.error(error);
        setStatus("error");
      }
    );
    return () => {
      mounted = false;
    };
  }, [loader, attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }, []);

  return { items, status, retry };
}
