import { useState } from "react";
import { FilterBar } from "../components/ui/FilterBar";
import { PageHero } from "../components/ui/PageHero";
import { CTASection, MediaCard } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";

export function Blog() {
  const page = usePage("blog");
  const { items: posts, status, retry } = useContentfulList(contentful.blogPosts);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(posts.map((post) => post.category))];
  const filtered = posts.filter(
    (post) =>
      (category === "All" || post.category === category) &&
      `${post.title} ${post.excerpt}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <Seo title="Blog" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container">
          <ListState status={status} count={posts.length} onRetry={retry} empty="No articles are published yet.">
            <div className="flex flex-wrap gap-4">
              <input
                className="field max-w-sm"
                type="search"
                aria-label={page.searchPlaceholder || "Search articles"}
                placeholder={page.searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <FilterBar label="Filter articles by category" options={categories} value={category} onChange={setCategory} />
            </div>
            <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
              {filtered.map((post) => (
                <MediaCard
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  title={post.title}
                  description={post.excerpt}
                  image={post.image}
                  meta={`${post.category}, ${post.readingTime}`}
                  heading="h2"
                />
              ))}
            </div>
            <p className="text-steel" role="status">
              {filtered.length === 0 ? "No articles match this search." : ""}
            </p>
          </ListState>
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}
