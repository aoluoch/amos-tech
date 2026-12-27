// Limits mirror the check constraints on contact_messages and quote_requests.
type Rule = { max: number; required?: boolean };

const contact: Record<string, Rule> = {
  name: { max: 120, required: true },
  email: { max: 254, required: true },
  phone: { max: 40, required: true },
  message: { max: 5000, required: true }
};

const quote: Record<string, Rule> = {
  name: { max: 120, required: true },
  email: { max: 254, required: true },
  phone: { max: 40, required: true },
  company: { max: 160, required: true },
  project_type: { max: 160, required: true },
  timeline: { max: 80, required: true },
  contact_method: { max: 80, required: true },
  existing_url: { max: 500 },
  project_description: { max: 5000, required: true },
  desired_features: { max: 5000 },
  additional_info: { max: 5000 }
};

export type Validated =
  | { ok: true; table: "contact_messages" | "quote_requests"; row: Record<string, unknown> }
  | { ok: false; error: string };

export function validateSubmission(kind: unknown, data: unknown): Validated {
  if (kind !== "contact" && kind !== "quote") return { ok: false, error: "Unknown form." };
  if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false, error: "Invalid submission." };

  const input = data as Record<string, unknown>;
  const row: Record<string, unknown> = {};

  for (const [field, rule] of Object.entries(kind === "contact" ? contact : quote)) {
    const raw = input[field] ?? "";
    if (typeof raw !== "string") return { ok: false, error: "Invalid submission." };
    // Postgres text cannot store NUL.
    const value = raw.replaceAll("\0", "").trim();
    const label = field.replaceAll("_", " ");
    if (rule.required && !value) return { ok: false, error: `Please fill in ${label}.` };
    if (value.length > rule.max) return { ok: false, error: `Please shorten ${label} to ${rule.max} characters.` };
    row[field] = value;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email as string)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  if (kind === "contact") return { ok: true, table: "contact_messages", row };

  if (row.existing_url && !/^https?:\/\//i.test(row.existing_url as string)) {
    return { ok: false, error: "The existing website must start with http:// or https://." };
  }
  const services = input.services;
  if (
    !Array.isArray(services) ||
    services.length < 1 ||
    services.length > 30 ||
    !services.every((item) => typeof item === "string" && item.length > 0 && item.length <= 120)
  ) {
    return { ok: false, error: "Please select at least one service." };
  }
  row.services = services;
  return { ok: true, table: "quote_requests", row };
}
