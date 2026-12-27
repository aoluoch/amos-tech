import { PageHero } from "../components/ui/PageHero";
import { CTASection } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SignalPath } from "../components/ui/SignalPath";
import { usePage } from "../content/ContentProvider";

export function About() {
  const page = usePage("about");

  return (
    <>
      <Seo title="About" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container">
          {page.sections.map((section, index) => (
            <div key={index} className="grid gap-3 border-b border-line py-9 first:pt-0 md:grid-cols-[1fr_2fr] md:gap-10">
              <h2 className="heading">{section.title}</h2>
              <p className="max-w-[60ch] text-xl leading-relaxed text-steel">{section.body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section on-dark bg-ink text-white">
        <div className="container grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <h2 className="heading">{page.approach.title}</h2>
          <SignalPath dark steps={page.approach.points.map((point) => <p className="text-lg leading-relaxed">{point}</p>)} />
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}
