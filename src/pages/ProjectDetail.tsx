import { ArrowUpRight, Check } from "lucide-react";
import { DetailGate } from "../components/ui/DetailGate";
import { PageHero } from "../components/ui/PageHero";
import { CTASection, MediaCard, SectionHeader } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SmartLink } from "../components/ui/SmartLink";
import { usePage } from "../content/ContentProvider";
import { contentful } from "../lib/contentful";
import { sizedImage } from "../lib/url";
import type { Project } from "../types/content";

export function ProjectDetail() {
  return (
    <DetailGate loader={contentful.projects}>
      {(project, all) => (
        <ProjectView project={project} related={all.filter((item) => item.slug !== project.slug).slice(0, 3)} />
      )}
    </DetailGate>
  );
}

function ProjectView({ project, related }: { project: Project; related: Project[] }) {
  const { detail, cta } = usePage("projects");
  const gallery = project.gallery.filter((image) => image !== project.image);

  return (
    <>
      <Seo title={project.title} description={project.description} />
      <PageHero title={project.title} description={project.description}>
        {project.liveUrl ? (
          <SmartLink className="btn btn-primary" to={project.liveUrl}>
            {detail.liveLabel} <ArrowUpRight size={18} aria-hidden="true" />
          </SmartLink>
        ) : null}
        <span className="font-mono text-sm">
          {project.category}, {project.industry}
        </span>
      </PageHero>
      <section className="section">
        <div className="container">
          <img
            src={sizedImage(project.image, 1600)}
            alt={`${project.title} homepage`}
            width={1600}
            height={900}
            className="media aspect-video object-top"
          />
          <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1fr_0.7fr]">
            <TextBlock title={detail.challengeTitle} body={project.challenge} />
            <TextBlock title={detail.solutionTitle} body={project.solution} />
            <div>
              <h2 className="subheading">{detail.technologiesTitle}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <li className="tag" key={tech}>
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="section border-t border-line bg-surface">
        <div className="container grid gap-14 lg:grid-cols-2 lg:gap-20">
          <CheckList title={detail.featuresTitle} items={project.features} />
          <CheckList title={detail.resultsTitle} items={project.results} />
        </div>
      </section>
      {gallery.length ? (
        <section className="section border-t border-line">
          <div className="container">
            <SectionHeader title={detail.galleryTitle} />
            <div className="grid gap-6 md:grid-cols-2">
              {gallery.map((image, index) => (
                <img
                  key={image}
                  src={sizedImage(image, 1000)}
                  alt={`${project.title} screen ${index + 1}`}
                  width={1000}
                  height={563}
                  className="media aspect-video object-top"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {related.length ? (
        <section className="section border-t border-line">
          <div className="container">
            <SectionHeader title={detail.relatedTitle} />
            <div className="grid gap-10 md:grid-cols-3">
              {related.map((item) => (
                <MediaCard
                  key={item.slug}
                  to={`/projects/${item.slug}`}
                  title={item.title}
                  description={item.description}
                  image={item.image}
                  meta={item.category}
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

function TextBlock({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="subheading">{title}</h2>
      <p className="mt-3 leading-relaxed text-steel">{body}</p>
    </div>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h2 className="heading">{title}</h2>
      <ul className="mt-6 border-t border-line">
        {items.map((item) => (
          <li key={item} className="flex gap-3 border-b border-line py-4 leading-relaxed">
            <Check className="mt-0.5 shrink-0 text-brand" size={20} aria-hidden="true" /> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
