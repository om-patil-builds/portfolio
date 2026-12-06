# Om Patil — Developer portfolio blueprint

**Proposed direction for approval.** Give a hiring manager three things in the first visit: Om’s role, a concrete example of his work, and a direct way to reach him. Build the visual identity around an oversized name, generous margins, and one recurring detail in every case study — a caption that explains an engineering choice visible in the project. That caption should teach the reader something a screenshot alone cannot.

## Starting point

| Inspected area | Current state | Design or implementation consequence |
| --- | --- | --- |
| Runtime and routing | Next.js 16.5.0, React and React DOM 19.3.1. Root-level App Router with a single starter page. | Keep the homepage at `/` and give each substantial case study its own shareable URL. |
| Styling | Tailwind CSS 4.3.3, imported in `app/globals.css`, with the matching Turbopack loader configured in `next.config.ts`. | Define semantic color, type and spacing tokens once in the existing CSS entry point. |
| Fonts and theme | `app/layout.tsx` loads Geist and Geist Mono with `next/font`. The global body rule specifies Arial. Starter colors respond to system dark mode. | Align the body and utilities to the same Geist variables. Adopt one deliberately tested light palette throughout the first release, including native controls. |
| Tooling | npm lockfile, strict TypeScript 5.9.3, root alias `@/*`, ESLint 10.16.0 with Next.js rules. Cache Components and partial prefetching are enabled. | Use typed local content and the current configuration. Verify routes with the existing lint and production build scripts. |
| Content | Starter page, default metadata, favicon and framework SVGs. The repository contains no portfolio entries, résumé or project media. | Om’s name, MERN Stack Developer role and career goal are the supplied facts. Collect evidence before writing public claims. |

The routing, rendering, image, font and metadata recommendations follow the guides shipped with this installation. See the local [App Router guides](node_modules/next/dist/docs/app/getting-started/).

## Design references and decisions

- **Brittany Chiang’s portfolio** makes role, contribution, tools and résumé easy to find. Give Om’s experience entries a similarly direct reading order. Move his strongest project immediately below the introduction so a visitor can evaluate the work in one scroll. [Brittany Chiang](https://brittanychiang.com/)
- **Instrument’s work index** pairs project names with a short account of what changed and links to a deeper story. Use that editorial discipline for each preview. Its single sentence should explain the problem the project addresses before listing implementation tools. [Instrument — Work](https://www.instrument.com/work)
- **Bruno Simon’s portfolio** lets visitors explore by driving, making a development skill tangible through the experience itself. His 2019 edition won the Awwwards Users’ Choice for Site of the Year. Translate that principle to Om’s role with a real interface detail and a short explanation of the underlying implementation. This works in plain HTML and stays readable on a phone. [Bruno Simon](https://bruno-simon.com/) · [Annual Awards Hall of Fame](https://awwwards-2020.tubikstudio.com/hall-of-fame/)

## Homepage and navigation

| Order | Section | Visitor question | Content and next action |
| --- | --- | --- | --- |
| 1 | Header and introduction | Who is this, and what does he do? | Small name link to home. One H1, “Om Patil”, followed by “MERN Stack Developer”. Add a one-sentence first-person introduction once Om supplies it. Lead with “View work” and a secondary “Contact Om” link. |
| 2 | Selected work | What has he built? | Lead with the project that best demonstrates Om’s individual contribution. Show its artifact, purpose and case-study link. Follow with up to two additional projects if the material supports them. |
| 3 | Skills | Where can he contribute? | Group confirmed tools by interface, API/server and data. Use the MERN stack as the starting vocabulary. Attach a short example and link to the relevant case study wherever evidence exists. |
| 4 | Experience | What responsibilities has he held? | Reverse-chronological rows with supplied role, organization, dates, responsibilities and an attributable contribution. Include an accessible résumé link when supplied. Personal work can stand on its own in Selected work. |
| 5 | About | What would working with him be like? | One short paragraph in Om’s voice, grounded in his own account of a technical interest or working habit. Combine this with Skills if there is only a sentence to say. |
| 6 | Contact | How can I start a conversation? | Show an approved email address as selectable text and a mail link. Add verified professional profiles. A professional profile with messaging can serve as the primary contact if Om prefers. |

**Navigation.** Use visible Work, Experience and Contact links, targeting real section IDs. Skills and About sit in the reading flow. Generate section links from the sections actually published. Keep the header in normal flow so anchors, zoomed text and keyboard focus stay clear. On case studies the same links lead back to the relevant homepage anchors. Preserve ordinary browser Back behavior.

**Three ways through.** A recruiter can scan the role, open Experience and reach the résumé or Contact. An engineering lead can go straight from Work to a technical decision and its supporting artifact. A visitor arriving from a shared case study should see Om’s name and contribution immediately, then find “Back to selected work” and “Contact Om” at the end.

**Content readiness.** If only one project is ready, give it the full feature. A short verified entry can link directly to a demo or repository until there is enough material for a case study. Hide empty sections and their navigation links. Release readiness for the career goal means at least one credible work sample and a working contact destination.

## Visual system and responsive composition

Use a warm off-white page and a dark typographic masthead. Align the left edge of Om’s name, the first section heading and the project captions. Keep the introduction compact enough for the start of Selected work to appear on a typical laptop screen. Project images supply most of the page’s visual variety. Reserve solid accent fills for a primary action and use white space and thin rules to group everything else.

| Token | Proposed color | Use |
| --- | --- | --- |
| Paper | `#F8F7F2` | Page background and text on accent controls |
| Ink | `#19231E` | Name, headings, body and primary structure |
| Secondary text | `#4F5F55` | Captions, dates and supporting copy on paper |
| Forest | `#18543E` | Primary action fill, underlined links and focus outlines on light surfaces |
| Surface | `#EDEFE8` | Matte around screenshots with light or irregular edges |
| Rule | `#CFD5CC` | Decorative separators. Use Ink or Forest for essential control boundaries. |

**Typography.** Use Geist Sans for the name, prose and navigation. Use Geist Mono for dates and short technical captions. Set the name at roughly 52–96 px with tight leading, section headings at 30–48 px, project titles at 24–36 px, body at 16–18 px with 1.55 line height, and captions at 14 px. Implement sizes in scalable units with fluid bounds. Cap long prose at about 65 characters per line. Let long titles wrap naturally.

| Width | Composition |
| --- | --- |
| Small, from 320 px | Single column with 16–24 px gutters. Header links can wrap onto a second line. Order each feature as title, summary, image, caption, action. Use a mobile-specific crop when the full interface becomes illegible. |
| Medium, around 768 px | Use 32 px gutters. Place dates beside experience descriptions when space allows. Keep project text and media stacked until both remain comfortable side by side. |
| Large, around 1024 px and up | Center a 1200 px maximum canvas with 48–64 px outer gutters. Use a 12-column grid. In the hero give the name eight columns and the role and actions four. Below, place the lead project description in four columns and its artifact in eight. Keep later entries compact. |

Use a 4 px spacing base. Start with 8 px between title and metadata, 16–24 px within a content group and 56–96 px between sections. Scale gaps with available width. Use consistent modest corner radii on screenshots. On a wide screen, give the extra width to margins so readers retain their place from one line to the next.

## Project showcase and case-study brief

Choose the lead project by asking which artifact best reveals both a user problem and Om’s contribution. A readable workflow, an annotated architecture diagram or a permission-cleared screenshot can each work. For a backend-heavy project, trace one real request through the relevant layers and explain the design choice at the point it matters.

| Case-study beat | Material to gather from Om | Presentation |
| --- | --- | --- |
| Overview | Title, intended users, problem, Om’s role, collaborators and scope | Put the title, a short summary and an exact ownership statement above the first image. |
| Decision | One constraint, options considered, implementation chosen and trade-off | Pair a paragraph with a relevant screenshot crop or a small labeled diagram. Explain what the reader should notice in its caption. |
| Result | Working behavior, public release, verified measurement or lesson learned | Describe the observable result. For a metric, record the baseline, comparison conditions and source before publication. |
| Further inspection | Public demo, source, documentation or another permitted artifact | Give each available destination a descriptive link. End with a route back to Work and a contact link. |

Keep preview images consistently proportioned, around 3:2 where the subject permits. Preserve the full artifact on the detail page if a crop hides context. Use a text-led preview when media is unavailable. Private work can be included with owner-approved wording and cleared visuals. Publish only fields with supplied content.

## Interaction and accessibility

- Underline inline links at rest. On hover, deepen the underline or change the action fill over 120–160 ms. Apply a distinct, immediate focus ring with an offset. Keep the link text and all screenshots visible before any interaction.
- Use native anchor navigation and standard document scrolling. Open case studies in the same tab so browser history works. Honor reduced-motion preferences by disabling optional transitions. All primary tasks should work with JavaScript disabled.
- Target WCAG 2.2 AA. Verify at least 4.5:1 contrast for ordinary text, 3:1 for large text and 3:1 for essential control indicators against adjacent colors. Aim for 44 × 44 CSS px standalone navigation and action targets. Keep hover, focus and visited states legible. [W3C WCAG overview](https://www.w3.org/WAI/standards-guidelines/wcag/)
- Include a skip link, labeled navigation, a main landmark and a single descriptive H1 on each page. Keep headings and DOM order logical at every breakpoint. Each case-study title should be one meaningful link, with external destinations as separate sibling links.
- Describe relevant screen content in alt text and use captions for interpretation. Provide an equivalent text sequence for architecture diagrams. Before release, traverse both visitor journeys by keyboard and with a screen reader, check reflow at 320 CSS px and 200% text zoom, and test reduced motion and forced colors.

## Component and content architecture

| Proposed location | Responsibility | Reuse boundary |
| --- | --- | --- |
| `app/layout.tsx` | Fonts, language, shared header/footer and site metadata defaults | One shell for home and case studies |
| `app/page.tsx` | Compose intro, work, skills, optional experience/about and contact | Derive visible sections and anchor links from available content |
| `app/work/[slug]/page.tsx` | Render a published case study and its metadata | Generate paths from the approved collection. Unknown or unpublished slugs return 404. |
| `content/` | Typed local profile, project and experience records | Share the same titles, slugs, summaries, links and ownership across previews, detail pages and metadata |
| `components/` | Shared header, project preview, figure with caption, experience row and contact links | Extract repeated markup. Keep one-off homepage composition in the route. |
| `app/globals.css` and `public/work/` | Design tokens, global interaction states and permission-cleared media grouped by project slug | One palette and type system, stable asset paths |

**Library choices.** Build the first release with the installed stack. Next.js App Router and React Server Components suit the read-only content. Built-in Link, Image, font and Metadata APIs cover navigation, responsive images, typography and search previews. Strict TypeScript can distinguish a short project preview from a full case study. Tailwind and native CSS cover the grid, fluid type, focus states and transitions. Local records keep small content edits reviewable alongside the site. A CMS becomes worthwhile if publishing moves to a separate editorial workflow. The proposed interactions require no additional runtime packages.

## Search, sharing and performance

- Set the homepage title to “Om Patil — MERN Stack Developer”. Write a concise description using approved public facts. Give each case study a unique title, summary, canonical URL and share image. Create a simple name-based favicon and a legible 1200 × 630 social image. Use the confirmed production origin for absolute URLs.
- Include published routes in the sitemap, configure robots metadata, and keep previews out of indexing. Render meaningful headings, prose and internal links in initial HTML. Inspect a homepage and a deep link in rendered HTML and a social preview before launch.
- Prerender local content. Keep the shell and editorial components on the server. Use responsive image sizes matching the actual grid, reserve dimensions to prevent shifts, and lazy-load offscreen media. Give loading precedence only to the measured largest visible image when appropriate. Use the existing Latin font subsets and measure the effect of the mono face on first load.
- Start with a proposed budget of 200 KB per mobile project preview and 1 MB total transferred on a cold mobile homepage visit before scrolling. Measure the production build on a throttled mobile profile, inspect the request waterfall, and adjust crops or font loading first if the budget is exceeded.
- Target LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 at the 75th percentile for mobile and desktop visits separately. Before launch, use repeated Lighthouse runs for loading and stability and DevTools traces for representative interactions. Check field results once traffic supports them. [Core Web Vitals](https://web.dev/articles/vitals)

## Implementation roadmap

| Phase | Work after approval | Completion check |
| --- | --- | --- |
| 1. Content and selection | Collect Om’s short bio, project evidence, role history if applicable, approved email/profile links, optional résumé and final domain. Select the lead project and write its ownership statement with Om. | Om can trace each public claim to a supplied fact or artifact. The homepage order reflects the material available. |
| 2. Layout and visual foundation | Lay out the homepage and one case study at phone and desktop sizes with real text. Apply the type scale, palette, shared shell and responsive grid. | Name, role and route to work are clear at a glance. A long title and narrow screenshot still read well at 320 px. |
| 3. Work and career content | Populate typed records and case-study routes. Connect previews, skills, experience, résumé and contact as content permits. | From either entry page, a visitor can identify Om’s contribution and reach a valid contact destination. Every visible action works. |
| 4. Quality and discovery | Add production metadata and preview assets, optimize media, run lint and a production build, and perform keyboard, screen-reader, mobile and performance checks. | Verify direct URLs, a missing slug, share previews, measured budgets and both hiring journeys on the production build. |
| 5. Release review | Review final copy, image permissions, domain and deployment destination with Om. Check the published site after authorized release. | Live links, metadata, sitemap, images and contact action resolve on the intended origin. |

**Approval point.** The design decision is a light, work-first homepage with separate case studies and a direct contact path. Implementation begins after Om approves the blueprint. The first content input is the project he most wants a hiring manager to remember, together with what he personally built and one artifact that shows it.
