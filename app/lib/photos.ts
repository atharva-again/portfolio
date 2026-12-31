import type { ImageMetadata } from "astro";

export type Photo = { image: ImageMetadata; caption?: string; note?: string };
export type Exhibition = {
	id: string;
	title?: string;
	date?: string;
	location?: string;
	about?: string;
	photos: Photo[];
};

/** Optional, by folder name. */
const DETAILS: Record<string, Pick<Exhibition, "location" | "about">> = {
	"2026-12-india-biennale": { location: "Purana Qila, Delhi" },
	"2026-09-safdarjung-tomb": { location: "Safdarjung Tomb, Delhi" },
	"off-words": {
		location: "Delhi, Gwalior",
		about:
			"This is a series I have been preparing which demonstrates common words written in a manner you don't expect, and I just wonder when I look at them: first with laughter, then with thought.",
	},
};

/** Optional text under a photo, by path. May contain inline HTML. */
const NOTES: Record<string, string> = {
	"off-words/01-The Jummah Musjed, Sep 2026.JPG":
		'I saw this at the Bikaner House in Delhi when "Vision & Landscape: Aquatints of India" was showing there, and thought wow, jama masjid can be written like this too. After all, language is just sounds we all agreed on, same for letters.',
	"off-words/02-Cholesterol, Dec 2026.JPG":
		"I saw this at the Gwalior Mela. It was a poster of one of the shops there. The non-Hindi readers might not get this. Whoever created this poster broke down <em>cholesterol</em> into two parts: cole and strol.",
};

const ROOT = "../content/photos/";
const files = import.meta.glob<{ default: ImageMetadata }>(
	"../content/photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
	{ eager: true },
);
const byName = (left: string, right: string) =>
	left.localeCompare(right, undefined, { numeric: true });
const words = (name: string) => name.replace(/[\s_-]+/g, " ").trim();

/** "02-chandni-chowk.jpg" -> "chandni chowk"; camera names like "DSC_0142.JPG" -> no caption. */
function captionFrom(file: string): string | undefined {
	const name = file.replace(/\.[^.]+$/, "");
	if (/^[a-z]{0,5}[\s_-]*\d[\d\s_-]*$/i.test(name)) return undefined;
	return words(name.replace(/^\d+[\s_-]+/, ""));
}

/** "2026-12-india-biennale" -> "India Biennale", "Dec 2026". The date is optional. */
function describeFolder(folder: string): Pick<Exhibition, "title" | "date"> {
	const [, year, month, name] = folder.match(/^(?:(\d{4})-(\d{2})-)?(.*)$/) ?? [];
	return {
		title: words(name ?? "").replace(/(^|\s)\S/g, (letter) => letter.toUpperCase()) || undefined,
		date:
			year && month
				? new Date(Date.UTC(Number(year), Number(month) - 1)).toLocaleDateString("en-US", {
						month: "short",
						year: "numeric",
						timeZone: "UTC",
					})
				: undefined,
	};
}

const folders = new Map<string, Photo[]>();
for (const path of Object.keys(files).sort(byName)) {
	const parts = path.slice(ROOT.length).split("/");
	const file = parts.pop() ?? "";
	const folder = parts.join("/");
	const photo = {
		image: files[path].default,
		caption: captionFrom(file),
		note: NOTES[path.slice(ROOT.length)],
	};
	folders.set(folder, [...(folders.get(folder) ?? []), photo]);
}

/** One exhibition per folder in app/content/photos: undated themes first, then dated ones newest first. */
export const exhibitions: Exhibition[] = [...folders]
	.sort(
		([left], [right]) =>
			Number(/^\d{4}-/.test(left)) - Number(/^\d{4}-/.test(right)) || byName(right, left),
	)
	.map(([folder, photos]) => ({
		id: folder || "photos",
		...describeFolder(folder),
		...DETAILS[folder],
		photos,
	}));
