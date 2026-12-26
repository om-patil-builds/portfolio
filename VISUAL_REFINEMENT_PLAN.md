# Portfolio visual refinement • 2027

Revised implementation brief for Om Patil. This replaces the earlier six-section proposal. The source of truth for personal facts is Om’s portfolio, résumé and confirmed contributions.

## Direction

The [reference portfolio](https://ganeshwakchaure.vercel.app/) moves from identity and background through freelance services, technical evidence and project examples to team recognition and contact. Adopt that reading order. Keep Om’s own projects, education, internship details, availability and social destinations. Leave out the reference’s terminal, personal figures, client list and individual claims.

Keep the desktop light canvas at **#f3f0ec** as defined by the current site’s --page token. Remove the ambient washes and pointer lighting. Use dark ink, a carmine accent and a restrained green availability signal. In dark mode use charcoal, warm white and coral. Pair expressive display type with clear sans-serif text and small monospaced annotations. Build hierarchy with scale, alignment, whitespace and precise rules. Reserve translucent surfaces for navigation and controls. Avoid floating widgets over the portrait, repeated card grids and layered shadows.

## Reading order and destinations

| Order | Section | Anchor | Composition and content |
| --- | --- | --- | --- |
| 1 | Hero | #home | Name-led masthead, role, availability, concise introduction, project and résumé actions, profile links and an unframed interactive portrait with a separate replay control. |
| 2 | About Me | #about | Personal introduction alongside one vertical timeline with both MERN internships and the in-progress computer engineering degree. Keep #experience and #education as internal destinations. |
| 3 | Freelance Web Development | #freelance | An editorial service list tied to actual work on responsive websites, MERN applications and API integrations. Provide a direct route to discuss a project. |
| 4 | Technical Skills | #stack | Group all 27 skills by discipline. Keep the interactive graph, filters, stack console, related skills, project evidence and deep links synchronized. |
| 5 | Featured Projects | #work | Lead with GeoIntelligent, then pair Empirical India and the personal portfolio. Keep ownership explicit, 3D and static previews, controls, notes and all case studies. |
| 6 | Awards & Achievements | #achievements | Give team recognition a dedicated spread. Verify the SmartTransit hackathon result, accelerator access and Om’s part separately. Publish only supported contributions and distinguish team results from personal work. |
| 7 | Contact | #contact | Direct email, copy action, phone, social links and a compact inquiry form that clearly hands off to the visitor’s email app. |

## Shared experience

- Drive the sticky navigation and command palette from one ordered list. Keep links readable over photographs, text and project stages. Make the active destination evident and allow room for the header when jumping.
- Carry the type, palette and spacing into project pages, architecture diagrams, next-project navigation, footer, keyboard palette, X-Ray and 404.
- Keep GPU portrait reconstruction, lazy desktop 3D, Lenis, section reveals, GSAP timeline and shared route transitions. Preserve static previews and reduced-motion behavior. Use visible focus and native controls. Avoid requiring hover for information.

## Implementation and review

1. Capture the original production site before source edits. Record existing sections, embedded achievements placeholder, case pages and utility states. Freelance and standalone awards have no prior sections.
2. Implement the ordered content, navigation, page compositions, dark theme and adaptive controls. Review for truthful attribution and remove stale styling.
3. Capture the revised production site by section on desktop and mobile in both themes. Inspect narrow phones, tablet and desktop breakpoints, including 320, 768, 1280 and 1440 CSS pixels.
4. Exercise anchor navigation, keyboard and palette actions, theme persistence, reduced motion, portrait, skills, project modes, case links, contact and résumé. Run automated accessibility and performance checks and document any limitations.
5. Run ESLint, TypeScript and the production build. Deliver screenshots and verification notes separately from the website assets.
