import type { LucideIcon } from "lucide-react";

export type Service = {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  icon: LucideIcon;
  image: string;
  features: string[];
  technologies: string[];
  process: string[];
  faqs: { question: string; answer: string }[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: string;
  publishedAt: string;
  readingTime: string;
  tags: string[];
};

export type Event = {
  slug: string;
  title: string;
  description: string;
  image: string;
  date: string;
  time?: string;
  location?: string;
  category: string;
  status: "upcoming" | "ongoing" | "past";
  agenda: string[];
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  image: string;
  category: string;
  technologies: string[];
  features: string[];
  industry: string;
  challenge: string;
  solution: string;
  results: string[];
  gallery: string[];
  liveUrl?: string;
};
