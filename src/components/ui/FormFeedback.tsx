import { CircleCheck } from "lucide-react";
import { useEffect, useRef } from "react";

export function FormError({ message }: { message: string }) {
  return (
    <div role="alert">
      {message ? <p className="rounded-md border border-danger bg-danger/5 px-4 py-3 text-danger">{message}</p> : null}
    </div>
  );
}

/** Replaces the form after sending, and takes focus so screen readers announce it. */
export function FormSuccess({ title, body }: { title: string; body: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} className="panel p-8 outline-none md:p-12">
      <CircleCheck className="text-brand" size={40} strokeWidth={1.6} aria-hidden="true" />
      <h2 className="heading mt-5">{title}</h2>
      <p className="lede mt-3">{body}</p>
    </div>
  );
}
