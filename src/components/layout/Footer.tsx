import { Link } from "react-router-dom";
import { usePage } from "../../content/ContentProvider";
import type { LinkItem } from "../../content/defaults";
import { useContentfulList } from "../../hooks/useContentfulList";
import { contentful } from "../../lib/contentful";
import { SmartLink } from "../ui/SmartLink";

const linkClass = "inline-block py-1.5 text-white/75 hover:text-teal";

export function Footer() {
  const { brandName, footer, contactEmail, contactPhone, socialLinks } = usePage("site");
  const { items: services } = useContentfulList(contentful.services);
  const socials = socialLinks.filter((item) => item.link && item.label);

  return (
    <footer className="on-dark bg-ink text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-semibold tracking-tight">{brandName}</p>
          <p className="mt-3 max-w-sm leading-relaxed text-white/75">{footer.blurb}</p>
          <ul className="mt-6 grid gap-1">
            {contactEmail ? (
              <li>
                <SmartLink to={`mailto:${contactEmail}`} className="inline-block py-1 text-teal hover:underline">
                  {contactEmail}
                </SmartLink>
              </li>
            ) : null}
            {contactPhone ? (
              <li>
                <SmartLink to={`tel:${contactPhone.replace(/\s+/g, "")}`} className="inline-block py-1 text-teal hover:underline">
                  {contactPhone}
                </SmartLink>
              </li>
            ) : null}
          </ul>
        </div>
        {services.length && footer.servicesTitle ? (
          <nav aria-label={footer.servicesTitle}>
            <h2 className="mb-3 font-semibold">{footer.servicesTitle}</h2>
            <ul>
              {services.slice(0, 6).map((service) => (
                <li key={service.slug}>
                  <Link to={`/services/${service.slug}`} className={linkClass}>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {footer.columns.map((column, index) => (
          <FooterColumn key={index} title={column.title} links={column.links} />
        ))}
      </div>
      <div className="container flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/20 py-6 text-sm text-white/75">
        <p>
          © {new Date().getFullYear()} {footer.copyright}
        </p>
        {socials.length ? (
          <ul className="flex flex-wrap gap-6">
            {socials.map((item, index) => (
              <li key={index}>
                <SmartLink to={item.link} className={linkClass}>
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: LinkItem[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      <ul>
        {links.map((item, index) => (
          <li key={index}>
            <SmartLink to={item.link} className={linkClass}>
              {item.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
