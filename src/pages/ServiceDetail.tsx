import { Check } from "lucide-react";
import { DetailGate } from "../components/ui/DetailGate";
import { PageHero } from "../components/ui/PageHero";
import { CTASection, FaqList, MediaCard, SectionHeader } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SignalPath } from "../components/ui/SignalPath";
import { SmartLink } from "../components/ui/SmartLink";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";
import { sizedImage } from "../lib/url";
import type { Service } from "../types/content";

export function ServiceDetail() {
  return <DetailGate loader={contentful.services}>{(service) => <ServiceView service={service} />}</DetailGate>;
}

function ServiceView({ service }: { service: Service }) {
  const { detail, cta } = usePage("services");
  const { items: projects } = useContentfulList(contentful.projects);

  return (
    <>
      <Seo title={service.title} description={service.shortDescription} />
      <PageHero title={service.title} description={service.description}>
        <SmartLink to={cta.buttonLink} className="btn btn-primary">
          {cta.buttonLabel}
        </SmartLink>
      </PageHero>
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="heading">{detail.featuresTitle}</h2>
            <ul className="mt-6 border-t border-line">
              {service.features.map((feature) => (
                <li key={feature} className="flex gap-3 border-b border-line py-4 text-lg">
                  <Check className="mt-1 shrink-0 text-brand" size={20} aria-hidden="true" /> {feature}
                </li>
              ))}
            </ul>
          </div>
          <img src={sizedImage(service.image, 1200)} alt="" width={1200} height={900} className="media aspect-[4/3]" />
        </div>
      </section>
      <section className="section border-t border-line bg-surface">
        <div className="container grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
          <div>
            <h2 className="heading">{detail.processTitle}</h2>
            <div className="mt-8">
              <SignalPath ordered steps={service.process.map((step) => <span className="text-lg">{step}</span>)} />
            </div>
          </div>
          <div>
            <h2 className="heading">{detail.technologiesTitle}</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {service.technologies.map((tech) => (
                <li key={tech} className="tag">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {service.faqs.length ? (
        <section className="section border-t border-line">
          <div className="container">
            <SectionHeader title={detail.faqsTitle} />
            <FaqList faqs={service.faqs} />
          </div>
        </section>
      ) : null}
      {projects.length ? (
        <section className="section border-t border-line">
          <div className="container">
            <SectionHeader title={detail.projectsTitle} />
            <div className="grid gap-10 md:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <MediaCard
                  key={project.slug}
                  to={`/projects/${project.slug}`}
                  title={project.title}
                  description={project.description}
                  image={project.image}
                  meta={project.category}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <CTASection cta={cta} />
    </>
  );
}
