# Om Patil — Developer portfolio

## Design direction

The first screen pairs Om’s name and MERN Stack Developer role with a freestanding portrait frame. The primary action opens Featured Projects. The other hero actions download the résumé, jump to Contact, and open Om’s verified GitHub profile. The Client, Server and Data console overlaps the foot of the frame and changes its code sample on selection.

### Reference review

The reference uses large Geist headings, Geist Mono navigation, navy surfaces, cyan and amber details, a portrait beside the introduction and framed project images. Its skill groups and separate source/demo actions make technical work easy to inspect. These observations came from the rendered hero, skills and projects in Chrome. [Reference portfolio](https://ganeshwakchaure.vercel.app/)

### Art direction

Use electric blue for navigation and primary actions, violet for emphasis and cyan for highlights. Light mode combines pale periwinkle surfaces with dark ink. Dark mode combines midnight blue surfaces with cool-white text. Concentrate gradients in the surname, frame, primary action and showcase matte. Use translucency on the header and compact console. Keep prose on quiet surfaces.

A separate Next.js Image displays the original portrait, contained within its frame without cropping, filters or facial edits. When the original file is absent at build time, show the standalone optical-glass OP artwork. This artwork is a monogram and contains no portrait. The hero atmosphere comes from CSS color and geometry.

## Structure and content

| Section | Purpose and behavior |
| --- | --- |
| Home | Name, role, introduction, projects anchor, downloadable PDF, contact anchor and separate Next.js Image portrait. Use the unmodified source and contain it within the frame. Use the glass monogram when no portrait is supplied. |
| About me | Explain Om’s MERN focus and interest in development opportunities in a short paragraph. |
| Technical skills | Categorize React under Client, Node.js and Express under Server, and MongoDB under Data. Pair each technology mark with its text name. |
| Featured projects | Lead with GeoIntelligent Platform, followed by the developer portfolio. Both use real desktop and phone captures, technology tags, a shareable case study, source links and a live demo. GeoIntelligent credits Om for backend development and the initial frontend design and implementation, and his teammate for UI enhancements and animations. |
| Professional experience | Render supplied responsibilities, organization and dates. Until records exist, display a short publication-status message. |
| Education | Present supplied qualification, institution and dates. Keep a visible empty state while these details are pending. |
| Achievements and certifications | Publish only supplied titles, issuers, dates and optional verification URLs. |
| Contact and footer | Surface approved contact destinations and the GitHub profile associated with this repository. Provide identity, role and a return-to-top link in the footer. |

## Reading and interaction

Recruiters can download the résumé from the first screen. Engineers can follow Projects into a case study or inspect the repository. Featured Projects immediately follows the hero. About uses a short editorial inset, skills form three labeled rows, experience uses a timeline marker, and education and credentials share a divided spread. Contact closes the page with a dark invitation panel. About, Skills, Projects and Contact have direct navigation links. Existing work and stack anchors remain shareable. The case-study route links back to the homepage sections. The header fits a compact navigation row on phones, with an accessible name for the condensed brand.

Content and navigation render on the server. CSS reveals heading segments and technology marks, traces the experience rail, and gives project previews subtle scroll-linked parallax in supporting browsers. GSAP staggers section entrances and sequences the project window and its caption. With a mouse, GSAP also moves the spotlight and hero particles, tilts the portrait rim, and tilts project cards with a gradient border. Motion springs move the contents of the View Projects and Download Resume buttons while their hit areas stay fixed. Console selections briefly scramble the visible code, while the live region announces the final sample. Navigation underlines respond to hover and keyboard focus.

A thin scroll progress line tracks the current document, with requestAnimationFrame updates and cleanup on route changes. Navigation remains native and benefits from smooth scrolling. The header stays in view and anchors leave sufficient clearance. Decorative drift and glow settle after one cycle. Reduced-motion mode uses immediate navigation and turns off optional reveals, floating effects and pointer attraction.

## Implementation and maintenance

- Edit profile, project links, stack samples, career records and approved contact channels in `content/portfolio.ts`. Replace the downloadable PDF when the owner supplies an updated résumé.
- Place the original portrait at `public/images/profile.jpg` and rebuild. The server checks for it before emitting the responsive image. The photograph is never a background or a generated likeness.
- Reuse the existing App Router, TypeScript, Tailwind, GSAP and Motion installation. The project figure and project metadata use the same typed local content. Keep screenshot dimensions available through static imports.
- Use one H1, labeled sections, visible keyboard focus, native links, selectable code and labeled console controls. At narrow widths stack the portrait panel, skills and project card into a single reading column.
- Keep titles, descriptions, sharing images, canonical URL handling, sitemap and robots metadata. Set `SITE_URL` to the approved production origin before enabling indexing.
- Before release, verify phone, tablet and desktop layouts in both themes, download and inspect the résumé, select each console layer, open the case study and project links, check reduced motion, and run ESLint, TypeScript and a production build.

## Review materials

[Before and after at desktop and phone widths](design-review/before-after.webp) includes the previous console layout and the redesigned homepage and project feature. The comparison remains outside the public asset directory.

The built-in ImageGen tool produced [the fallback monogram](public/art/op-glass.webp) using this prompt:

> Studio product photograph of a custom freestanding lowercase “op” monogram sculpted in thick optical glass. One continuous interlocking rounded ribbon, unmistakable o on the left and p descending on the right. Cobalt core, violet refractions and crisp cyan rim highlights. Centered three-quarter view on a deep midnight-blue seamless set, soft contact shadow, generous breathing room. Square composition. Only the monogram, no captions, no additional objects, no people.
