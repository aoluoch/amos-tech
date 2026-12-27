import { PageHero } from "../components/ui/PageHero";
import { Seo } from "../components/ui/Seo";
import { SmartLink } from "../components/ui/SmartLink";
import { usePage } from "../content/ContentProvider";

export function NotFound() {
  const page = usePage("notFound");
  return (
    <>
      <Seo title="Page not found" description={page.description} noindex />
      <PageHero title={page.title} description={page.description}>
        <SmartLink className="btn btn-primary" to={page.primaryButton.link}>
          {page.primaryButton.label}
        </SmartLink>
        <SmartLink className="btn" to={page.secondaryButton.link}>
          {page.secondaryButton.label}
        </SmartLink>
      </PageHero>
    </>
  );
}
