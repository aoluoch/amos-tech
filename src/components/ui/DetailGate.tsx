import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { useContentfulList } from "../../hooks/useContentfulList";
import { NotFound } from "../../pages/NotFound";
import { ListState, PageSkeleton } from "./States";

/** Finds the entry for the current :slug, handling loading, failure and unknown slugs. */
export function DetailGate<T extends { slug: string }>({
  loader,
  children
}: {
  loader: () => Promise<T[]>;
  children: (item: T, all: T[]) => ReactNode;
}) {
  const { slug } = useParams();
  const { items, status, retry } = useContentfulList(loader);

  if (status === "loading") return <PageSkeleton />;
  if (status === "error") {
    return (
      <div className="container section">
        <ListState status="error" count={0} onRetry={retry} empty="">
          {null}
        </ListState>
      </div>
    );
  }
  const item = items.find((entry) => entry.slug === slug);
  return item ? <>{children(item, items)}</> : <NotFound />;
}
