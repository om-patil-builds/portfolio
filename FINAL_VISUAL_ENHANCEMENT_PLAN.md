# Final visual enhancement plan · Om Patil

**2027 portfolio direction · 24 December 2026 · Awaiting approval**

**Scope** · This document proposes visual and interaction changes. Application edits, asset replacement and release testing begin after approval.

Keep the opening exactly as composed. Set the light page on pure white and let the small carmine square from the OP mark carry the reader through the site. It marks a point in the career timeline, identifies a selected technology and resolves at the end of the SmartTransit route. Give each of those marks a job. Leave the space between them quiet.

The most valuable changes are synchronizing the timeline, making service changes easy to follow on a phone, making the skills directory easier to scan and bringing the project captures up to date. GeoIntelligent remains the strongest change in scale and lighting on the page.

[Existing visual gallery](design-review/final-polish/index.html) · [Earlier production review](FINAL_VISUAL_POLISH_REPORT.md) · [Home composition](app/page.tsx) · [Portfolio records](content/portfolio.ts)

## What the review found

I inspected the running development site in Chromium at 320, 390, 768, 1024, 1280 and 1440 CSS px. The layout pass used reduced motion, with dark mode at 768 and 1280. I also sampled motion at 390 and 1440 and inspected the live desktop WebGL stage. The measurements below describe the current site. The proposed values are starting points for visual review after approval.

| Current observation | Design response |
| --- | --- |
| The light canvas computes to `#f3f0ec`. The Freelance and Awards bands and the inspector all share the warmer `#e8e5df`. | Separate the white reading surface, quiet section backgrounds and interactive surfaces. |
| At 68% scroll progress the third career marker was active while the line was about 72 px short at 1440 and 71 px short at 390. | Light each marker when the moving line reaches its actual centre. |
| Switching from Business websites to Full-stack applications moved the second heading up 142 px at 1440 and 409 px at 390 by the first 30 ms sample. | Animate both heights together and keep the tapped heading in view. |
| List view leaves CSS3, JWT Authentication and VS Code alone on their own lines at 1440. The unfiltered map rendered 27 nodes and 64 paths. | Give the list a regular rhythm and use the map for relationships. |
| The portfolio preview shows the older starburst and portrait treatment. The current hero uses the OP mark and pixel edge. | Capture the approved build last so the project represents the site visitors are using. |
| The two fields at 390 are only 164 px wide each. At 320 the topic buttons occupy two lines. | Stack fields by available form width, let topics wrap and reserve space for feedback. |

### Boundaries for implementation

- Keep Home → About → Freelance → Skills → Projects → Awards → Contact, followed by the footer. Preserve the seven section IDs, headings, anchors, résumé, social destinations, cases, credits and individual contributions. Use `content/portfolio.ts` as the source of truth.
- Preserve the OP mark and typography. Geist carries headings and body text, Instrument Serif carries the About quote and Spline Sans Mono carries captions and technical details. Keep the local files, weights and existing editorial breaks. The hero retains its geometry, content, portrait crop, pixel edge, shader, replay, calls to action and core stack links. The white canvas carries through the masthead and the cutouts around the portrait.
- Keep the sticky header, progress indicator, skip link, navigation, command palette, X-Ray, theme persistence, Lenis, native links and server-rendered reading order. Keep the existing three case routes, shared transitions and missing-page behaviour.
- Preserve the server-side mail path and the current client contract. Reuse CSS, GSAP/ScrollTrigger, Motion, Three.js and React Three Fiber. Keep the existing component boundaries and dependencies.

## 1 · Canvas, spacing and surfaces

[Current light cover](design-review/final-polish/1440-light/entry.webp) · [Dark cover](design-review/final-polish/1440-dark/entry.webp)

Make the page feel like a carefully typeset sheet. Keep the cover, About, Skills, Projects, Contact and footer white. Use a single faint neutral field behind Freelance and Awards. Keep the full-bleed edges of those fields aligned with the existing section boundaries. Use crisp, opaque fills and one-pixel rules. Confine optical highlights and contact shadows to the imagery and device stages.

| Role | Proposed light value | Application |
| --- | --- | --- |
| Page | `#ffffff` | Body, sticky header, portrait cutout, open space and footer |
| Quiet band | `#f7f8f8` | Freelance and Awards via a dedicated band token |
| Inset | `#f4f5f5` | Inspector and restrained interactive feedback |
| Raised surface | `#ffffff` | Graph nodes and palette, defined by a rule where needed |
| Decorative rule | `#dedfe0` | Dividers and timeline track |
| Control boundary | `#7e8183` | Essential field lines and unselected controls that need an outline |
| Text | `#191918` and `#585650` | Existing ink and secondary copy |
| Signals | `#bd3026` and `#126744` | Existing action red and availability, success and data green |

Ink on white gives about 17.6∶1 contrast, carmine on white 5.8∶1 and the proposed field line on the inset 3.6∶1. Recheck rendered combinations including autofill, pressed controls and the project mats. Retain the dark base `#141516`, low surface `#202123`, raised surface `#292b2d`, coral and mint. Map new semantic tokens explicitly in dark mode. Give the light active control on the dark studio its own high-contrast pair, replacing the hard-coded cream swatch there.

Keep the 1500 px shell cap, 6% desktop gutters, narrower existing breakpoints and 45/48 split. Below the hero, use a 4 px rhythm with 8–12 px between related labels, 16–24 px within a group, 32–48 px between groups and 80–104 px section padding at wide widths. Step down to 64–80 px on tablet and 48–56 px on phones. Align section headings, first text lines and rules to the existing shell. Scope spacing changes to the body sections so shared hero and case rules stay predictable.

**Files** · [app/globals.css](app/globals.css) for tokens, bands, form lines, responsive spacing and studio controls. Check [app/layout.tsx](app/layout.tsx), [Hero](components/hero.tsx), [portrait](components/portrait-dissolve.tsx) and [theme switch](components/theme-switch.tsx) as regression surfaces. Keep the early theme script and the shader’s accent inputs.

## 2 · About and experience

[Desktop baseline](design-review/final-polish/1440-light/about.webp) · [Phone baseline](design-review/final-polish/390-light/about.webp)

Keep the serif opening on the left, aligned with the small heading over the timeline. On the right, set ARobiX Ai, SoftCrowd and the degree as one continuous column. Give dates a consistent baseline beside each 9 px square, then title, role and contribution. Use a 28–32 px rail inset on desktop, 22–24 px on mobile and 32–36 px between entries. Keep “Current · Remote” explicit regardless of scroll position. The degree ends the rail precisely at its marker.

**Scroll treatment.** The current code divides scroll progress into equal thirds while the fill follows the container height. Measure marker centres after fonts settle and on layout changes. Size the rail from first to last centre. Drive its `scaleY` and crossed markers from the same eased GSAP tween progress, including on reverse scroll. Update React only when a threshold changes. Recalculate on ScrollTrigger refresh, font reflow and resize, outside the frame loop.

Let text settle once by at most 6 px over 320 ms with 45 ms between entries. Give the rail sole ownership of continuous movement. Keep all copy readable on entry. Use a complete static rail for reduced motion or failed imports. Rebuild on a live preference change and revert triggers on unmount. Keep `#experience` and `#education` reachable under the header.

**Files** · [career-timeline.tsx](components/career-timeline.tsx), [section-entrances.tsx](components/section-entrances.tsx), [app/globals.css](app/globals.css). Preserve milestone assembly in [app/page.tsx](app/page.tsx).

**Pass when** each marker changes within a few pixels of the line reaching it at every tested width, including after zoom, reverse scrolling and a direct anchor jump.

## 3 · Freelance development

[Current preview](design-review/final-polish/1440-light/freelance.webp) · [Application preview](design-review/final-polish/interactions/service1.webp) · [API sequence](design-review/final-polish/interactions/service2.webp)

Keep the numbered accordion and the 43/50 split. The preview should feel like one fixed frame through which the visitor sees different parts of the work. Preserve the 1.47 frame ratio and give each example the same left inset and top alignment. Keep the small hostname strip, soften the browser shadow and use the existing project colours as flat backdrops.

| Selection | Framing and reveal |
| --- | --- |
| Business websites | Empirical India on blue-grey. Keep the machinery, heading and enquiry action visible. Preserve its 1.44 screenshot ratio. |
| Full-stack applications | GeoIntelligent on graphite. Keep the left headline and globe in the same frame at 1.6. |
| APIs & integrations | Deep green with the existing four-step architecture. Draw the connectors in sequence over 360 ms. Keep the link to `/work/geointelligent-platform#case-arch-heading`. |

**Transition sequence**

1. On activation, update the selected button, `aria-expanded` and `aria-controls` immediately. Keep one panel open and focus on the activated header. Collapse only the vertical stroke of the plus to form the minus over 160 ms.
2. The current `hidden` switch removes layout instantly. Animate the outgoing and incoming content wrappers together from their measured heights over 280–340 ms. Restore natural height on completion. Make the closing panel inert immediately, then hide it when settled. Preserve the no-script rule that exposes every description and case link.
3. On desktop, keep the outgoing frame until the incoming image decodes. Reveal the new image across the frame with a straight horizontal mask over 420 ms and a scale change from 1.025 to 1. Keep browser chrome stationary. Retire the old `develop` animation where the new mask takes over. Limit `settle` to the incoming copy. On failure, keep the matching project link and a readable fallback.
4. At 720 px and below, include the active preview in the expanding panel. Track the activated header as the previous panel shrinks so it stays below the sticky bar. Allow native scrolling to interrupt. Remove the competing early `scrollIntoView` jump. On a quick second selection, cancel stale tweens and image callbacks and continue from the visible heights.

**Files** · [service-showcase.tsx](components/service-showcase.tsx), [app/globals.css](app/globals.css). Reuse the delegated surface highlight in [home-pointer-motion.ts](components/home-pointer-motion.ts) and the existing service-to-project mapping.

**Pass when** rapid 1 → 3 → 2 selection leaves one correct image, description and link, with no blank frame, focusable hidden link or clipped headline. Check reopening the first item from the bottom on a phone.

## 4 · Technical skills and inspector

[List baseline](design-review/final-polish/1440-light/stack.webp) · [Ecosystem baseline](design-review/final-polish/interactions/ecosystem.webp)

**Tiles.** Keep List as the default, the four disciplines, All and the current filters. Replace the loosely wrapped buttons with a compact grid inside each discipline. At a directory width near 770 px, use four equal tracks, 8 px gaps, 48–52 px minimum height, 4 px corners and left-aligned 20 px masks. Step to three and two tracks by available space. Allow long labels such as JWT Authentication to wrap naturally. At 320 px use the remaining width for text and let a long tile span the row if necessary. Retain source and tab order.

| State | Treatment |
| --- | --- |
| At rest | White face, fine neutral edge, ink glyph and label. Keep group headings stronger than tile outlines. |
| Hover or keyboard focus | Tint the local mask with its existing `--brand` colour, lift the glyph 2 px and strengthen the edge over 160 ms. Give pale JavaScript and React marks a small dark backing where needed. Keep labels in ink and the focus ring visible. |
| Selected | Retain the high-contrast inverse tile, `aria-pressed` and a small OP square in a reserved corner. Preserve legible monochrome marks. Layer matches keep their underline. |
| Touch or forced colours | Use immediate pressed feedback. Preserve names and system selection outlines even when masks are hidden. |

**Inspector.** Retain the 61/34 layout at full width. Set the role and layer on a common baseline above the icon and name. Follow with the summary, connected skills, verified project links and Client / Server / Data sample, separated by hairlines and 20–24 px gaps. Give links a visible underline and generous line height. Omit empty evidence groups. Animate the changed title and summary by 4 px over 180 ms. Keep the existing console sample and its accessible final text. Announce the selection once on activation. Hover previews should leave the selected record intact.

Keep the inspector sticky above 1120 px only when it fits below the header. Let it flow normally on shorter screens. On phones, retain a single inspector below the directory and bring it into view on deliberate touch selection. For keyboard users, provide a focus-visible “View details” link at the chosen tile and a return link to that tile from the inspector. Keep focus stable if a related skill changes the list of links.

**Map.** Keep the existing measured SVG, node buttons, legend, responsive tiers, layer anchors and all connections. Let focus and hover emphasize immediate neighbours. Reduce the moving dash from three 1.5 s cycles to one 600 ms pass on selection, then hold a clear static path. Keep unrelated paths faint. Recompute geometry after layout changes and reuse it when only emphasis changes. Keep `Expertise` in charge of selection. Preserve filter resets, layer controls, related skills, case tags, `/?skill=MongoDB#stack` and `portfolio:select-skill`.

**Files** · [expertise.tsx](components/expertise.tsx), [ecosystem-graph.tsx](components/ecosystem-graph.tsx), [technology-icon.tsx](components/technology-icon.tsx), [stack-console.tsx](components/stack-console.tsx) and [app/globals.css](app/globals.css). Scope tile effects to Skills to protect the hero ribbon. Reuse [skill metadata and matching](lib/skills-ecosystem.ts) and [local masks](public/stack/).

**Pass when** all 27 skills remain reachable, the full map retains its 64 paths with the current data, endpoints follow resizing, and List → Map → filter → related skill always agrees with the inspector.

## 5 · Featured projects and case studies

[Lead composition](design-review/final-polish/interactions/project.webp) · [Orbit](design-review/final-polish/interactions/orbit.webp) · [Mobile composition](design-review/final-polish/390-light/work.webp)

Keep the full-width GeoIntelligent laptop and phone, terrain, split notes and case link. Follow with Empirical India and Developer portfolio side by side, stacked in the current order on mobile. Preserve their flatter home presentation and the detailed studio on case pages. Align the two smaller titles, note controls and screen edges. Cool the portfolio’s beige mat to a neutral stone such as `#e3e5e5` so the new white capture has a distinct edge. Keep Empirical India’s blue-grey mat.

**Depth and input**

- Retain the existing camera, lighting, responsive aspect ratios and near-corner compensation. Tune the contact shadow under the laptop and phone so the base reads clearly against the terrain. Keep screenshot pixels sharp and reflections away from text.
- Make the current GSAP entrance a single 520–620 ms crop release with at most 2% scale. Apply the mask to the image area so focused switches and Reset remain fully visible. Preserve the still until the first textured frame and crossfade over about 240 ms.
- Start from the existing hover limits of 0.052 rad yaw and 0.035 rad pitch on the lead. Halve hover travel on the two smaller stages. Blend hover out during drag so pointer offset and manual orbit do not add a second rotation. Preserve the grabbed pose, current ±0.38/±0.16 rad drag bounds, damping, inertia and Reset. On cancel, lost capture or blur, release cleanly. Keep orientation user-controlled.
- Keep Both / Desktop / Mobile wherever captures exist. Preserve the conditional video path, static case links, project index, Overview / Project details / Architecture, section highlights, next case, browser history and title/figure transitions. Honour existing collaboration credits, including the teammate’s later interface and animation work on GeoIntelligent.

### Capture list after approval

| Project | Current files under `public/work/` | Refresh direction |
| --- | --- | --- |
| [GeoIntelligent](https://geointel-five.vercel.app/) | `geointelligent/home.webp` 1440 × 900 and `mobile.webp` 390 × 844 in the same folder | Recapture both at matching viewports from the real project. Wait for the globe and typography to resolve. Choose a frame that keeps the headline and primary action readable. |
| [Empirical India](https://www.empiricalindia.com/) | `empirical-india.webp` 1440 × 1000 | Capture the real machinery frame once its carousel settles. Retain desktop-only presentation and the current crop. |
| Developer portfolio | `portfolio/home.webp` 1440 × 900, `portfolio/mobile.webp` 480 × 1186 and `portfolio/share.png` 1200 × 630 | Recapture the approved production hero last, after the white canvas and portrait settle. Review the social crop separately. Keep OP, name, actions and portrait readable without browser or development UI. |

Use real browser captures with loaded fonts and images. Check that external sites still represent the documented work. Keep the existing verified image wherever access, content or a redesign prevents an accurate replacement. Record any retained archive in the implementation review. Keep the same viewport ratios and compress each WebP until the next step would visibly soften the interface. Compare at actual rendered size and 2× density. Aim for ≤120 KiB per desktop WebP and ≤65 KiB per phone WebP. Keep alt text, captions, image imports and share metadata accurate. Review each replacement in service previews where used, static figures, WebGL textures and case pages.

**Files** · [project-reveal.tsx](components/project-reveal.tsx), [project-stage.tsx](components/project-stage.tsx), [project-device-3d.tsx](components/project-device-3d.tsx), [app/globals.css](app/globals.css), [project records](content/portfolio.ts) and [work images](public/work/). Check [project.tsx](components/project.tsx), [notes](components/project-notes.tsx), [studio environment](lib/studio-environment.ts) and [case route](app/work/%5Bslug%5D/page.tsx) for parity.

**Pass when** the screen never flashes empty on handoff, both devices stay clear of each other and the switcher at maximum drag, and preview selection or Reset settles cleanly even during a mode change. Verify the same content with WebGL unavailable.

## 6 · Awards and achievements

[Desktop award](design-review/final-polish/1440-light/achievements.webp) · [Phone award](design-review/final-polish/390-light/achievements.webp)

Keep the large first-place result and compact carmine ordinal. Align the SmartTransit heading with the top of the numeral and its source links with the event details across the gutter. Keep Build For Bharat Hackathon 2026, the organizer, the team win, Om’s API testing role and Ganesh’s attribution for accelerator access explicit. Preserve both source destinations and the accessible result text.

Use the existing SVG as the section’s illustration. Set secondary routes in muted ink and align the main route’s bends with the two text columns. Retain the normalized `pathLength` and tie the stop delays to their distances along that path. On entry, trace the carmine route once over 900 ms. Fill the five stops as the line reaches them, finishing with a small square terminal that echoes OP. On source hover or focus, briefly emphasize the square terminal as the link underline draws. Keep the sources as ordinary text links. At phone width use a compact viewBox with fewer bends and readable stops, since scaling the 1200-unit drawing currently makes the route very thin. Show the completed decorative route immediately for reduced motion and no script.

The repository contains no SmartTransit event photograph or certificate. The typographic result and route form the complete default composition. If an authentic, approved image becomes available, place one modest figure beneath the event details with its original aspect ratio, accurate alt text and a caption identifying the event and source. Omit empty frames, fabricated credentials, stock trophies and invented claims.

**Files** · [Awards in app/page.tsx](app/page.tsx), [app/globals.css](app/globals.css) and the existing `data-entered` trigger in [section-entrances.tsx](components/section-entrances.tsx). Add an optional asset reference to [the award record](content/portfolio.ts) only when supplied.

**Pass when** the result is immediately readable at 320 px, the route stays clear of source links and the section works with every animation disabled.

## 7 · Contact and footer

[Current contact](design-review/final-polish/1440-light/contact.webp) · [Dark mobile contact](design-review/final-polish/390-dark/contact.webp) · [Submission state](design-review/final-polish/interactions/send-message.webp)

Keep the open white split and oversized “Let’s talk” on the left. Align availability with Quick inquiry and use a short rule to give the form a clear starting point. Retain the link to `#inquiry-name`, email, copy feedback and manual fallback, phone and social profiles. Keep persistent labels above 16 px inputs, 48 px minimum field height, 20–24 px spacing and a vertically resizable brief. Stack name and email when the form has less than about 440 px of usable width. Let topic buttons wrap as whole labels with a clear pressed underline.

On focus, strengthen the label and draw a second 1 px accent line from the left over 160 ms. Retain the keyboard outline. Keep entered values legible through browser autofill, errors and theme changes. Reserve room for two lines of status text beside Send Message, moving it below the button when narrow.

| State | Interaction and feedback |
| --- | --- |
| Idle / editing | Preserve the selected topic and “Direct to my inbox”. Keep the send target stationary. |
| Invalid | Focus the first failing field with native validation. Associate the message with the field and clear its stale error as the visitor edits. Keep all other values. |
| Sending | Keep the button width stable, preserve `aria-busy`, lock repeat submissions and keep fields readable. Use the current arrow-to-spinner treatment and a text status. Use a static indicator with reduced motion. |
| Accepted | Show the existing success text and a restrained teal check. Reset fields and the default topic only after a successful response with `ok: true`. |
| Rejected, offline or timed out | Retain the draft and topic, expose the server message or delivery-unconfirmed status, and re-enable manual retry. Avoid automatic resends. |

Keep the existing polite status region and copy announcement. Retain `POST /api/contact`, JSON and native form submission, field names, limits, hidden topic and honeypot, origin and size checks, rate limiting, configured Gmail SMTP transport, fixed recipient and visitor Reply-To. Treat the [contact route](app/api/contact/route.ts) and [shared validation](lib/contact.ts) as regression checks. Keep credentials server-side.

Finish with a single fine rule and 28–32 px of breathing room. Align the smaller OP, name and location at left, résumé download, View PDF and Back to top at right. On mobile, keep identity on the first row and group the three actions below in reading order with clear touch spacing.

**Files** · [contact-tools.tsx](components/contact-tools.tsx), [Contact in app/page.tsx](app/page.tsx), [shell.tsx](components/shell.tsx), [social-link.tsx](components/social-link.tsx) and [app/globals.css](app/globals.css).

**Pass when** keyboard and touch users can complete, correct and retry a message without losing text. Opening the palette, changing theme or switching motion preference must retain a partially completed form.

## 8 · Shared interaction rules

| Interaction | Proposed behaviour |
| --- | --- |
| Links and navigation | Retain directional underlines, 160–200 ms colour changes and the active navigation marker. Use the same emphasis for keyboard focus. |
| Arrows | Reuse the existing SVG directions. Move outbound arrows 2 px right and up, vertical arrows 3 px along their direction over 200–230 ms. Return on exit. Keep the busy spinner independent. |
| Magnetic actions | Retain Motion springs on existing targets with a 6 px horizontal and 4 px vertical cap. Move only the inner label. Release on leave, cancel, press, blur or key input. |
| Section entry | Use a 6–10 px settle over 320–440 ms, stagger up to 50 ms. Keep the opening hero timing. Let project and timeline components own their own transitions. |
| Input preferences | Restrict pointer travel and sheen to fine pointers with hover. Use explicit pressed and focus states on touch and keyboard. Reduced motion settles immediately. Forced colours use visible system outlines and text. |

Use CSS for small state changes, GSAP for coordinated reveals, Motion for spring response and the existing frame loop for 3D. Retain the shared Lenis ticker. Keep the server and first client render identical. In particular, preserve the recent `MagneticInner` fix. Bind `styleEffect` from the label’s own mounted effect so it cannot add `transform: none` before hydration. Cancel pending imports, observers and animation work on teardown.

**Files** · [home-pointer-effects.tsx](components/home-pointer-effects.tsx), [home-pointer-motion.ts](components/home-pointer-motion.ts), [mark.tsx](components/mark.tsx), [section-navigation.tsx](components/section-navigation.tsx), [lenis-provider.tsx](components/lenis-provider.tsx) and [app/globals.css](app/globals.css). Reuse existing behaviour wherever it meets these targets.

## Implementation order after approval

| Phase | Deliverable | Exit check |
| --- | --- | --- |
| 1 · Baseline and white canvas | Capture the current production build, interaction states and performance. Apply light tokens, contrast rules and section spacing. | Compare at 390 and 1440 in both themes. Hero geometry, crop, line breaks, controls and dark appearance match baseline. |
| 2 · Story and services | Synchronize the rail, animate accordion heights and refine the mask. | Re-run the two measured timing cases, reverse direction and rapid selection. |
| 3 · Skills | Apply tile geometry, inspector hierarchy and map emphasis. | Verify all selections and keyboard paths, filtered graphs and mobile return to context. |
| 4 · Work | Refresh external captures, tune the existing stages and check all cases. | Compare stills with textured frames, maximum orbit, mode changes and fallbacks. |
| 5 · Recognition and contact | Refine the route, input feedback, status layout and footer. Harmonize shared motion. | Verify source links, simulated mail outcomes, keyboard use and live preference changes. |
| 6 · Final capture and release review | Capture the approved portfolio itself, update sharing imagery, rebuild and repeat the matrix below. | Review paired images, interaction recordings, accessibility and performance deltas. Record any retained archives and unresolved device checks. |

## Browser testing and release criteria

Run the following on the production build after implementation. Use development mode as a second pass for hydration diagnostics. The [prior QA report](FINAL_VISUAL_POLISH_REPORT.md) provides historical comparisons. Establish fresh numbers before editing since the earlier Lighthouse run predates the SMTP update.

| Coverage | Required checks |
| --- | --- |
| Responsive layout | Sweep Chromium at 320, 380, 390, 720, 721, 768, 920, 1023, 1024, 1120, 1121, 1280, 1440 and 1920 px in both themes. Capture all sections at 390 × 844 and 1440 × 960. Check landscape, 200% zoom, 320 px reflow, virtual keyboard, long labels, sticky offsets, zero horizontal page overflow and visible focus. |
| Browser engines and devices | Exercise the main flows in Firefox, Chromium and WebKit at phone and desktop sizes. Check Safari on iPhone and macOS and Chrome on Android where available. Record physical device and GPU results separately from emulation. Inspect masks, SVG strokes, autofill, touch scrolling, sticky behaviour and view-transition fallback. |
| Navigation and state | Check all seven hash jumps, active navigation, skip link, Ctrl/Cmd+K search, arrow keys, Enter, Escape and focus return. Check Shift+X and typing in fields, system and saved theme, cross-tab sync, résumé download and viewing, copy denial, reload, browser Back and both general and missing-work 404s. |
| Interactive content | Run each section’s pass criteria. Check portrait response, replay and static image, every service, all four filters plus All, each layer, skill deep links and the palette. On all three home figures and cases test available modes, drag, Reset, notes, architecture links, case transitions and next case. |
| Resilience | Test reduced motion at load and during interaction, forced colours, touch-only input, disabled WebGL, slow or failed image loads, background tabs and JavaScript disabled. Preserve readable content, navigation, service links, real project images, case links and native contact submission. Check cold and warm reloads for hydration warnings on the send label and other magnetic targets. |
| Contact | Intercept browser requests to exercise pending, success, invalid input, 429, 502/503, timeout and offline states. Verify one request on double activation, draft retention and reset on acceptance. Use an isolated SMTP fixture or a test-only transport stub for the route, native POST, envelope, Reply-To, validation and rejection paths. Preserve production Gmail host restrictions. Keep live mail out of visual QA. |
| Accessibility | Run axe on both themes, list and map, palette, form states and case pages. Walk with keyboard and a screen reader. Check one announcement per state change, focus order and return, descriptive image alternatives, 4.5∶1 body text, 3∶1 large text and essential controls. Target 44 px touch areas where space allows. |
| Performance | Compare three cold mobile and desktop Lighthouse runs per build using the median. Target LCP ≤2.5 s, CLS ≤0.1 and ≤200 ms interaction latency in representative traces. Investigate initial transfer growth above 5% or repeatable regressions. Inspect actual frame timing during drag and fast scrolling on a GPU device. |

Retain the existing 260 px near-viewport load margin for project 3D, the 1024 px fine-pointer gate, WebGL2 check, 1.75 DPR cap and on-demand rendering. Confirm idle and offscreen canvases stop requesting frames. Keep the portrait’s current loading policy and avoid new fonts, animation packages, eager below-fold media or additional canvases.

Run `npm run lint`, `npx tsc --noEmit`, `npm run build` and `git diff --check`. Serve the optimized build with `npm run start`. Review 390 and 1440 px before/after pairs, short motion recordings and any failed checks before release.
