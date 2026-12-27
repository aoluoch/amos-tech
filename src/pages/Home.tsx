import { gsap } from "gsap";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { CircuitTrace } from "../components/ui/CircuitTrace";
import { Reveal } from "../components/ui/Reveal";
import { CTASection, MediaCard, SectionHeader, ServiceList } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SignalPath } from "../components/ui/SignalPath";
import { SmartLink } from "../components/ui/SmartLink";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useTimeline } from "../hooks/useTimeline";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";
import { formatDate, isPastEvent } from "../lib/dates";
import { sizedImage } from "../lib/url";
import type { Project } from "../types/content";

export function Home() {
  const page = usePage("home");
  const { groups } = usePage("technologies");
  const services = useContentfulList(contentful.services);
  const projects = useContentfulList(contentful.projects);
  const posts = useContentfulList(contentful.blogPosts);
  const events = useContentfulList(contentful.events);
  const [lead, ...otherProjects] = projects.items;
  const nextEvents = events.items.filter((event) => !isPastEvent(event)).slice(0, 1);
  const insights = [
    ...posts.items.slice(0, 3 - nextEvents.length).map((post) => ({
      to: `/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      image: post.image,
      meta: `${post.category}, ${post.readingTime}`
    })),
    ...nextEvents.map((event) => ({
      to: `/events/${event.slug}`,
      title: event.title,
      description: event.description,
      image: event.image,
      meta: `Event, ${formatDate(event.date)}`
    }))
  ];

  return (
    <>
      <Seo title="" description={page.description} />
      <section className="board relative overflow-hidden">
        <div className="container grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h1 className="display">{page.title}</h1>
            <p className="lede mt-6">{page.description}</p>
            <div className="board-actions mt-8 flex flex-wrap gap-3">
              {page.primaryButton.label ? (
                <SmartLink to={page.primaryButton.link} className="btn btn-primary">
                  {page.primaryButton.label}
                </SmartLink>
              ) : null}
              {page.secondaryButton.label ? (
                <SmartLink to={page.secondaryButton.link} className="btn">
                  {page.secondaryButton.label}
                </SmartLink>
              ) : null}
            </div>
            <Readouts
              items={[
                { to: "/services", label: page.readouts.services, value: services.items.length },
                { to: "/projects", label: page.readouts.projects, value: projects.items.length },
                { to: "/technologies", label: page.readouts.tools, value: new Set(groups.flatMap((group) => group.items)).size }
              ]}
            />
          </div>
          <div className="relative aspect-[10/9]">
            <CircuitTrace className="absolute inset-0 h-full w-full" />
            {projects.items.length ? <HeroWork projects={projects.items.slice(0, 2)} /> : null}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            title={page.services.title}
            description={page.services.description}
            link={{ to: "/services", label: page.services.linkLabel }}
          />
          <ListState status={services.status} count={services.items.length} onRetry={services.retry} empty="No services are published yet.">
            <ServiceList services={services.items.slice(0, 8)} />
          </ListState>
        </div>
      </section>

      <section className="section border-t border-line bg-surface">
        <div className="container">
          <SectionHeader
            title={page.projects.title}
            description={page.projects.description}
            link={{ to: "/projects", label: page.projects.linkLabel }}
          />
          <ListState status={projects.status} count={projects.items.length} onRetry={projects.retry} empty="No projects are published yet.">
            <div className="grid gap-14">
              {lead ? <ProjectCard project={lead} large /> : null}
              <Reveal className="grid gap-10 md:grid-cols-3">
                {otherProjects.slice(0, 3).map((project) => (
                  <ProjectCard key={project.slug} project={project} />
                ))}
              </Reveal>
            </div>
          </ListState>
        </div>
      </section>

      <section className="section on-dark bg-ink text-white">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="heading">{page.approach.title}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">{page.approach.body}</p>
          </div>
          <SignalPath
            dark
            steps={page.approach.points.map((point) => (
              <>
                <h3 className="subheading text-teal">{point.title}</h3>
                <p className="mt-2 max-w-[62ch] leading-relaxed text-white/80">{point.body}</p>
              </>
            ))}
          />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            title={page.insights.title}
            description={page.insights.description}
            link={{ to: "/blog", label: page.insights.linkLabel }}
          />
          <ListState status={posts.status} count={insights.length} onRetry={posts.retry} empty="No articles are published yet.">
            <Reveal className="grid gap-10 md:grid-cols-3">
              {insights.map((item) => (
                <MediaCard key={item.to} {...item} />
              ))}
            </Reveal>
          </ListState>
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}

function ProjectCard({ project, large }: { project: Project; large?: boolean }) {
  return (
    <MediaCard
      to={`/projects/${project.slug}`}
      title={project.title}
      description={project.description}
      image={project.image}
      meta={`${project.category}, ${project.industry}`}
      large={large}
    />
  );
}

/** Live counts from the published content, shown like instrument readouts. */
function Readouts({ items }: { items: { to: string; label: string; value: number }[] }) {
  const shown = items.filter((item) => item.label);
  if (!shown.length) return null;
  return (
    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-6">
      {shown.map((item) => (
        <div key={item.to} className="flex flex-col-reverse">
          <dt>
            <Link to={item.to} className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-teal">
              {item.label}
            </Link>
          </dt>
          {/* Keyed so the count starts once the number has loaded. */}
          <dd className="font-mono text-3xl font-semibold tabular-nums text-teal">
            {item.value ? <CountUp key={item.value} value={item.value} /> : "--"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useTimeline(ref, (timeline, root) => {
    const counter = { value: 0 };
    root.textContent = "00";
    timeline.to(counter, {
      value,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: () => {
        root.textContent = String(Math.round(counter.value)).padStart(2, "0");
      }
    });
  });
  return <span ref={ref}>{String(value).padStart(2, "0")}</span>;
}

/** Real client screens sitting on the circuit. The front one drifts slightly with the pointer. */
function HeroWork({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [first, second] = projects;

  useTimeline(ref, (timeline, root) => {
    timeline.from(".hero-shot", { opacity: 0, y: 40, scale: 0.96, duration: 0.8, stagger: 0.18, ease: "power3.out" }, 0.2);
    if (!window.matchMedia("(hover: hover)").matches) return;
    const front = root.lastElementChild;
    const moveX = gsap.quickTo(front, "x", { duration: 0.6, ease: "power2.out" });
    const moveY = gsap.quickTo(front, "yPercent", { duration: 0.6, ease: "power2.out" });
    const area = root as HTMLElement;
    area.onpointermove = (event) => {
      const box = area.getBoundingClientRect();
      moveX(((event.clientX - box.left) / box.width - 0.5) * 18);
      moveY(((event.clientY - box.top) / box.height - 0.5) * 6);
    };
    area.onpointerleave = () => {
      moveX(0);
      moveY(0);
    };
  });

  return (
    <div ref={ref} className="absolute inset-0">
      {first ? <HeroShot project={first} className="left-0 top-[6%] w-[80%]" /> : null}
      {second ? <HeroShot project={second} className="bottom-[4%] right-0 w-[62%]" /> : null}
    </div>
  );
}

function HeroShot({ project, className }: { project: Project; className: string }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`hero-shot group absolute overflow-hidden rounded-lg border border-teal/60 bg-ink hover:border-teal ${className}`}
    >
      <img src={sizedImage(project.image, 900)} alt="" width={900} height={563} className="aspect-[16/10] w-full object-cover object-top" />
      <p className="flex items-center gap-2.5 border-t border-teal/60 px-3 py-2 font-mono text-sm group-hover:bg-teal group-hover:text-ink">
        <span className="h-2 w-2 shrink-0 rounded-full bg-teal group-hover:bg-ink" aria-hidden="true" />
        {project.title}
      </p>
    </Link>
  );
}
