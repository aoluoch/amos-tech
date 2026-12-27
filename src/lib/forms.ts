import type {
  ContactMessage,
  ContactMessageInput,
  FormInboxKind,
  MessageStatus,
  QuoteRequest,
  QuoteRequestInput
} from "../types/forms";
import { supabase, supabaseUrl } from "./supabase";

const tables = { contact: "contact_messages", quote: "quote_requests" } as const;
const GENERIC_ERROR = "Something went wrong. Please try again.";

type Submission =
  | { kind: "contact"; data: ContactMessageInput }
  | { kind: "quote"; data: QuoteRequestInput };

/** Calls a public Edge Function and turns failures into messages people can act on. */
export async function postJson(name: string, body: unknown) {
  let response: Response;
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000)
    });
  } catch {
    throw new Error("We could not reach the server. Check your connection and try again.");
  }
  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(result?.error ?? GENERIC_ERROR);
  }
}

/** `website` is the honeypot field; real visitors leave it empty. */
export const submitForm = (submission: Submission, website: string) => postJson("submit-form", { ...submission, website });

async function list<T>(kind: FormInboxKind) {
  // shortcut: newest 200 only, add paging when the inbox outgrows it
  const { data, error } = await supabase
    .from(tables[kind])
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data as T[];
}

export const listContactMessages = () => list<ContactMessage>("contact");
export const listQuoteRequests = () => list<QuoteRequest>("quote");

export async function updateMessageStatus(kind: FormInboxKind, id: string, status: MessageStatus) {
  const { error } = await supabase.from(tables[kind]).update({ status }).eq("id", id);
  if (error) throw error;
}

export async function deleteMessage(kind: FormInboxKind, id: string) {
  const { error } = await supabase.from(tables[kind]).delete().eq("id", id);
  if (error) throw error;
}

export function subscribeToFormMessages(onChange: () => void) {
  const channel = supabase
    .channel("inbox")
    .on("postgres_changes", { event: "*", schema: "public", table: tables.contact }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: tables.quote }, onChange)
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}
