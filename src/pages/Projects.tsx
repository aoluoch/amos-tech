import { useState } from "react";
import { FilterBar } from "../components/ui/FilterBar";
import { PageHero } from "../components/ui/PageHero";
import { CTASection, MediaCard } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";

export function Projects() {
  const page = usePage("projects");
  const { items, status, retry } = useContentfulList(contentful.projects);
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(items.map((project) => project.category))];
  const filtered = items.filter((project) => category === "All" || project.category === category);

  return (
    <>
      <Seo title="Projects" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container">
          <ListState status={status} count={items.length} onRetry={retry} empty="No projects are published yet.">
            <FilterBar label="Filter projects by category" options={categories} value={category} onChange={setCategory} />
            <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
              {filtered.map((project) => (
                <MediaCard
                  key={project.slug}
                  to={`/projects/${project.slug}`}
                  title={project.title}
                  description={project.description}
                  image={project.image}
                  meta={`${project.category}, ${project.industry}`}
                  heading="h2"
                />
              ))}
            </div>
          </ListState>
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}
