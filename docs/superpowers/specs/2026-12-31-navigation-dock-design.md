# Navigation dock: design (approved 2026-12-31)

**Why:** give the portfolio more personality and an app-like feel, especially on phones.

**Goal:** a floating bottom dock (Home, Projects, Blogs) replaces the top bar.

- Frosted, centred pill, light and dark; icon + label; highlight behind the current section.
- Tap: highlight springs (with stretch) to the item; navigation starts immediately.
- Hold and slide: dock lifts, highlight follows the pointer, items grow as it passes.
  Release opens the nearest item; dragging well away from the dock cancels.
- Page change: content slides in the direction of travel; the dock stays put.
- Posts and projects highlight their section; tapping it returns to the list.
- Real links: keyboard, new tab, no-JS, and reduced motion all work.
- Back-to-top and the phone info panel move clear of the dock.

**Non-goals:** Contact/Misc in the dock, restyling the rest of the site, new dependencies.

## Approaches
1. **Native cross-document view transitions + small pointer script (picked).** Pages stay
   independent, existing scripts keep working; unsupported browsers navigate normally.
2. Astro ClientRouter: wider animation support, but every page script would need
   re-initialising after each swap.
3. Single swipeable page: live switching, but loses separate URLs/pages. Rejected with
   "change on release".

**Left to the builder:** spring values, icons, exact sizes.
