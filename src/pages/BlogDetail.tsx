import { DetailGate } from "../components/ui/DetailGate";
import { PageHero } from "../components/ui/PageHero";
import { CTASection, MediaCard, SectionHeader } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { usePage } from "../content/ContentProvider";
import { contentful } from "../lib/contentful";
import { formatDate } from "../lib/dates";
import { sizedImage } from "../lib/url";
import type { BlogPost } from "../types/content";

export function BlogDetail() {
  return (
    <DetailGate loader={contentful.blogPosts}>
      {(post, all) => (
        <PostView
          post={post}
          related={all.filter((item) => item.slug !== post.slug && item.category === post.category).slice(0, 2)}
        />
      )}
    </DetailGate>
  );
}

function PostView({ post, related }: { post: BlogPost; related: BlogPost[] }) {
  const { relatedTitle, cta } = usePage("blog");

  return (
    <>
      <Seo title={post.title} description={post.excerpt} />
      <article>
        <PageHero title={post.title} description={post.excerpt}>
          <p className="font-mono text-sm">
            {post.author}, {formatDate(post.publishedAt)}, {post.readingTime}
          </p>
        </PageHero>
        <div className="section">
          <div className="container max-w-3xl">
            <img src={sizedImage(post.image, 1400)} alt="" width={1400} height={788} className="media mb-12 aspect-video" />
            <div className="grid gap-6 text-lg leading-[1.75]">
              {post.content
                .split("\n")
                .filter((paragraph) => paragraph.trim())
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
            {post.tags.length ? (
              <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li className="tag" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </article>
      {related.length ? (
        <section className="section border-t border-line">
          <div className="container">
            <SectionHeader title={relatedTitle} />
            <div className="grid gap-10 md:grid-cols-2">
              {related.map((item) => (
                <MediaCard key={item.slug} to={`/blog/${item.slug}`} title={item.title} description={item.excerpt} image={item.image} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <CTASection cta={cta} />
    </>
  );
}
