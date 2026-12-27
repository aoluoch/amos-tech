import { PageHero } from "../components/ui/PageHero";
import { CTASection, ServiceList } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { contentful } from "../lib/contentful";

export function Services() {
  const page = usePage("services");
  const { items, status, retry } = useContentfulList(contentful.services);

  return (
    <>
      <Seo title="Services" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container">
          <ListState status={status} count={items.length} onRetry={retry} empty="No services are published yet.">
            <ServiceList services={items} heading="h2" />
          </ListState>
        </div>
      </section>
      <CTASection cta={page.cta} />
    </>
  );
}
