import {
  Bot,
  BrainCircuit,
  CheckCircle2,
  Clapperboard,
  Code2,
  Cpu,
  Database,
  MonitorCog,
  Palette,
  Smartphone,
  Workflow
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { supabaseUrl } from "./supabase";
import type { BlogPost, Event, Project, Service } from "../types/content";

type ContentType = "service" | "blogPost" | "event" | "project";

const icons: Record<string, LucideIcon> = {
  Bot,
  BrainCircuit,
  Clapperboard,
  Code2,
  Cpu,
  Database,
  MonitorCog,
  Palette,
  Smartphone,
  Workflow
};

type ContentfulService = Omit<Service, "icon"> & { icon?: string };

function asList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function mapService(fields: ContentfulService): Service {
  return {
    ...fields,
    icon: icons[fields.icon ?? ""] ?? CheckCircle2,
    features: asList(fields.features),
    technologies: asList(fields.technologies),
    process: asList(fields.process),
    faqs: Array.isArray(fields.faqs) ? fields.faqs : []
  };
}

function mapBlogPost(fields: BlogPost): BlogPost {
  return { ...fields, tags: asList(fields.tags) };
}

function mapEvent(fields: Event): Event {
  return { ...fields, agenda: asList(fields.agenda) };
}

function mapProject(fields: Project): Project {
  return {
    ...fields,
    technologies: asList(fields.technologies),
    features: asList(fields.features),
    results: asList(fields.results),
    gallery: asList(fields.gallery)
  };
}

const requests = new Map<ContentType, Promise<unknown[]>>();

/** Loads a collection through the Edge Function that holds the Contentful token. */
function fetchEntries<T>(contentType: ContentType): Promise<T[]> {
  let request = requests.get(contentType);
  if (!request) {
    request = fetch(`${supabaseUrl}/functions/v1/contentful?type=${contentType}`, {
      signal: AbortSignal.timeout(15000)
    }).then(async (response) => {
      if (!response.ok) throw new Error(`Content request failed (${response.status})`);
      return ((await response.json()) as { items: unknown[] }).items;
    });
    // Forget failures so a retry can succeed.
    request.catch(() => requests.delete(contentType));
    requests.set(contentType, request);
  }
  return request as Promise<T[]>;
}

export const contentful = {
  services: async () => (await fetchEntries<ContentfulService>("service")).map(mapService),
  blogPosts: async () => (await fetchEntries<BlogPost>("blogPost")).map(mapBlogPost),
  events: async () => (await fetchEntries<Event>("event")).map(mapEvent),
  projects: async () => (await fetchEntries<Project>("project")).map(mapProject)
};
