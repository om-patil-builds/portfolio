# Om Patil · Final visual polish

24 December 2026 · Local production build

[Open the visual review](design-review/final-polish/index.html) · [Approved study](design-review/architectural/review.html) · [Art direction](PREMIUM_ART_DIRECTION_PLAN.md)

The gallery contains 56 paired desktop and mobile captures across both themes, plus ten frames from interaction and accessibility tests. All 66 images decoded successfully in Chromium. Select a section or an interaction, then open its image at full resolution. The page comparisons use reduced motion so the layout can be inspected at rest. The interaction frames show the active effects.

## What stayed fixed

The production app follows the approved seven-section sequence, OP mark, portrait crop and editorial hierarchy. Geist carries headings and body text, Instrument Serif sets the first-person About passage, and Spline Sans Mono identifies captions and technical details. All are local. The computed light background was **rgb(243, 240, 236)**, exactly **#f3f0ec**. Dark mode uses **#141516**.

The résumé, real project screenshots, skill relationships, project links, individual credits and existing case routes remain available. The portfolio project still shows an archived capture of the previous site. The form now submits to the portfolio server. The displayed email address and copy action remain available. One contact test went to the owner’s own Gmail address from a local production build. No deployment was made.

## Interaction review

| Area | Behaviour and visual decisions |
| --- | --- |
| Navigation | The underline grows from the edge the pointer crosses. The current section remains marked through hash jumps and at the end of the page. The header retains command search, theme persistence, skip navigation and the contact action. |
| [Hero](design-review/final-polish/interactions/replay.webp) | Motion springs move the label within a stationary hit area. Targets are capped at 6 px horizontally and 4 px vertically. The arrows follow the action direction. The original portrait stays visible under a WebGL sweep that samples the photo in square cells. Pointer velocity controls a small area of dispersion which resolves when movement stops. |
| [About](design-review/final-polish/1440-light/about.webp) | The quote wraps in three short phrases at desktop width. A thin progress line connects the two internships and the degree. The line ends at the last marker. Entry motion is staggered once as the content comes into view. |
| Freelance | Selecting a service reveals its description and case link with a framed [project screenshot](design-review/final-polish/interactions/service1.webp) or the [API workflow](design-review/final-polish/interactions/service2.webp). On phones the example sits directly below the chosen service. A pointer highlight stays within the preview. |
| [Technical skills](design-review/final-polish/interactions/ecosystem.webp) | All 27 named skills use local icon masks. Hover and keyboard focus bring in brand colours where applicable. Monochrome marks retain contrast, and generic API and MVC symbols use the site accent. The list, filters, map, layer controls, related skills, project evidence and deep links share the selection. |
| [Featured projects](design-review/final-polish/interactions/project.webp) | A restrained crop and scale reveal opens each study. The still image remains until the textured device is ready. Damped motion eases between device positions. Drag has bounded pitch and yaw, with [extra room for the near corner](design-review/final-polish/interactions/orbit.webp) and an explicit reset. The smaller studies retain the flatter presentation. Controls expose the available captures only. |
| [Case studies](design-review/final-polish/1440-dark/geointelligent-platform.webp) | Shared figure and title transitions preserve context in supporting browsers, with the header held in place. Arrows, readable text widths and architecture highlights carry through to the next case. GeoIntelligent credits Om for the backend and initial frontend and his teammate for later interface and animation work. |
| [Awards](design-review/final-polish/1440-light/achievements.webp) | The SmartTransit line draws once. Hovering or focusing a source link picks out the stops. First place is a team result, Om’s role is API testing, and accelerator access is attributed to Ganesh. The links point to [Om’s profile](https://in.linkedin.com/in/om-patil-6500ab31a) and [the teammate account](https://ganeshwakchaure.vercel.app/#achievements). No certificate asset was supplied, so there is no certificate viewer or simulated credential. |
| [Contact](design-review/final-polish/390-dark/contact.webp) and footer | Contact topics have a clear selected state. Labels and rules respond to field focus. Clipboard feedback has a live status and a manual fallback. Social marks, the OP pixel, résumé and return arrow each give a short directional cue. |

## Send Message update

The contact form submits directly to [the contact API](app/api/contact/route.ts). The button shows a progress indicator and prevents double submissions. A live status sits alongside it. On success, the form resets. If sending fails, the visitor can retry with their text intact. The Let’s talk link focuses the name field.

The server uses Nodemailer with Gmail SMTP. The inbox is fixed to the authenticated account, and the visitor’s address is used for replies. Both sides validate the fields. The server also bounds request size, checks the browser origin, rejects a filled honeypot and limits repeated SMTP attempts. Limits apply per server instance. See the [configuration steps](README.md#contact-form) before going live.

In a production build, an isolated local TLS SMTP fixture accepted test messages with the expected envelope, Reply-To header, topic and plain-text body. Tests also covered rejection by the mail server, missing configuration, invalid fields, cross-site requests, oversized bodies, concurrent submissions and the native POST fallback. The 22 browser JavaScript files contained no app password, Nodemailer code or Gmail SMTP configuration.

**Live Gmail verification.** Gmail authenticated the configured account on both supported ports. The portfolio used port 587 with mandatory STARTTLS for a single browser submission. Gmail accepted the test message and the API returned HTTP 200. The [success state](design-review/final-polish/interactions/send-message.webp) appeared in place and the fields cleared. The test verified SMTP acceptance. Inbox placement was not checked.

## Findings corrected during browser review

- A thick laptop base crossed the adjacent phone. The lighter edge, updated placement, contact shadow and automatic framing now keep both screens separate even during rotation.
- A shared small-screen transform placed the secondary phone over the controls by 17–18 px. The two preview layouts now have independent transforms. The repeated bounds check passed for Mobile, Desktop and Both at 320, 390, 721, 768, 1280 and 1920 px on the homepage and portfolio case.
- The full-stack service crop lost the start of its headline. Matching its actual aspect ratio restored the left edge. The API diagram now connects each step.
- The award ordinal, timeline end, compact project controls, hero spacing and case-study line lengths were checked in both themes. The responsive layout sweep found no horizontal page overflow.
- Enabling smooth scrolling used to replace the page wrapper. It now leaves the mounted content in place. Changing the motion preference during a partially filled inquiry retained the typed value.

## Browser and accessibility checks

| Check | Coverage and result |
| --- | --- |
| Layout | Chromium at 320, 390, 721, 768, 960, 1024, 1280, 1440 and 1920 CSS px in both themes. Full page and section captures at 1440 × 960 and 390 × 844 cover the homepage, palette, footer, three cases and missing-work page. |
| Pointer and motion | Verified spring displacement and return, both underline directions, TypeScript changing from ink to #3178c6, portrait replay and pointer response, all seven active navigation states, the three service selections, all three WebGL stages, drag, reset, preview switching, theme change, command search and X-Ray. |
| Keyboard and touch | At 320, 390, 768 and 1280 px tested the command palette, focus return, filters, ecosystem layers, representative skill selections, project notes, architecture links, next case, skill deep links, clipboard, résumé download, validation, X-Ray and 404 recovery. Tested a touch replay and the mobile device switch with motion enabled. |
| Fallbacks | Reduced motion suppresses entrance motion, springs, smooth scrolling and WebGL. [Forced colours](design-review/final-polish/interactions/forced.webp) retained text labels, selection outlines and the skip link. With JavaScript disabled, seven sections, seven fallback navigation links and three case links remained available. |
| Browser engines | Firefox and WebKit at 390 px dark and 1280 px light passed first render, Awards lookup, theme switching and opening GeoIntelligent. |
| Automated accessibility | axe-core 4.14.1 reported **0 violations in 28 checks**. The homepage, graph, palette, three cases and missing-work page were tested at 390 and 1440 px in light and dark with WCAG 2.0 and 2.1 A/AA and 2.2 AA tags. |

These are browser-engine checks on Linux with emulated touch and software WebGL. Physical devices, real GPU frame rates, assistive-technology user testing and a formal accessibility assessment remain outside this verification.

## Performance and build

The portrait renders on demand and stops when idle or out of view. Small screens initialize it on replay. Three.js loads near the projects on eligible fine-pointer devices. The device scenes suspend offscreen and stop requesting frames when settled. GSAP handles section entrances, Motion handles springs, and CSS handles most small visual changes. The subsequent contact update added Nodemailer on the server.

Lighthouse 13.9.1 ran against the local production homepage in headless Chrome before the Send Message update. These are simulated navigation results. They do not measure sustained 3D rendering or real visitor performance.

| Profile | Performance | Accessibility | Best practices | FCP | LCP | Total blocking | CLS | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 0.9 s | 1.2 s | 30 ms | 0 | 418 KiB |
| Desktop | 100 | 100 | 100 | 0.2 s | 0.3 s | 0 ms | 0 | 444 KiB |

Compared with the [earlier production review](design-review/2027/QA.md), the measured transfer increased by 42 KiB mobile and 55 KiB desktop. The initial-page scores stayed at 100 in all three tested categories. The gallery is outside the app’s public directory and adds no page requests.

ESLint, TypeScript without emit, the optimized Next.js build and Git whitespace checks passed. The updated build also lists the dynamic contact route. An initial sandbox restriction prevented the CSS worker from binding a port. After granting local worker access and moving the failed Turbopack cache aside, subsequent builds succeeded.
