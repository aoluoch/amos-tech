import { Archive, CheckCheck, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  deleteMessage,
  listContactMessages,
  listQuoteRequests,
  subscribeToFormMessages,
  updateMessageStatus
} from "../../lib/forms";
import type { ContactMessage, FormInboxKind, MessageStatus, QuoteRequest } from "../../types/forms";

const STATUS_LABEL: Record<MessageStatus, string> = { new: "New", read: "Read", archived: "Archived" };
const formatTime = (value: string) => new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export function AdminMessages() {
  const [tab, setTab] = useState<FormInboxKind>("contact");
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [nextContacts, nextQuotes] = await Promise.all([listContactMessages(), listQuoteRequests()]);
      setContacts(nextContacts);
      setQuotes(nextQuotes);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Messages could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    return subscribeToFormMessages(() => void refresh());
  }, [refresh]);

  const items: (ContactMessage | QuoteRequest)[] = tab === "contact" ? contacts : quotes;
  const selected = items.find((item) => item.id === selectedId) ?? null;

  async function run(action: () => Promise<void>, failure: string) {
    try {
      await action();
      await refresh();
    } catch (err) {
      console.error(err);
      setError(failure);
    }
  }

  function remove(item: ContactMessage | QuoteRequest) {
    if (!window.confirm(`Delete the message from ${item.name}? This cannot be undone.`)) return;
    void run(() => deleteMessage(tab, item.id), "The message could not be deleted.");
  }

  const tabs: { kind: FormInboxKind; label: string; unread: number }[] = [
    { kind: "contact", label: "Contact", unread: contacts.filter((item) => item.status === "new").length },
    { kind: "quote", label: "Quote requests", unread: quotes.filter((item) => item.status === "new").length }
  ];

  return (
    <div className="py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Message type">
        {tabs.map(({ kind, label, unread }) => (
          <button
            key={kind}
            type="button"
            aria-pressed={tab === kind}
            className="btn aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            onClick={() => {
              setTab(kind);
              setSelectedId(null);
            }}
          >
            {label}
            {unread ? <span className="rounded bg-teal px-1.5 text-sm text-ink">{unread} new</span> : null}
          </button>
        ))}
      </div>

      {error ? (
        <div role="alert" className="mt-5 flex flex-wrap items-center gap-4 rounded-md border border-danger p-4 text-danger">
          {error}
          <button className="btn" type="button" onClick={() => void refresh()}>
            Refresh
          </button>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[22rem_1fr]">
        <div className="panel max-h-[70vh] self-start overflow-auto">
          {loading ? <div className="skeleton m-4 h-24" role="status" aria-label="Loading messages" /> : null}
          {!loading && !error && items.length === 0 ? <p className="p-5 text-steel">No messages yet.</p> : null}
          <ul>
            {items.map((item) => (
              <li key={item.id} className="border-b border-line last:border-0">
                <button
                  type="button"
                  aria-pressed={selected?.id === item.id}
                  className="w-full px-4 py-3.5 text-left -outline-offset-2 hover:bg-mist aria-pressed:bg-mist"
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={`truncate ${item.status === "new" ? "font-semibold" : ""}`}>{item.name}</span>
                    <span className={`shrink-0 text-sm ${item.status === "new" ? "font-semibold text-brand" : "text-steel"}`}>
                      {STATUS_LABEL[item.status]}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-steel">
                    {"message" in item ? item.message : item.project_description}
                  </span>
                  <span className="mt-0.5 block text-sm text-steel">{formatTime(item.created_at)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel self-start p-5 md:p-7">
          {!selected ? (
            <p className="text-steel">Choose a message to read it.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-semibold">{selected.name}</h2>
                  <p className="text-steel">{formatTime(selected.created_at)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["read", "archived"] as const)
                    .filter((status) => status !== selected.status)
                    .map((status) => (
                      <button
                        key={status}
                        className="btn"
                        type="button"
                        onClick={() =>
                          void run(() => updateMessageStatus(tab, selected.id, status), "The message could not be updated.")
                        }
                      >
                        {status === "read" ? <CheckCheck size={16} aria-hidden="true" /> : <Archive size={16} aria-hidden="true" />}
                        {status === "read" ? "Mark as read" : "Archive"}
                      </button>
                    ))}
                  <button className="btn btn-danger" type="button" onClick={() => remove(selected)}>
                    <Trash2 size={16} aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
              <MessageDetails message={selected} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Submitted values are untrusted, so they are always shown as plain text, never as links. */
function MessageDetails({ message }: { message: ContactMessage | QuoteRequest }) {
  const rows: [string, string][] =
    "message" in message
      ? [
          ["Email", message.email],
          ["Phone", message.phone],
          ["Message", message.message]
        ]
      : [
          ["Email", message.email],
          ["Phone", message.phone],
          ["Company", message.company],
          ["Prefers", message.contact_method],
          ["Services", message.services.join(", ")],
          ["Project type", message.project_type],
          ["Timeline", message.timeline],
          ["Existing site", message.existing_url],
          ["Description", message.project_description],
          ["Features", message.desired_features],
          ["Anything else", message.additional_info]
        ];
  return (
    <dl className="mt-6 border-t border-line">
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="grid gap-1 border-b border-line py-3.5 sm:grid-cols-[8rem_1fr]">
            <dt className="text-steel">{label}</dt>
            <dd className="min-w-0 whitespace-pre-wrap break-words leading-relaxed">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
