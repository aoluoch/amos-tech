import { Calendar, MapPin } from "lucide-react";
import { DetailGate } from "../components/ui/DetailGate";
import { PageHero } from "../components/ui/PageHero";
import { CTASection } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SmartLink } from "../components/ui/SmartLink";
import { usePage } from "../content/ContentProvider";
import { contentful } from "../lib/contentful";
import { formatDate, isPastEvent } from "../lib/dates";
import { sizedImage } from "../lib/url";
import type { Event } from "../types/content";

export function EventDetail() {
  return <DetailGate loader={contentful.events}>{(event) => <EventView event={event} />}</DetailGate>;
}

function EventView({ event }: { event: Event }) {
  const { detail, cta, pastTitle } = usePage("events");
  const past = isPastEvent(event);

  return (
    <>
      <Seo title={event.title} description={event.description} />
      <PageHero title={event.title} description={event.description}>
        {past ? (
          <span className="tag">{pastTitle}</span>
        ) : (
          <SmartLink to={detail.registerLink} className="btn btn-primary">
            {detail.registerLabel}
          </SmartLink>
        )}
      </PageHero>
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <img src={sizedImage(event.image, 1200)} alt="" width={1200} height={750} className="media aspect-[16/10]" />
            <p className="mt-6 flex items-center gap-3 text-lg">
              <Calendar className="text-brand" size={22} aria-hidden="true" />
              {formatDate(event.date)}
              {event.time ? `, ${event.time}` : ""}
            </p>
            <p className="mt-3 flex items-center gap-3 text-lg">
              <MapPin className="text-brand" size={22} aria-hidden="true" /> {event.location ?? "Online"}
            </p>
          </div>
          <div>
            <h2 className="heading">{detail.agendaTitle}</h2>
            <ul className="mt-6 border-t border-line">
              {event.agenda.map((item) => (
                <li className="border-b border-line py-4 text-lg" key={item}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <CTASection cta={cta} />
    </>
  );
}
