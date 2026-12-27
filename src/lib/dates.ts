const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

export function formatDate(value: string) {
  if (!ISO_DATE.test(value)) return value;
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Past when marked so in Contentful, or when its date has gone by. */
export function isPastEvent(event: { status: string; date: string }, now = new Date()) {
  if (event.status === "past") return true;
  if (event.status === "ongoing" || !ISO_DATE.test(event.date)) return false;
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  return event.date.slice(0, 10) < today;
}
