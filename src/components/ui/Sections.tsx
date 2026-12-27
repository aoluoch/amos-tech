import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";
import type { Cta } from "../../content/defaults";
import { sizedImage } from "../../lib/url";
import type { Service } from "../../types/content";
import { Reveal } from "./Reveal";
import { SmartLink } from "./SmartLink";

export function SectionHeader({
  title,
  description,
  link
}: {
  title: string;
  description?: string;
  link?: { to: string; label: string };
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <div className="max-w-2xl">
        <h2 className="heading">{title}</h2>
        {description ? <p className="lede mt-3">{description}</p> : null}
      </div>
      {link?.label ? (
        <Link className="text-link" to={link.to}>
          {link.label} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function ServiceList({ services, heading: Heading = "h3" }: { services: Service[]; heading?: "h2" | "h3" }) {
  return (
    <Reveal as="ul" className="grid gap-x-12 border-t border-line md:grid-cols-2">
      {services.map((service) => (
        <li key={service.slug} className="border-b border-line">
          <Link to={`/services/${service.slug}`} className="group flex h-full gap-5 py-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line bg-surface text-brand transition-colors group-hover:border-teal group-hover:bg-ink group-hover:text-teal">
              <service.icon size={22} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <Heading className="subheading group-hover:text-brand">{service.title}</Heading>
              <p className="mt-1.5 leading-relaxed text-steel">{service.shortDescription}</p>
            </div>
            <ArrowRight
              className="mt-1.5 shrink-0 text-steel transition-transform group-hover:translate-x-1 group-hover:text-brand"
              size={18}
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </Reveal>
  );
}

export function MediaCard({
  to,
  title,
  description,
  image,
  meta,
  heading: Heading = "h3",
  large = false
}: {
  to: string;
  title: string;
  description: string;
  image: string;
  meta?: string;
  heading?: "h2" | "h3";
  large?: boolean;
}) {
  return (
    <Link to={to} className={`group grid content-start gap-5 ${large ? "md:grid-cols-[1.5fr_1fr] md:items-center md:gap-10" : ""}`}>
      <img
        src={sizedImage(image, large ? 1200 : 800)}
        alt=""
        width={1200}
        height={750}
        loading="lazy"
        className="media aspect-[16/10] object-top transition-colors group-hover:border-brand"
      />
      <div>
        {meta ? <p className="meta">{meta}</p> : null}
        <Heading className={`mt-1 group-hover:text-brand ${large ? "heading" : "subheading"}`}>{title}</Heading>
        <p className="mt-2 line-clamp-3 leading-relaxed text-steel">{description}</p>
      </div>
    </Link>
  );
}

export function CTASection({ cta }: { cta: Cta }) {
  if (!cta.title) return null;
  return (
    <section className="bg-teal">
      <div className="container grid items-center gap-8 py-14 md:grid-cols-[1fr_auto] md:py-20">
        <div>
          <h2 className="heading max-w-2xl">{cta.title}</h2>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink/85">{cta.body}</p>
        </div>
        {cta.buttonLabel ? (
          <SmartLink to={cta.buttonLink} className="btn btn-primary border-ink bg-ink hover:border-brand hover:bg-brand">
            {cta.buttonLabel}
          </SmartLink>
        ) : null}
      </div>
    </section>
  );
}

export function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const id = useId();
  return (
    <dl className="border-t border-line">
      {faqs.map((faq, index) => (
        <div key={`${id}-${index}`} className="grid gap-2 border-b border-line py-6 md:grid-cols-[1fr_1.4fr] md:gap-10">
          <dt className="font-semibold">{faq.question}</dt>
          <dd className="leading-relaxed text-steel">{faq.answer}</dd>
        </div>
      ))}
    </dl>
  );
}
