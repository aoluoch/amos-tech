import assert from "node:assert/strict";
import { test } from "node:test";
import { validateSubmission } from "../supabase/functions/submit-form/validate.ts";
import { defaultContent } from "../src/content/defaults.ts";
import { blankLike, cleanContent, mergeContent } from "../src/content/merge.ts";
import { isPastEvent } from "../src/lib/dates.ts";
import { readRecoveryLink } from "../src/lib/recovery.ts";
import { safeHref, sizedImage } from "../src/lib/url.ts";

test("saved content overrides defaults; missing or malformed values fall back", () => {
  const base = { title: "a", nested: { x: "1", y: "2" }, items: ["p"], links: [{ label: "l", link: "/" }] };
  assert.deepEqual(mergeContent(base, null), base);
  assert.deepEqual(
    mergeContent(base, { title: 5, nested: { y: "9", evil: "z" }, items: ["q", 3], links: [{ label: "new" }, "bad"] }),
    { title: "a", nested: { x: "1", y: "9" }, items: ["q"], links: [{ label: "new", link: "" }] }
  );
  assert.deepEqual(mergeContent(base, { items: [], links: [] }).links, []);
  assert.deepEqual(mergeContent(defaultContent, JSON.parse(JSON.stringify(defaultContent))), defaultContent);
});

test("every default list has an item to copy when an admin adds one", () => {
  const walk = (value: unknown, path: string) => {
    if (Array.isArray(value)) assert.ok(value.length > 0, `${path} needs a default item`);
    if (value && typeof value === "object") Object.entries(value).forEach(([key, item]) => walk(item, `${path}.${key}`));
  };
  walk(defaultContent, "content");
  assert.deepEqual(blankLike({ title: "t", links: [{ label: "l" }], items: ["a"] }), {
    title: "",
    links: [{ label: "" }],
    items: [""]
  });
  const groups = [{ title: "a", items: ["x"] }];
  assert.deepEqual(mergeContent(groups, [{ title: "b", items: ["y", "z"] }]), [{ title: "b", items: ["y", "z"] }]);
});

test("blank lines are dropped from string lists only", () => {
  assert.deepEqual(cleanContent({ a: "", list: ["x", " ", ""], rows: [{ b: "" }] }), { a: "", list: ["x"], rows: [{ b: "" }] });
});

test("unsafe links are rejected", () => {
  for (const link of ["/about", "https://a.co", "mailto:a@b.co", "tel:+254", "#top"]) assert.equal(safeHref(link), link);
  for (const link of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "data:text/html,x", "//evil.co", "/\\evil.co", "/\t/evil.co", "java\nscript:alert(1)", ""]) {
    assert.equal(safeHref(link), "");
  }
  assert.match(sizedImage("https://images.ctfassets.net/a/b.png", 800), /w=800/);
  assert.equal(sizedImage("not a url", 800), "not a url");
});

const contact = { name: "A", email: "a@b.co", phone: "1", message: "hi" };
const quote = {
  ...contact, company: "C", project_type: "New", timeline: "Flexible", contact_method: "Email",
  project_description: "D", services: ["web"]
};

test("form submissions are validated and limited to known fields", () => {
  const good = validateSubmission("contact", { ...contact, name: " A ", status: "archived", id: "x" });
  assert.deepEqual(good, { ok: true, table: "contact_messages", row: contact });
  assert.equal(validateSubmission("quote", quote).ok, true);
  assert.equal(validateSubmission("admins", contact).ok, false);
  assert.equal(validateSubmission("contact", { ...contact, email: "nope" }).ok, false);
  assert.equal(validateSubmission("contact", { ...contact, message: "x".repeat(5001) }).ok, false);
  assert.equal(validateSubmission("contact", { ...contact, name: { a: 1 } }).ok, false);
  assert.equal(validateSubmission("quote", { ...quote, services: [] }).ok, false);
  assert.equal(validateSubmission("quote", { ...quote, existing_url: "javascript:alert(1)" }).ok, false);
});

test("events move to past once their date has gone by", () => {
  const now = new Date(2026, 9, 24, 12);
  assert.equal(isPastEvent({ status: "upcoming", date: "2026-10-24" }, now), false);
  assert.equal(isPastEvent({ status: "upcoming", date: "2026-10-23" }, now), true);
  assert.equal(isPastEvent({ status: "past", date: "2027-01-01" }, now), true);
  assert.equal(isPastEvent({ status: "upcoming", date: "Soon" }, now), false);
});

test("password links are read in both email formats and nothing else", () => {
  assert.deepEqual(readRecoveryLink("#token_hash=abc&type=recovery"), { kind: "token", tokenHash: "abc", type: "recovery" });
  assert.equal(readRecoveryLink("#token_hash=abc&type=invite").kind, "token");
  assert.equal(readRecoveryLink("#access_token=a&refresh_token=b&type=recovery").kind, "session");
  for (const hash of ["", "#error=access_denied&error_code=otp_expired", "#token_hash=abc&type=magiclink", "#access_token=a&type=recovery"]) {
    assert.equal(readRecoveryLink(hash).kind, "invalid");
  }
});
