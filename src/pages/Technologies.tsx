import { PageHero } from "../components/ui/PageHero";
import { CTASection } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { usePage } from "../content/ContentProvider";

export function Technologies() {
  const page = usePage("technologies");

  return (
    <>
      <Seo title="Technologies" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="heading">{page.philosophy.title}</h2>
            <p className="mt-4 leading-relaxed text-steel">{page.philosophy.body}</p>
          </div>
          <dl className="border-t border-line">
            {page.groups.map((group, index) => (
              <div key={index} className="grid gap-3 border-b border-line py-6 sm:grid-cols-[10rem_1fr]">
                <dt className="subheading">{group.title}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li key={item} className="tag">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}
