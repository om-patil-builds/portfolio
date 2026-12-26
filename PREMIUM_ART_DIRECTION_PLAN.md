# Om Patil · Architectural Editorial

**Approval draft · 23 December 2026**  
[Compare all seven sections](design-review/architectural/review.html) · [Open the interactive prototype](design-review/architectural/index.html) · [Review the current portfolio](design-review/2027/index.html)

## The design decision

Set the opening like a magazine cover. Om’s name and the portrait should be the two things a reader remembers. A square cut from the OP monogram repeats as the period after the name, the edge of the pixel reconstruction and the current stop on the timeline. Let the work supply most of the colour. Reserve the strongest change in scale and lighting for GeoIntelligent.

### What the review revealed

- The seven supplied screens show an earlier About treatment and the current Hero through Awards at 1920 × 1080. The earlier sticky bar obscures project copy. The current version fixes opacity, yet the repeated starburst, scroll badge and red italic endings compete with the portrait. At this width a narrow column leaves the projects looking small. Use a solid header and widen the working area on large displays.
- The current services read as three interchangeable text rows. Skills hide their best feature, the relationship map, behind a small switch. The GeoIntelligent phone overlaps the desktop screen, and the pale frame, stand and backdrop merge. The award wreath gets more space than the team’s actual work.
- The [existing gallery](design-review/2027/index.html), including mobile, dark, contact, cases, map, palette, X-Ray and error screens, shows what to keep. Direct links, a readable static first paint and explicit credit are priorities. On small screens bring feedback close to the selected skill and keep the main actions before the photograph.
- [Ganesh’s portfolio](https://ganeshwakchaure.vercel.app/) makes availability and specialization clear early and connects services to projects and team recognition. Keep that reading sequence. Om’s signature will come from his own portrait, the OP geometry and technical explanations. Leave the terminal, glass panels, counters and client claims with the reference.
- [VISUAL_REFINEMENT_PLAN.md](VISUAL_REFINEMENT_PLAN.md) sets the content and interaction requirements. The current source already has seven sections. Build on those components and their actual data.

## Type, colour and layout

| Element | Direction at 1440 px | Small screens |
| --- | --- | --- |
| Signature | Custom SVG with a circular O and a P sharing a stem, ink plus one carmine pixel | Keep the silhouette legible at 44 px wide |
| Name | Local Geist variable, about 155–170 px, weight 650, tight optical spacing | Single line at about 20vw |
| Titles | Geist, 56–80 px, weight 540–610, tracking around −0.06em | 36–48 px, wrap at words |
| Personal voice | Instrument Serif, one short passage in About | 38–44 px, still selectable text |
| Reading | Geist 17–20 px, 1.48–1.6 line height, up to 55 characters per line | 16–18 px, 16 px minimum form inputs |
| Captions | Spline Sans Mono 11–12 px with measured tracking, short labels only | Normal wrapping, never truncate names |

Keep **#f3f0ec** across the desktop light page with no ambient overlay. Pair near-black #191918 with carmine #bd3026 and reserve green for availability. Dark uses #141516, warm white and coral. Keep project UI colours intact. Use one-pixel rules, compact squared controls, clear active indicators and visible focus outlines. No repeated italic title formula.

Use a 12-column desktop grid, roughly 6% gutters, 24 px gaps and a maximum working width near 1500 px. Step down to eight columns on tablet and four on mobile, with 18–24 px outer margins. Use a 4 px spacing unit, 64–104 px between major compositions and 16–32 px within groups. Avoid forced full-screen sections. Keep the main reading edge aligned across changes of scale.

## Seven compositions in order

1. **Hero · #home** — Solid navigation, OP, active section, command search, theme and contact. Lead with availability, name, MERN role, a short explanation and project and résumé actions. Align profile links and Nashik with the portrait caption. Use the real photograph in a clean monochrome crop. Let a few squares break its left edge while the eyes remain sharp. Put replay outside the photo. Close with six recognizable, linked core technologies.
2. **About · #about** — Begin with Om’s thought about working on both sides of a request. Follow a location search from the React input to the query. Set a single dated timeline opposite it. Name ARobiX and SoftCrowd prominently to distinguish two similar internship titles. End with the in-progress degree. Preserve #experience and #education.
3. **Freelance development · #freelance** — Pair three expandable service titles with one live example area. Business websites shows the Empirical India catalogue entry point. Full-stack shows GeoIntelligent. APIs shows a diagram of the Places and Gemini workflow. Keep the relevant case link and inquiry within reach. On phones move the example directly after its open row. These are capability examples, with no implied client relationship.
4. **Technical skills · #stack** — Make the 27-skill index scannable with named icons and four disciplines. Place the ecosystem map switch next to the title. Highlight one skill, its immediate connections and projects that actually use it. Share selection between filters, console layers, diagram, links and URL. Retain text for every icon and a fully operable list alongside the map.
5. **Featured projects · #work** — Open with a wide dark studio scene. Light the metal edge, ground the hardware with a contact shadow and keep glass reflections off the text. Show the real GeoIntelligent desktop and mobile captures at readable sizes. Explain the search, API orchestration and data storage. Credit Om for backend and initial frontend, his teammate for UI refinement and motion. Follow with a paired industrial website and personal portfolio spread. Preserve all three cases, notes, architecture, external links, device modes, orbit/reset and static previews. Never invent a missing mobile capture.
6. **Awards & achievements · #achievements** — Use a transit-line illustration and the event name alongside a typographic first-place result. Separate the team’s win, Om’s API testing and teammate-reported accelerator access. Link to [Om’s LinkedIn activity](https://in.linkedin.com/in/om-patil-6500ab31a) and [Ganesh’s project account](https://ganeshwakchaure.vercel.app/#achievements). The posts support first place at TenAI’s Build For Bharat Hackathon 2026. The teammate page identifies SmartTransit and accelerator access. No certificate, prize amount, funding or independent organizer verification is implied.
7. **Contact · #contact** — Close with a large invitation and a directional arrow that echoes the buttons. Prioritize the actual email address, copy action, phone and profiles. Place a short, labeled inquiry alongside them with three topics and explicit mail-app handoff. Finish with OP, location, résumé and return to top.

## Motion and interaction

| Trigger | Treatment | Fallback |
| --- | --- | --- |
| Arrival | Name settles by 8 px in 420 ms. Portrait is visible on first paint. One short reconstruction runs along the edge. | Static image, complete headline |
| Portrait replay and pointer | A roughly 850 ms sweep of sampled pixels resolves back to the photograph. Keep the pointer field local and fade on exit. | No canvas work on constrained devices, forced colours or reduced motion |
| Section entry | Reveal a rule or a line once over 320–460 ms. Progress the career line with the text. | All content visible without observers or scripts |
| Focus, hover or selection | Shift arrows 3 px, draw an underline in 160 ms and change examples in 240 ms. Reserve image dimensions. | Instant state change and explicit selection |
| Project inspection | Keep camera movement user-controlled. Match figure geometry during case transitions. | Static, correctly proportioned screenshot and ordinary links |

Use transform and opacity where possible. Pause offscreen work. Never intercept native touch scrolling or keyboard focus. Honour reduced motion throughout, including smooth scrolling. No looping hero, cursor replacement or scroll lock.

## Delivery and approval

**Review stage now.** Open the HTML files directly in a browser from the repository. The study reuses local fonts, photos, project images and the résumé. It leaves the app, dependencies and public assets untouched. Approve the visual system, portrait edge and project presentation before production work.

The [gallery](design-review/architectural/review.html) pairs the 1440 px and 390 px proposals. Choose Compare desktop or Compare mobile to place the existing design beside the proposal. Click a capture to inspect it at full size. The archived portfolio screenshot within the third project intentionally shows the current design.

In the [prototype](design-review/architectural/index.html), try the portrait replay, API service, ecosystem map, device switcher, architecture notes and case studies. The portrait uses a canvas animation and the devices use CSS. The prototype uses a snapshot of the skill graph and case data, opens cases in dialogs and limits command search to sections and skills. The production shader, orbit controls, route transitions, full palette, X-Ray and deep links stay in the existing app until integration.

**Study verification.** Chromium checks covered 320, 390, 721, 768, 960, 1280, 1440 and 1920 px. The light canvas computed to rgb(243, 240, 236). The seven sections and controls fit without horizontal page scrolling. All 42 gallery combinations loaded at desktop and mobile widths. Automated axe checks on the initial study at 390 and 1440 px reported no violations for the WCAG A/AA rules tested in either theme. These checks cover the prototype only. Physical-device testing, production performance and full accessibility review remain for integration.

**After approval**

1. Preserve baseline captures. Extend the shared theme, local font setup, Mark, shell, navigation and footer. Keep one navigation source, sticky offsets, skip link, shortcuts, palette, saved theme, X-Ray and no-script links.
2. Recompose the home sections around `content/portfolio.ts`. Keep the server-rendered reading order and isolate stateful interactions. Reuse the timeline, skill metadata, graph and console. Keep the existing GPU shader and tune its mask, velocity and idle behaviour.
3. Tune the lazy desktop Three.js stage, lighting and camera against the approved static scene. Keep the current WebGL checks, image dimensions, offscreen suspension and low-motion fallbacks. Carry the type system through all case pages, architecture links, next-project navigation, shared transitions and both missing-page paths.
4. Review production renders at 320, 390, 768, 1280, 1440 and 1920 px in both themes. Compare text breaks, portrait crop, actual screen legibility, active states, scroll position and device alignment against the approved study. Verify keyboard, touch, reduced motion, forced colours, no JS, deep links, all project modes, résumé, copy and draft creation. Run accessibility checks, lint, TypeScript, build and performance comparisons using the [previous QA report](design-review/2027/QA.md) as a baseline. Treat visual review as a release criterion.
