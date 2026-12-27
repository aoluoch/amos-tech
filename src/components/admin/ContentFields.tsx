import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import { blankLike, type Json } from "../../content/merge";
import { safeHref } from "../../lib/url";

const LABELS: Record<string, string> = {
  cta: "Call to action",
  faqs: "Questions",
  faqsTitle: "Questions heading",
  navLinks: "Menu links",
  navButton: "Menu button",
  link: "Link",
  buttonLink: "Button link",
  registerLink: "Register link",
  shortName: "Short name (small screens)",
  announcement: "Announcement bar",
  socialLinks: "Social links",
  aside: "Side note",
  detail: "Detail page labels",
  linkLabel: "Link text",
  readouts: "Counter labels"
};

const HINTS: Record<string, string> = {
  announcement: "Shown above the menu. Leave the text empty to hide it.",
  socialLinks: "A profile appears in the footer once it has a link.",
  readouts: "The numbers are counted from your published content. Clear a label to hide its counter.",
  copyright: "The © symbol and current year are added for you."
};

function labelFor(key: string) {
  const words = key.replace(/([A-Z])/g, " $1").toLowerCase();
  return LABELS[key] ?? words.charAt(0).toUpperCase() + words.slice(1);
}

const isLinkField = (key: string) => key === "link" || key.endsWith("Link");
const isLongField = (key: string, example: string) => /body|description|blurb|answer/i.test(key) || example.length > 70;

type FieldProps = { name: string; value: Json; template: Json; onChange: (value: Json) => void };

/** Renders an editor for any content value by following the shape of its default. */
export function ContentFields({
  value,
  template,
  onChange
}: {
  value: Record<string, Json>;
  template: Record<string, Json>;
  onChange: (value: Record<string, Json>) => void;
}) {
  return (
    <div className="grid gap-6">
      {Object.keys(template).map((key) => (
        <ContentField
          key={key}
          name={key}
          value={value[key]}
          template={template[key]}
          onChange={(next) => onChange({ ...value, [key]: next })}
        />
      ))}
    </div>
  );
}

function ContentField({ name, value, template, onChange }: FieldProps) {
  if (typeof template === "string") {
    return <StringField name={name} value={value as string} example={template} onChange={onChange} />;
  }
  if (!Array.isArray(template)) {
    return (
      <fieldset className="rounded-lg border border-line p-4 md:p-5">
        <legend className="px-2 font-semibold">{labelFor(name)}</legend>
        <Hint name={name} />
        <ContentFields
          value={value as Record<string, Json>}
          template={template as Record<string, Json>}
          onChange={onChange}
        />
      </fieldset>
    );
  }
  if (typeof template[0] === "string") {
    return <LinesField name={name} value={value as string[]} onChange={onChange} />;
  }
  return <ListField name={name} value={value as Json[]} template={template[0]} onChange={onChange} />;
}

function Hint({ name, id }: { name: string; id?: string }) {
  return HINTS[name] ? (
    <p id={id} className="mb-4 mt-1 text-sm text-steel">
      {HINTS[name]}
    </p>
  ) : null;
}

function StringField({
  name,
  value,
  example,
  onChange
}: {
  name: string;
  value: string;
  example: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const invalid = isLinkField(name) && value !== "" && !safeHref(value);
  const shared = {
    id,
    className: "field",
    value,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid || HINTS[name] ? `${id}-hint` : undefined
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {labelFor(name)}
      </label>
      {isLongField(name, example) ? (
        <textarea {...shared} rows={3} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} onChange={(event) => onChange(event.target.value)} />
      )}
      {invalid ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-danger">
          Use a page such as /contact or a full address starting with https://. This link is hidden until then.
        </p>
      ) : (
        <Hint name={name} id={`${id}-hint`} />
      )}
    </div>
  );
}

function LinesField({ name, value, onChange }: { name: string; value: string[]; onChange: (value: string[]) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {labelFor(name)} <span className="font-normal text-steel">(one per line)</span>
      </label>
      <textarea
        id={id}
        className="field"
        rows={Math.min(Math.max(value.length + 1, 3), 10)}
        value={value.join("\n")}
        onChange={(event) => onChange(event.target.value.split("\n"))}
      />
    </div>
  );
}

function ListField({
  name,
  value,
  template,
  onChange
}: {
  name: string;
  value: Json[];
  template: Json;
  onChange: (value: Json[]) => void;
}) {
  const label = labelFor(name);
  const replace = (index: number, next: Json) => onChange(value.map((item, at) => (at === index ? next : item)));
  const swap = (from: number, to: number) => {
    const next = [...value];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };

  return (
    <fieldset className="rounded-lg border border-line p-4 md:p-5">
      <legend className="px-2 font-semibold">{label}</legend>
      <Hint name={name} />
      <ol className="grid gap-4">
        {value.map((item, index) => {
          const position = `${label}, item ${index + 1}`;
          return (
            <li key={index} className="rounded-md bg-paper p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-steel">
                  {index + 1} of {value.length}
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    className="btn btn-ghost px-3"
                    aria-label={`Move up: ${position}`}
                    disabled={index === 0}
                    onClick={() => swap(index, index - 1)}
                  >
                    <ArrowUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost px-3"
                    aria-label={`Move down: ${position}`}
                    disabled={index === value.length - 1}
                    onClick={() => swap(index, index + 1)}
                  >
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-danger px-3"
                    aria-label={`Remove: ${position}`}
                    onClick={() => onChange(value.filter((_, at) => at !== index))}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </span>
              </div>
              <ContentFields
                value={item as Record<string, Json>}
                template={template as Record<string, Json>}
                onChange={(next) => replace(index, next)}
              />
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn mt-4" onClick={() => onChange([...value, blankLike(template)])}>
        <Plus size={16} aria-hidden="true" /> Add item
      </button>
    </fieldset>
  );
}
