# Om Patil — Premium portfolio design blueprint

**Design decision.** Open with Om’s name, his existing professional portrait and a direct route into GeoIntelligent. Let the reader move from the person, to the product, to the specific work Om contributed. The contrast between the pale photographic background, the dark jacket and a graphite page can carry the first screen. The strongest engineering detail belongs one click deeper, where there is room to explain it.

## 1. Current portfolio audit

Reviewed the current working tree, including pending portrait, résumé and Empirical India changes. Inspected the actual portrait, project captures, résumé text and historical design comparison. Opened an isolated copy of the current homepage in Chrome at 1440 × 900 in dark mode and 390 × 844 in light mode. These were visual checks of a development build. Production timings, field analytics, device testing and external project destination checks belong to the release phase.

| Area | Current implementation and design consequence |
| --- | --- |
| Architecture | Next.js 16.5 App Router with React 19.3.1, TypeScript and Tailwind 4.3.3. The homepage, shell and project pages render content on the server. Client components handle the console, theme, progress and optional motion. Keep these boundaries. The current caching, partial prefetching and Turbopack settings require no redesign work. |
| Content and routing | `content/portfolio.ts` supplies profile, stack and project records. `app/work/[slug]/page.tsx` generates static paths and metadata from the same collection. `proxy.ts` handles unknown single-segment work URLs before streaming. The earlier `PORTFOLIO_PLAN.md` lists two projects and an obsolete portrait path. The working tree has three projects. |
| First screen | Desktop already has a clear name and a recognizable portrait. The surname gradient, dotted ground, orbit, colored rim and floating console all emphasize the same area. On the narrow capture, résumé actions and social links occupy several rows before the portrait, and the console covers the bottom of the jacket. A horizontal scrollbar is visible. Inspect overflowing elements at implementation baseline before assigning a cause. |
| Work and reading order | The homepage leads from hero to projects, bio, skills, career and contact. Each project repeats a framed preview, stack tags and destinations. The same visual weight makes the small personal-site study look as substantial as the collaborative platform. The case route already supports headings, captions and accurate link sets. |
| Media | Both supplied portrait files are square, 1254 × 1254. The hero selects `public/images/om-enhanced.webp` with a glass OP fallback. GeoIntelligent has real desktop and phone captures. Empirical has a 1440 × 1000 desktop capture. The portfolio screenshot and historical comparison show an earlier monogram-led design. Label those as archival wherever used. |
| Motion and dependencies | GSAP 3.15 and Motion 15 are declared. IntersectionObserver loads GSAP for section and project entrances. CSS also animates headings, icons, preview backgrounds and the orbit. Pointer code moves a glow and particles, tilts cards and portrait, and attracts button contents. Motion also animates the theme icon. Progress uses event-scheduled animation frames. Overlapping effects add complexity while the reader is trying to inspect a still image. |
| Accessibility and discovery | A skip link, semantic section headings, real anchors, labeled console buttons, reduced-motion checks and theme persistence are in place. `lib/site.ts`, robots and sitemap derive indexing from the public origin and preview environment. Fonts are local Geist files reached through a private Next devtools path, a fragile dependency for a production visual identity. |
| Image configuration | The preview emitted a diagnostic for the hero’s requested quality of 95 against the configured default of 75. Compare eyes, glasses and jacket detail at actual display size using the supported default first. Explicitly allow another quality only if inspection justifies its transfer cost. |

### Content and functionality to carry forward

- **Identity and résumé.** Use “Om Patil” and “MERN Stack Developer”. “Freelancer” comes from Om’s brief. Keep the supplied PDF at the case-sensitive path `/OmPatil-Resume.pdf`, including both open-in-new-tab and download actions. Verify the pending files are present in the eventual deployment. Check whether the former lowercase PDF URL has inbound links before release.
- **Contact discrepancy.** The visible address and PDF both give `ompatil0993@gmail.com`. The current `emailHref` opens `ompatil@gmail.com`, affecting the contact panel and footer. Confirm the intended inbox with Om before implementation, then derive the displayed address and mail target from the same field. The site shows `7666126076` and the PDF gives the same number with +91. Preserve the displayed number and use the verified international form for dialing.
- **Social destinations.** Preserve the supplied account URLs and visible link names on phone and desktop. [GitHub](https://github.com/om-patil-builds) · [LinkedIn](https://www.linkedin.com/in/om-patil-6500ab31a)
- **Career details.** The experience, education and credential arrays are empty. The PDF records an onsite MERN Stack internship at SoftCrowd Technologies, Nashik, in January–February 2026, a remote MERN Stack internship at Arobix Ai Pvt Ltd Nashik described as current, and a BE in Computer Engineering at Sir Visvesvaraya Institute of Technology, Chincholi, Nashik, 2023–2027, described as pursuing. Confirm current status and preferred public wording before featuring these. The PDF also describes SkillSwap. Keep it accessible in the résumé and treat a future case study as a separate editorial decision requiring assets and attribution.
- **Interaction contract.** Preserve home, top, work, about, skills and contact anchors, career section targets where records are grouped, direct study URLs, return-to-work and contact links, theme preference, stack selection, progress, social actions, project destinations and the missing-study 404. Keep GitHub and LinkedIn separately focusable. Check anchors from a case page as well as from home.

## 2. Portfolio references and what to borrow

| Developer reference | Specific observation | Application to Om |
| --- | --- | --- |
| Brittany Chiang | Name, engineering role, a single positioning sentence and social links establish identity quickly. | Keep Om’s role adjacent to his name and give his first project a visible entry point. [Portfolio](https://brittanychiang.com/) |
| Lee Robinson | The opening bio offers a compact introduction and a longer reading option. | Give the hero one sentence. Move the rest of Om’s background into About and the résumé. [Personal site](https://leerob.com/) |
| Tania Rascia | Project entries distinguish article, demo and source actions. Each entry exposes the destinations it actually has. | Use explicit “Case study”, “Live demo” and “Source” labels. Empirical gets its public website link. [Project index](https://www.taniarascia.com/projects/) |
| Josh W. Comeau | The homepage gives technical writing and small interactive explorations distinct places in the navigation. | Give the working stack console a home in Skills, where changing a layer answers a question about Om’s tools. [Developer site](https://www.joshwcomeau.com/) |
| Bruno Simon | Driving through the portfolio demonstrates the creative developer’s medium. Interaction is part of the work sample. | Apply the same relevance test to Om. A real location-search workflow demonstrates MERN work more directly than a decorative globe. [Interactive portfolio](https://bruno-simon.com/) |

## 3. Visual system

Think of the homepage as a short photographic profile followed by an illustrated engineering article. Use broad matte surfaces, precise alignments and generous pauses between projects. The portrait and screenshots supply nearly all the color. Carry a single ice-blue accent from the main action through focus rings and text links. Use a small OP wordmark in the header and reserve the existing glass mark for image fallback.

| Token | Dark theme | Light theme | Use |
| --- | --- | --- | --- |
| Page / raised surface | `#101316` / `#191E23` | `#F5F4EF` / `#FFFFFF` | Page field, screenshot matte, console |
| Primary / secondary ink | `#F4F2EA` / `#B5BDC5` | `#171C20` / `#4A545E` | Name, paragraphs, captions |
| Accent / action ink | `#A9D8F1` / `#101316` | `#23546D` / `#FFFFFF` | Filled primary action, links, focus |
| Decorative divider | `#343C43` | `#D2D5D4` | Section boundaries only. Use stronger borders for meaningful control states. |

Design dark first. Keep the current saved-theme → system-preference behavior, including first paint. Use one flat background per section, a one-pixel keyline and 4–8 px corner radii. Keep each product’s original UI colors inside its screenshot.

| Type or space | Specification |
| --- | --- |
| Display | Existing Geist Sans, weight 540–600. Name 60–124 px fluid, line height 0.98–1.04, tracking about −0.05em. Allow wrapping at text zoom. |
| Reading | Section titles 34–64 px, project titles 26–42 px, body 16–19 px at 1.55–1.65 line height. Keep body copy at 55–68 characters per line. |
| Technical text | Geist Mono 13–14 px for code, dates and brief technology labels. Keep navigation and captions in sans. Move licensed WOFF2 files to a stable project-owned asset path during implementation. |
| Grid | Max content width 1200 px. Desktop 12 columns with 24 px gutters, tablet 8 with 20 px gutters, phone 4 with 16 px gutters. Outer margins 20 px on phones, 32–48 px on tablets and at least 48 px on wide screens. |
| Rhythm | Use 4, 8, 12, 16, 24, 32, 48, 64, 96 and 128 px steps. Pair title and summary within 12–16 px. Leave 64–96 px between projects on desktop and 40–56 px on mobile. |

## 4. Page composition and responsive behavior

**Header.** Keep the sticky brand/home link on the left. Order visible links to follow the reading path: Projects, About, Skills, Contact, then the theme switch. Use a flat header with a fine bottom rule. At narrow widths use the existing compact mark with its accessible name. Let navigation occupy its own row when targets cannot fit. Account for both header heights when aligning fragment targets. All destinations remain native links.

**Hero.** On wide screens place the name, role, introduction and actions in columns 1–6. Set the square photograph across columns 8–12 at roughly 360–440 px. Align the eyes near the name’s baseline and leave a full gutter between text and photograph. The image already has soft daylight, glasses, a dark blazer and a pale background. Retain its color, full hairline, shoulders and square framing. A single thin border separates the pale edge in light mode. Render the actual photo as an image with reserved dimensions and the existing descriptive alt. Keep the fallback monogram distinct in its alt text.

| Hero element | Proposed content or behavior |
| --- | --- |
| H1 | Om Patil |
| Role | MERN Stack Developer & Freelancer |
| Introduction | “Full-stack web development, from the interface to the database.” |
| Primary / secondary | “View projects” → `#work`. “View résumé” → current PDF in a new tab, with the existing accessible announcement. |
| Supporting actions | Keep a clearly labeled résumé download beside the view action where space permits. Keep Contact in the header and both social links in the contact area and footer. |
| First phone screen | Name → role → one sentence → actions → portrait. Allow the supporting download to wrap below the actions. Target a 240–300 px square, capped by available width. Start the hero about 32 px below the header. Use natural height so short landscape viewports scroll normally. |

**Selected work, `#work`.** Open with GeoIntelligent as a broad spread. Use a large undistorted screenshot on seven columns and the task, role and links on five. Give Empirical India a second spread with its machinery image and enquiry journey. End with a compact portfolio entry and an archival thumbnail. Use quiet rules between studies. On phones put title and purpose first, then the image, contribution and links in DOM order. Give the case-study link the clearest emphasis. Retain direct demo/source access on the index.

**About and career, `#about`.** Use the supplied first-person bio in a single reading column. Place confirmed experience and education immediately alongside or below it, using role, organization and date on separate readable lines. On a phone use one column. Render credentials when records exist. Group empty anchor targets at the related career section if needed for incoming links. Omit large empty publication-status panels.

**Skills, `#stack`.** Show three plain rows: Client — React, Server — Node.js and Express, Data — MongoDB. Place the existing working console next to the rows on desktop and underneath them on mobile. Keep labels and a short example visible without interaction. Use a stable output height, pressed-state buttons and one announcement of the final sample. This gives the console context and frees the portrait from the overlap.

**Contact and footer, `#contact`.** Use “Contact Om” and one sentence inviting freelance projects and development opportunities. Make the verified email prominent, selectable and allowed to wrap. Follow it with phone, GitHub and LinkedIn. Preserve footer identity, both résumé actions and Back to top. Use text labels for social actions and distinguish the two links with spacing. A native email link already serves the enquiry path.

**Breakpoint checks.** At 1024 px and above, use the full two-column hero and work spread. Between 701 and 1023 px, reduce the portrait to 280–340 px and collapse any spread whose text falls below roughly 36 characters per line. At 700 px and below, use the single-column order above. At 320 px and at 200% zoom let navigation and action groups wrap, use shrinkable grid tracks, and wrap long links and code. Find the element causing horizontal overflow instead of masking it across the document.

## 5. Case-study briefs

Use a common reading order on every existing study URL: return link, title and purpose, contribution, lead figure with caption, short decision-led sections, working destinations, then Contact Om. Make each heading answer a question someone evaluating the work would ask. Alternate full-width product figures with a narrower text measure. Write outcomes as observable product behavior. Add a number only with its source, measurement method and permission to publish.

### GeoIntelligent Platform · /work/geointelligent-platform

- **Opening.** “Find businesses by location and review the leads worth following up.” Identify this as a collaborative project. In the first screen credit Om with the backend and the initial frontend design and implementation. Credit the teammate with subsequent UI refinements and animation.
- **Story.** Walk through category and location selection, discovery through Google Places, then Gemini-generated business summaries for outreach. Use a compact HTML sequence with those three stages. The résumé also describes validation, deduplication, queues and exports. Reconcile its scope with the repository/version shown before choosing one of these as an engineering deep dive.
- **Evidence.** Open with the existing 1440 × 900 landing capture. Place the 390 × 844 mobile capture alongside the responsive discussion. The globe illustrates the landing page. A future capture of a search result with publishable sample data would substantiate the workflow. Avoid adopting marketing numbers visible in the screenshot as Om’s results.
- **Closing.** Give readers both the product and implementation. [Live demo](https://geointel-five.vercel.app/) · [Repository](https://github.com/om-patil-builds/geo-intelligence-platform)

### Empirical India · /work/empirical-india

- **Opening.** Describe the collaborative manufacturing website and the buyer’s task of finding the relevant roll-forming equipment and making an enquiry. Keep the category and the supplied Next.js, React and Tailwind stack.
- **Story.** Organize the study around manufacturing capabilities, product discovery and the enquiry handoff. Use the existing desktop capture at its natural ratio. A detail crop can identify the product navigation and enquiry action. Use a separate, genuine phone capture only after one is available.
- **Attribution.** The current entry documents the public site and stack. Ask Om which pages, components or integrations he personally delivered before adding first-person implementation claims. Pending that detail, publish a concise collaborative project overview. The evidence supports a path to enquiry. Conversion or lead-growth claims would require measurements.
- **Closing.** Use the sole supplied external destination. [Visit the website](https://www.empiricalindia.com/)

### Developer portfolio · /work/developer-portfolio

- **Opening.** Frame the engineering problem around two readers: one scanning for a role match and one investigating implementation. Show how a typed project record supplies the homepage preview, static detail route and share metadata.
- **Story.** Explain one concrete decision per section: server-rendered content, isolated interactive controls, and reserved console output space. Show the current project-record-to-route flow as a short text diagram. Link the accessible theme switch or a code location only after confirming the referenced revision.
- **Evidence.** Use the existing desktop and mobile images as earlier iterations with explicit captions. At implementation sign-off capture matching new views and update alt text and share art together. Report performance improvements only after comparable before/after measurements.
- **Closing.** Keep the live destination pointing to the actual homepage and retain the source link. [Repository](https://github.com/om-patil-builds/portfolio)

## 6. Motion, scrolling and component choices

Give one element ownership of each movement. The page should feel settled while someone reads or clicks. Server-render the final, readable state. Keep anchors, text, controls and the portrait available on first paint, including with optional scripts blocked.

| Moment | Treatment | Fallback and ownership |
| --- | --- | --- |
| Hero arrival | Keep the name and photo instantly visible. A single 280 ms CSS transition can settle the portrait keyline. | Static keyline on touch or reduced motion. No preloader or entrance delay. |
| Project entering view | Use the existing observer and lazy GSAP timeline once per figure. Translate the image frame up to 8 px over 360 ms with power2.out. The caption can settle 50 ms later. | One timeline on the figure. Retire overlapping CSS preview parallax and card tilt. Keep the image legible throughout. |
| Link, pointer and focus | Native cursor. On an actionable case-study link, shift its arrow 2 px over 140 ms on fine-pointer hover. Give keyboard focus a static, equally visible underline and outline. | Keep the hit area stationary. Retire the global pointer glow, dust, magnets and portrait rotation. Touch gets immediate pressed feedback. |
| Theme and console | Theme selection applies immediately. Give the active console button a 120 ms underline and switch the sample immediately. Preserve the pressed state, live announcement and reserved height. | CSS is sufficient for both affordances. Audit remaining Motion imports before considering dependency removal. |
| Scroll | Keep the existing progress indicator, using a single accent and a 2 px line. Native fragments, browser restoration and skip links own navigation. | Reduced motion gets instant anchor movement. Revert timelines and cancel callbacks on preference changes, navigation and unmount. |

**Lenis decision.** Ship native scrolling as the baseline. The route is a linear document with ordinary section anchors, so smoothing adds limited value. If desktop wheel motion later proves distracting in a side-by-side test, trial Lenis on the home route only, behind a reversible flag. Use one timing source, disable competing CSS smooth scrolling, preserve actual URL hashes and focus, and destroy the instance on exit. Exclude touch and reduced motion. Compare wheel, trackpad, Page Down, Home/End, deep links and browser Back. Keep it only if readers prefer it and the baseline interaction and performance checks still pass. [Lenis documentation](https://github.com/darkroomengineering/lenis)

**Three.js decision.** Leave WebGL out of the release. The supplied photograph already gives the hero depth, and the GeoIntel screenshot already contains a globe. Rotating either adds download, GPU and input costs without explaining Om’s contribution. A later user-activated GeoIntelligent study could justify 3D if a spatial comparison becomes essential to the story. Test that idea against a labeled static map first. Any prototype belongs below the study text, loads on demand, stops offscreen, provides an equivalent static figure and disposes its renderer on exit.

| Component reference | Proposed fit and adoption cost |
| --- | --- |
| Magic UI Scroll Progress | Use its thin reading-progress treatment as a visual reference. Restyle the existing route-aware progress component. This adds zero runtime dependencies. [Component](https://magicui.design/docs/components/scroll-progress) |
| 21st.dev Underline Link by Balick | Apply its multiline hover/focus underline treatment to study and footer links. Recreate the small treatment in existing CSS around semantic anchors. Keep an always-visible link cue in body copy. [Component](https://docs.21st.dev/%40balick/components/underline-link) |

**Recommended stack.** Keep the installed Next/React/TypeScript stack, Tailwind and semantic CSS variables, static project data, local fonts, Next Image and scoped GSAP. Keep the current Motion integration until all affected controls pass parity checks. The blueprint requires zero new production packages. Use the installed Next guides for image, font, metadata and route conventions when implementation starts.

## 7. Performance, accessibility and release requirements

| Area | Acceptance criteria |
| --- | --- |
| Speed and stability | Capture a production baseline on home and all three studies. Take the median of three cold mobile Lighthouse runs with the same throttling, browser and build settings before and after. Record LCP element, CLS, transferred JS and image bytes. Target field p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 on mobile and desktop where sufficient data exists. Lab interaction traces can diagnose responsiveness while field data accumulates. [Core Web Vitals](https://web.dev/articles/vitals) |
| Asset delivery | Reserve portrait and screenshot ratios. Match image sizes to actual grid slots and inspect the downloaded candidate at mobile and desktop DPRs. Prioritize only the actual above-fold LCP image per route. Lazy-load subsequent figures. Target ≤ 120 KB transferred for the phone portrait and no increase over baseline initial compressed JS. Compare quality at 1× and 2×. Avoid loading both portrait variants, share images or PDF on arrival. |
| Rendering | Inspect devtools traces during a full scroll and repeated console/theme interactions on a midrange phone. Target zero animation-attributable long tasks over 50 ms, no idle decorative animation loop and stable layout when switching layers. Inspect the production client bundle for duplicate animation code. |
| Accessibility | Target WCAG 2.2 AA. Check both themes for 4.5:1 body contrast, 3:1 large text and 3:1 for meaningful control boundaries. Use visible focus and at least 44 × 44 CSS px for primary touch controls. Verify one H1, logical heading order, descriptive figure alternatives, skip link, meaningful link names and focus clear of the sticky header. Test keyboard-only, a screen reader, forced colors, reduced motion and 400% reflow at a 1280 px starting viewport. [WCAG overview](https://www.w3.org/WAI/standards-guidelines/wcag/) |
| Mobile | Verify 320, 390, 768, 1024 and 1440 px, plus landscape on a short phone. Test Safari on iOS and Chrome on Android, real taps, system text enlargement and orientation change. No clipped focus, sideways page scroll, obscured faces, hover-only controls or phone mockups hiding important screenshot content. |
| Search and sharing | Preserve meaningful server-rendered text, unique per-route titles/descriptions, stable paths, canonical URLs and OG/Twitter metadata. Verify the approved production SITE_URL, preview noindex and robots behavior, sitemap with four public URLs, image responses and real 404 status on an unknown work slug. Review the favicon and social crops for current identity. Use a 1200 × 630 share composition per study when preparing final assets. |
| Functionality | Test the complete journey from home → each study → live/source where supplied → back to work → contact. Check email recipient, dial target, both social destinations and that view/download deliver the same PDF. Check saved theme across reload and every console option with keyboard and touch. With JS disabled, check all reading paths, project links, résumé and contact. |

## 8. Phased implementation roadmap

| Phase | Work | Exit condition |
| --- | --- | --- |
| 1 · Establish the baseline | Inventory current URLs, content and outstanding asset changes. Capture both themes, production measurements and mobile overflow source. Resolve email destination, current career wording and Empirical attribution with Om. | Reference captures, measurements and verified copy are available. Unconfirmed details stay out of public claims. |
| 2 · Set the visual foundation | Define theme tokens, stable local fonts, reading measures, spacing, responsive shell and navigation. Prototype the hero with the supplied square photo and actual action labels. | At phone, tablet and desktop sizes, name, role, portrait and primary action read in order. Both themes pass contrast and zoom checks. |
| 3 · Build the project reading path | Apply the three treatments to the shared index and case route. Preserve exact slugs, typed records and destination lists. Move the existing console to Skills and integrate approved career information, contact and résumé actions. | Each study identifies the product and the documented contribution. The full reading path works with JavaScript disabled. |
| 4 · Refine interactions | Consolidate entrance ownership, simplify pointer effects and add the link, theme and console states. Compare native scrolling on touch and desktop. | Keyboard, touch and reduced-motion paths pass. Scrolling and reading settle without competing movement. |
| 5 · Verify and release | Run existing ESLint, TypeScript checks and a production build. Execute the release matrix above, compare baseline traces, inspect updated share previews and test the PDF in deployment preview. | Resolve regressions before publishing. Record actual results alongside the comparison captures. Publish indexing metadata only for the approved origin. |

The first design review should answer three questions using the real assets: can a visitor identify Om and his role immediately, explain his part in GeoIntelligent after a brief scan, and reach either the résumé or the intended inbox without guessing?

## 9. Implementation record — baseline and visual foundation

The technical baseline and visual foundation are complete. Personal-data sign-off is open. The captures show 390 × 844, 768 × 1024 and 1440 × 900 from left to right, with light above dark. Both sets use local production builds, the same working-tree content and reduced motion for still-image comparison. [Original baseline](design-review/phase-1-baseline.webp) · [Implemented foundation](design-review/phase-2-foundation.webp)

**Overflow diagnosis.** At 390 px, Chrome provided 375 px of layout width and measured a 502 px document. The shared footer’s unwrapped link row caused the excess. Changing only its wrapping and minimum width in the browser reduced the document to 375 px. At 320 px all three case studies also inherited the problem. The footer now wraps at the element responsible. A separate enlarged-text check identified the navigation and console control groups, which now also wrap.

**Shipped.** Shared graphite and warm-paper themes, a 1200 px reading grid, fluid Geist typography, project-owned font files and license, a sticky OP wordmark/navigation bar, and a square portrait with open framing corners. The hero presents the role, project anchor and two distinct résumé actions. The existing stack console sits below the hero composition until the Phase 3 Skills move. Projects, biography, skills, career, contact, footer and study routes share the same surfaces, rules and spacing. The supplied photograph and PDF retain their original bytes. The hero uses the supported responsive image quality and no longer mounts the old pointer decoration. No new application dependency was added.

**Verification.** ESLint, TypeScript and the production build passed. Turbopack’s CSS worker initially failed to bind a local port inside the sandbox. A permitted rebuild with a fresh compiler cache succeeded. Chrome measured zero document overflow at 320, 390, 768, 1024 and 1440 px in both themes, including all three case pages at 320 px. The homepage also fit at all five widths after doubling the root text size. On the page backgrounds, the primary/secondary text contrast ratios are 16.6/9.8 in dark and 15.6/7.0 in light. The navigation fragment targets resolved, the console switched samples, a theme selection survived reload, the résumé served as a PDF and its two link behaviors were present. The homepage and all three study URLs returned 200, the unknown study returned 404, and both metadata endpoints responded.

**Production measurements.** Median of three cold mobile Lighthouse runs per route per build using the same local Chrome and default mobile simulation. Transfer sizes are per audited navigation. The home LCP element was the portrait. On each study it was the lead screenshot. These are local lab measurements. Field INP and visitor p75 data require deployment traffic.

| Route | LCP seconds, before → after | CLS | Script transfer KiB | Image transfer KiB |
| --- | --- | --- | --- | --- |
| home | 1.21 → 1.21 | 0.000 → 0.000 | 157.5 → 150.6 | 89.7 → 89.7 |
| geointelligent-platform | 0.98 → 0.98 | 0.000 → 0.000 | 157.5 → 157.0 | 13.6 → 13.6 |
| empirical-india | 1.28 → 1.28 | 0.000 → 0.000 | 157.5 → 157.0 | 24.5 → 24.5 |
| developer-portfolio | 0.98 → 0.98 | 0.000 → 0.000 | 157.5 → 157.0 | 11.7 → 11.7 |

Measurements were taken before the final text-wrapping adjustments. Deployed field performance, physical iOS/Android checks, screen-reader testing and production-origin metadata remain release checks.

**Owner confirmation.** The displayed address and résumé give `ompatil0993@gmail.com`. The existing email links still open `ompatil@gmail.com`. Confirm which inbox should receive enquiries. Confirm the current Arobix internship and education wording before publishing career records, plus which Empirical India contributions can be attributed personally. The local and international phone formats refer to the same number. Project attribution and public career entries were preserved as supplied.

**Remaining implementation.** Phase 3 covers case-study storytelling, approved career records and moving the console to Skills. Phase 4 covers optional motion refinements. Phase 5 covers release verification and deployment. Both résumé actions still point to the existing PDF. Check legacy inbound links to the older PDF name before release.
