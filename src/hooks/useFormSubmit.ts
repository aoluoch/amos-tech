import { useState, type FormEvent } from "react";

/** Shared submit state for the public forms. */
export function useFormSubmit(send: (form: FormData) => Promise<void>) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await send(new FormData(event.currentTarget));
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  }

  return { state, error, onSubmit };
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
