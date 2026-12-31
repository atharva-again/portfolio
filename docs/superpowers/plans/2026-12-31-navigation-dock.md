# Navigation Dock Implementation Plan

**Goal:** Replace the top bar with a floating, slidable bottom dock.
**Spec:** docs/superpowers/specs/2026-12-31-navigation-dock-design.md
**Execution:** inline, in one session. No new dependencies; the repo has no test suite, so
behaviour is verified in real browsers (Chromium and Firefox) plus lint, typecheck and build.

## Tasks
- [ ] `app/components/Dock.astro` + `app/scripts/dock.ts`: links, highlight, spring, tap,
      hold/slide, cancel. Replaces `Navbar.astro` in `BaseLayout.astro`.
- [ ] `app/components/PageTransitions.astro`: native cross-document transitions, direction
      derived from dock order; surface, highlight and labels are separate layers.
- [ ] Clearance: `--dock-clearance` used by body, back-to-top and phone info panel; drop
      offsets that only existed for the top bar.

## Review focus
- Slide release opens exactly one page; no extra click navigation.
- Release far from the dock, or a cancelled pointer, opens nothing.
- Ctrl/middle click keeps native new-tab behaviour.
- Back navigation (including cached pages) shows the right highlight.
- Reduced motion, 320px screens, and pages outside the dock (404, Contact).
