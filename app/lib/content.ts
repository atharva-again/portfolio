import { getCollection, type CollectionEntry } from "astro:content";

export type Heading = {
  id: string;
  text: string;
  level: number;
};

export type Blog = CollectionEntry<"blogs">;
export type Project = CollectionEntry<"projects">;
export type ContentEntry = Blog | Project;
export type ContentLink = NonNullable<ContentEntry["data"]["links"]>[number];

/** Blogs open on this site; projects open their demo, or their repo when there is none. */
export function getEntryHref(entry: ContentEntry): string {
  if (entry.collection === "blogs") return `/blogs/${entry.id}`;
  const { links } = entry.data;
  return (links.find(({ type }) => type === "demo") ?? links[0]).url;
}

export function linkTarget(href: string) {
  return /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export async function getBlogs(): Promise<Blog[]> {
  return (await getCollection("blogs")).sort((left, right) => left.data.order - right.data.order);
}

export async function getProjects(): Promise<Project[]> {
  return (await getCollection("projects")).sort((left, right) => left.data.order - right.data.order);
}
