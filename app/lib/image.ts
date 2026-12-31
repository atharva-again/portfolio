import type { ImageMetadata } from "astro";

export type ImageAspect = "3/2" | "16/9" | "5/2";
export type ImageSource = string | ImageMetadata;

export function imageSource(source: ImageSource): string {
  return typeof source === "string" ? source : source.src;
}

export function imageAspectClass(aspect?: ImageAspect): string {
  if (aspect === "5/2") return "image-aspect-wide";
  return aspect === "16/9" ? "image-aspect-video" : "image-aspect-landscape";
}

/** Wide art is too short to read as a thumbnail, so lists crop it to 3:2 instead. */
export function thumbnailAspectClass(aspect?: ImageAspect): string {
  return aspect === "5/2" ? "image-aspect-landscape image-crop-wide" : imageAspectClass(aspect);
}
