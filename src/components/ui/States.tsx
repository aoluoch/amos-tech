import type { ReactNode } from "react";

export function PageSkeleton() {
  return (
    <div className="container grid gap-6 py-28" role="status" aria-label="Loading">
      <div className="skeleton h-14 max-w-2xl" />
      <div className="skeleton h-14 max-w-lg" />
      <div className="skeleton h-5 max-w-xl" />
    </div>
  );
}

/** Loading, error and empty states for a Contentful list. */
export function ListState({
  status,
  count,
  onRetry,
  empty,
  children
}: {
  status: "loading" | "ready" | "error";
  count: number;
  onRetry: () => void;
  empty: string;
  children: ReactNode;
}) {
  if (status === "loading") {
    return (
      <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="skeleton h-28" />
        ))}
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-6" role="alert">
        <p>This content could not be loaded.</p>
        <button className="btn" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }
  if (count === 0) return <p className="text-steel">{empty}</p>;
  return <>{children}</>;
}
