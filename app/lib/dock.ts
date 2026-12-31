export const DOCK_ITEMS = [
	{
		href: "/",
		label: "Home",
		icon: "M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z",
	},
	{
		href: "/projects",
		label: "Projects",
		icon: "M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z",
	},
	{
		href: "/blogs",
		label: "Blogs",
		icon: "M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19z",
	},
	{
		href: "/photos",
		label: "Photos",
		icon: "M4 7h3.5L9 4.5h6L16.5 7H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
	},
] as const;

/** Index of the dock item whose section contains `path`, or -1. */
export function dockIndex(path: string) {
	return DOCK_ITEMS.findIndex(({ href }) =>
		href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`),
	);
}
