/**
 * Every admin-managed string on the site. The admin editor is generated from this
 * shape, so adding a field here makes it editable. Saved rows are merged over it.
 */
const cta = {
  title: "Ready to scope a website, app, automation, or AI workflow?",
  body: "Share the problem, timeline, and must-have features. We will respond with a practical next step rather than a generic package.",
  buttonLabel: "Request a quote",
  buttonLink: "/request-quote"
};

export const defaultContent = {
  site: {
    brandName: "Amos Tech Solutions",
    shortName: "ATS",
    announcement: { text: "", link: "" },
    navLinks: [
      { label: "Services", link: "/services" },
      { label: "Projects", link: "/projects" },
      { label: "About", link: "/about" },
      { label: "Technologies", link: "/technologies" },
      { label: "Blog", link: "/blog" },
      { label: "Events", link: "/events" },
      { label: "Contact", link: "/contact" }
    ],
    navButton: { label: "Request a quote", link: "/request-quote" },
    contactEmail: "aoluoch271@gmail.com",
    contactPhone: "+254704104111",
    socialLinks: [
      { label: "LinkedIn", link: "" },
      { label: "GitHub", link: "" }
    ],
    footer: {
      blurb:
        "Websites, software, AI, automation, and creative technology services for businesses moving into sharper digital operations.",
      servicesTitle: "Services",
      columns: [
        {
          title: "Company",
          links: [
            { label: "About", link: "/about" },
            { label: "Projects", link: "/projects" },
            { label: "Blog", link: "/blog" },
            { label: "Events", link: "/events" }
          ]
        },
        {
          title: "Get started",
          links: [
            { label: "Request a quote", link: "/request-quote" },
            { label: "Contact", link: "/contact" },
            { label: "Technologies", link: "/technologies" }
          ]
        }
      ],
      copyright: "Amos Tech Solutions. All rights reserved."
    },
    cta
  },
  home: {
    title: "Building digital solutions that move businesses forward.",
    description:
      "Amos Tech Solutions designs and develops websites, apps, software, AI workflows, automations, and creative digital assets for teams that need technology to work cleanly.",
    primaryButton: { label: "Request a quote", link: "/request-quote" },
    secondaryButton: { label: "See our work", link: "/projects" },
    readouts: { services: "Services", projects: "Projects", tools: "Tools we use" },
    services: {
      title: "Digital services for teams that need more than a template.",
      description: "",
      linkLabel: "All services"
    },
    projects: {
      title: "Live work, built around real workflows.",
      description: "",
      linkLabel: "All projects"
    },
    approach: {
      title: "From idea to launch system",
      body: "We connect strategy, design, engineering, and content operations into one delivery path.",
      points: [
        {
          title: "Engineering with a creative edge",
          body: "We combine careful system thinking with polished design so the final product feels useful, reliable, and distinctly yours."
        },
        {
          title: "Built for real operations",
          body: "From quote forms to realtime dashboards, every interface is shaped around the work people actually need to complete."
        },
        {
          title: "Maintainable after launch",
          body: "Readable interfaces, structured content, and secure forms keep the website useful long after it goes live."
        }
      ]
    },
    insights: {
      title: "Useful thinking and upcoming sessions.",
      description: "",
      linkLabel: "All articles"
    },
    cta
  },
  about: {
    title: "A practical technology partner for modern businesses.",
    description:
      "We help organizations plan, design, and build digital systems that are maintainable, usable, and ready for the next stage of growth.",
    sections: [
      {
        title: "Mission",
        body: "To make strong technology accessible to businesses that need dependable digital systems, not generic templates."
      },
      {
        title: "Vision",
        body: "To become a trusted technology partner for teams transforming their operations through software, automation, AI, and design."
      },
      {
        title: "Values",
        body: "Clarity, reliability, creativity, technical discipline, and honest communication guide every project."
      }
    ],
    approach: {
      title: "Clear discovery, iterative delivery, maintainable systems.",
      points: [
        "We identify user journeys before choosing technology.",
        "We design components around content that will change.",
        "We build with accessibility, performance, and future admin workflows in mind.",
        "We keep claims grounded and project scopes transparent."
      ]
    },
    cta
  },
  services: {
    title: "Technology and creative services built around business outcomes.",
    description: "Every service can stand alone or connect into a larger digital transformation roadmap.",
    detail: {
      featuresTitle: "What we provide",
      technologiesTitle: "Technologies and tools",
      processTitle: "Our process",
      faqsTitle: "Frequently asked questions",
      projectsTitle: "See how this work translates into real systems."
    },
    cta
  },
  projects: {
    title: "Live work for ministries, marketplaces, and community organisations.",
    description:
      "Selected websites and software shipped for clients, from church platforms and e-commerce to a Kenyan car marketplace.",
    detail: {
      liveLabel: "Visit live site",
      challengeTitle: "Challenge",
      solutionTitle: "Solution",
      technologiesTitle: "Technologies",
      featuresTitle: "What the system includes",
      resultsTitle: "What this delivered",
      galleryTitle: "Screens",
      relatedTitle: "More projects"
    },
    cta
  },
  blog: {
    title: "Practical technology writing for business teams.",
    description: "Articles about web platforms, automation, AI workflows, and maintainable digital systems.",
    searchPlaceholder: "Search articles",
    relatedTitle: "Keep reading",
    cta
  },
  events: {
    title: "Technical sessions for teams planning better digital systems.",
    description: "Join workshops and demos focused on practical web, AI, automation, and software delivery.",
    upcomingTitle: "Upcoming events",
    pastTitle: "Past events",
    emptyMessage: "No upcoming events right now. Check back soon.",
    detail: { agendaTitle: "Agenda", registerLabel: "Register interest", registerLink: "/contact" },
    cta
  },
  technologies: {
    title: "Tools selected for maintainable, modern delivery.",
    description: "We choose proven technologies that let teams move quickly without creating fragile systems.",
    philosophy: {
      title: "Stack philosophy",
      body: "Prefer dependable tools, clear ownership boundaries, and architectures that can grow with the product."
    },
    groups: [
      { title: "Frontend", items: ["React", "TypeScript", "Tailwind CSS", "Vite"] },
      { title: "Backend", items: ["Node.js", "REST APIs", "Supabase", "Serverless"] },
      { title: "Mobile", items: ["React Native", "Expo", "Flutter"] },
      { title: "Databases", items: ["PostgreSQL", "Supabase", "SQLite"] },
      { title: "Cloud", items: ["Vercel", "Cloudflare", "Contentful", "Object Storage"] },
      { title: "AI", items: ["OpenAI", "RAG", "Vector Search", "Evaluation"] },
      { title: "Design", items: ["Figma", "Adobe Creative Suite", "Motion Systems"] },
      { title: "Automation", items: ["n8n", "Zapier", "Make", "Webhooks"] }
    ],
    cta
  },
  contact: {
    title: "Let’s map the right technology path for your project.",
    description: "Share the challenge, workflow, or idea you want to improve. We will help define the next useful step.",
    emailTitle: "Email",
    phoneTitle: "Phone",
    details: [
      {
        title: "Location",
        body: "Remote-first technology services with support for local and international clients."
      }
    ],
    form: {
      title: "Send a message",
      buttonLabel: "Send message",
      successTitle: "Message sent",
      successBody: "Thanks for getting in touch. We will get back to you soon."
    },
    faqsTitle: "Common questions",
    faqs: [
      {
        question: "How soon can a project start?",
        answer: "Share the project context and we will recommend a practical next step based on scope and availability."
      },
      {
        question: "Can we request multiple services?",
        answer: "Yes. Tell us everything you need and we will scope the services together."
      },
      {
        question: "Do you provide support after launch?",
        answer: "Yes. Tell us what support you need and we will include it in the scope."
      }
    ]
  },
  quote: {
    title: "Tell us what you want to build.",
    description:
      "Every project is assessed individually based on scope, features, complexity, timeline, integrations, and support needs.",
    notes: ["No fixed packages", "Response within 1 business day"],
    aside: {
      title: "No fixed packages",
      body: "We do not publish generic pricing because the right solution depends on the project details."
    },
    factorsTitle: "What shapes your quote",
    factors: ["Scope", "Complexity", "Features", "Timeline", "Technology requirements", "Integration requirements"],
    form: {
      timelineOptions: ["Flexible", "1-2 months", "3-6 months", "Urgent"],
      contactMethods: ["Email", "Phone", "WhatsApp"],
      buttonLabel: "Submit request",
      successTitle: "Request received",
      successBody: "Thanks for your details. Our team will review the request and follow up with a practical next step."
    }
  },
  notFound: {
    title: "We can’t find that page.",
    description: "It may have moved or no longer exists. Head back to the homepage or browse our services.",
    primaryButton: { label: "Go home", link: "/" },
    secondaryButton: { label: "Browse services", link: "/services" }
  }
};

export type SiteContent = typeof defaultContent;
export type PageKey = keyof SiteContent;
export type Cta = SiteContent["site"]["cta"];
export type LinkItem = { label: string; link: string };
export const pageKeys = Object.keys(defaultContent) as PageKey[];
