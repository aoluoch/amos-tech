import { PageHero } from "../components/ui/PageHero";
import { CTASection, MediaCard, SectionHeader } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";
import { formatDate, isPastEvent } from "../lib/dates";
import type { Event } from "../types/content";

export function Events() {
  const page = usePage("events");
  const { items, status, retry } = useContentfulList(contentful.events);
  const upcoming = items.filter((event) => !isPastEvent(event));
  const past = items.filter((event) => isPastEvent(event));

  return (
    <>
      <Seo title="Events" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container">
          <SectionHeader title={page.upcomingTitle} />
          <ListState status={status} count={upcoming.length} onRetry={retry} empty={page.emptyMessage}>
            <EventGrid events={upcoming} />
          </ListState>
        </div>
      </section>
      {past.length ? (
        <section className="section border-t border-line bg-surface">
          <div className="container">
            <SectionHeader title={page.pastTitle} />
            <EventGrid events={past} />
          </div>
        </section>
      ) : null}
      <CTASection cta={page.cta} />
    </>
  );
}

function EventGrid({ events }: { events: Event[] }) {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      {events.map((event) => (
        <MediaCard
          key={event.slug}
          to={`/events/${event.slug}`}
          title={event.title}
          description={event.description}
          image={event.image}
          meta={`${formatDate(event.date)}, ${event.location ?? "Online"}`}
        />
      ))}
    </div>
  );
}
