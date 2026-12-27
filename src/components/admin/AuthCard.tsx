import type { FormEvent, ReactNode } from "react";
import { CircuitTrace } from "../ui/CircuitTrace";

/** Shared frame for sign in, forgot password and reset password. */
export function AuthCard({
  title,
  onSubmit,
  children
}: {
  title: string;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}) {
  return (
    <main className="board relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
      <CircuitTrace className="absolute -left-10 top-1/2 hidden h-[36rem] -translate-y-1/2 lg:block" />
      <form className="relative grid w-full max-w-md gap-5 rounded-lg bg-surface p-7 text-ink md:p-9" onSubmit={onSubmit}>
        <div>
          <img src="/logo-mark.png" alt="" width={56} height={56} className="mb-5 rounded-md" />
          <h1 className="heading">{title}</h1>
        </div>
        {children}
      </form>
    </main>
  );
}
