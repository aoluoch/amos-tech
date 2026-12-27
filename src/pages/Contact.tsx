import { Honeypot, TextArea, TextField } from "../components/ui/Field";
import { FormError, FormSuccess } from "../components/ui/FormFeedback";
import { PageHero } from "../components/ui/PageHero";
import { FaqList, SectionHeader } from "../components/ui/Sections";
import { Seo } from "../components/ui/Seo";
import { SmartLink } from "../components/ui/SmartLink";
import { usePage } from "../content/ContentProvider";
import { text, useFormSubmit } from "../hooks/useFormSubmit";
import { submitForm } from "../lib/forms";

export function Contact() {
  const page = usePage("contact");
  const { contactEmail, contactPhone } = usePage("site");
  const { state, error, onSubmit } = useFormSubmit((form) =>
    submitForm(
      {
        kind: "contact",
        data: {
          name: text(form, "name"),
          email: text(form, "email"),
          phone: text(form, "phone"),
          message: text(form, "message")
        }
      },
      text(form, "website")
    )
  );

  return (
    <>
      <Seo title="Contact" description={page.description} />
      <PageHero title={page.title} description={page.description} />
      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div className="grid content-start gap-8">
            {contactEmail ? (
              <div>
                <h2 className="subheading">{page.emailTitle}</h2>
                <SmartLink className="text-link break-all text-lg" to={`mailto:${contactEmail}`}>
                  {contactEmail}
                </SmartLink>
              </div>
            ) : null}
            {contactPhone ? (
              <div>
                <h2 className="subheading">{page.phoneTitle}</h2>
                <SmartLink className="text-link text-lg" to={`tel:${contactPhone.replace(/\s+/g, "")}`}>
                  {contactPhone}
                </SmartLink>
              </div>
            ) : null}
            {page.details.map((detail, index) => (
              <div key={index}>
                <h2 className="subheading">{detail.title}</h2>
                <p className="mt-2 leading-relaxed text-steel">{detail.body}</p>
              </div>
            ))}
          </div>
          {state === "sent" ? (
            <FormSuccess title={page.form.successTitle} body={page.form.successBody} />
          ) : (
            <form className="panel grid gap-5 p-6 md:p-8" onSubmit={onSubmit}>
              <h2 className="heading">{page.form.title}</h2>
              <TextField label="Full name" name="name" autoComplete="name" maxLength={120} required />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Email" name="email" type="email" autoComplete="email" maxLength={254} required />
                <TextField label="Phone number" name="phone" type="tel" autoComplete="tel" maxLength={40} required />
              </div>
              <TextArea label="Message" name="message" maxLength={5000} rows={6} required />
              <Honeypot />
              <FormError message={error} />
              <button className="btn btn-primary justify-self-start" type="submit" disabled={state === "sending"}>
                {state === "sending" ? "Sending..." : page.form.buttonLabel}
              </button>
            </form>
          )}
        </div>
      </section>
      {page.faqs.length ? (
        <section className="section border-t border-line bg-surface">
          <div className="container">
            <SectionHeader title={page.faqsTitle} />
            <FaqList faqs={page.faqs} />
          </div>
        </section>
      ) : null}
    </>
  );
}
