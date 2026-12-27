import { Check } from "lucide-react";
import { Honeypot, SelectField, TextArea, TextField } from "../components/ui/Field";
import { FormError, FormSuccess } from "../components/ui/FormFeedback";
import { PageHero } from "../components/ui/PageHero";
import { Seo } from "../components/ui/Seo";
import { ListState } from "../components/ui/States";
import { usePage } from "../content/ContentProvider";
import { useContentfulList } from "../hooks/useContentfulList";
import { text, useFormSubmit } from "../hooks/useFormSubmit";
import { contentful } from "../lib/contentful";
import { submitForm } from "../lib/forms";

const OTHER_SERVICE = "Something else";

export function RequestQuote() {
  const page = usePage("quote");
  const services = useContentfulList(contentful.services);
  const { state, error, onSubmit } = useFormSubmit(async (form) => {
    const selected = form.getAll("services").map(String);
    if (selected.length === 0) throw new Error("Please select at least one service.");
    await submitForm(
      {
        kind: "quote",
        data: {
          name: text(form, "name"),
          email: text(form, "email"),
          phone: text(form, "phone"),
          company: text(form, "company"),
          services: selected,
          project_type: text(form, "project_type"),
          timeline: text(form, "timeline"),
          contact_method: text(form, "contact_method"),
          existing_url: text(form, "existing_url"),
          project_description: text(form, "project_description"),
          desired_features: text(form, "desired_features"),
          additional_info: text(form, "additional_info")
        }
      },
      text(form, "website")
    );
  });

  return (
    <>
      <Seo title="Request a quote" description={page.description} />
      <PageHero title={page.title} description={page.description}>
        {page.notes.map((note) => (
          <span className="tag" key={note}>
            {note}
          </span>
        ))}
      </PageHero>
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1.9fr] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="heading">{page.aside.title}</h2>
            <p className="mt-3 leading-relaxed text-steel">{page.aside.body}</p>
            <h3 className="mt-8 font-semibold">{page.factorsTitle}</h3>
            <ul className="mt-3 grid gap-2.5">
              {page.factors.map((item) => (
                <li className="flex items-center gap-3 text-steel" key={item}>
                  <Check className="shrink-0 text-brand" size={18} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </aside>
          {state === "sent" ? (
            <FormSuccess title={page.form.successTitle} body={page.form.successBody} />
          ) : (
            <form className="panel grid gap-10 p-6 md:p-8" onSubmit={onSubmit}>
              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="subheading mb-5">About you</legend>
                <TextField label="Full name" name="name" autoComplete="name" maxLength={120} required />
                <TextField label="Company or business" name="company" autoComplete="organization" maxLength={160} required />
                <TextField label="Email" name="email" type="email" autoComplete="email" maxLength={254} required />
                <TextField label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required />
                <SelectField label="Preferred contact method" name="contact_method" options={page.form.contactMethods} required />
              </fieldset>
              <fieldset>
                <legend className="subheading mb-1.5">Services you need</legend>
                <p className="mb-4 text-steel">Choose at least one.</p>
                <ListState status={services.status === "loading" ? "loading" : "ready"} count={1} onRetry={services.retry} empty="">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[...services.items.map((service) => service.title), OTHER_SERVICE].map((title) => (
                      <label
                        className="flex cursor-pointer items-center gap-3 rounded-md border border-line px-4 py-3 hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-mist"
                        key={title}
                      >
                        <input type="checkbox" name="services" value={title} className="h-5 w-5 shrink-0 accent-brand" />
                        {title}
                      </label>
                    ))}
                  </div>
                </ListState>
              </fieldset>
              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="subheading mb-5">About the project</legend>
                <TextField label="Project type" name="project_type" placeholder="New build, redesign, integration" maxLength={160} required />
                <SelectField label="Estimated timeline" name="timeline" options={page.form.timelineOptions} required />
                <div className="grid gap-5 sm:col-span-2">
                  <TextArea label="Project description" name="project_description" maxLength={5000} rows={5} required />
                  <TextArea label="Desired features" name="desired_features" maxLength={5000} />
                  <TextField label="Existing website or app" name="existing_url" type="url" placeholder="https://" maxLength={500} />
                  <TextArea label="Anything else" name="additional_info" maxLength={5000} />
                </div>
              </fieldset>
              <Honeypot />
              <div className="grid gap-4">
                <FormError message={error} />
                <button className="btn btn-primary justify-self-start" type="submit" disabled={state === "sending"}>
                  {state === "sending" ? "Sending..." : page.form.buttonLabel}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
