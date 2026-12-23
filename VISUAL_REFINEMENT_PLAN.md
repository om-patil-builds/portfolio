# Visual Refinement Plan — Editorial Architectural Portfolio (2027 Aesthetic)

**Status:** Proposed — Awaiting User Approval  
**Scope:** Complete visual design audit and refinement blueprint across every page, section, surface, and interaction (`/` Homepage, `/work/[slug]` Case Studies, `404` Not Found, Global Header/Footer, Command Palette, and Shift+X X-Ray).  
**Rule:** Preserves 100% of authentic copy (`content/portfolio.ts`), working features (Lenis scroll, WebGL2 portrait pixel reconstruction, R3F 3D project device mockups, synchronized interactive Skills Ecosystem, GSAP Career Timeline, `Ctrl/Cmd+K` Command Palette, `Shift+X` X-Ray, View Transitions, Theme Switcher, Résumé download, and accessibility/performance budgets). **No application source code is modified until this direction is approved.**

---

## 1. Visual Design Audit: Why the Current UI Feels Plain & Dashboard-Like

Inspecting the live Phase 1–6 builds in light and dark modes alongside the portfolio's layout and design tokens (`app/globals.css`) highlights six structural causes behind the current "white, bordered, repetitive dashboard" impression:

1. **Universal 1px Box Borders (`--line: #e4beb9` / `#5b403d`):**  
   Nearly 15 selectors share `border: 1px solid var(--line)` (`glass`, `inset`, `header-inner`, `switcher`, `chip`, `button`, `skill-cell`, `metrics > div`, `career-grid article`, `about-domains > div`, `contact-links a`). In light mode, `#E4BEB9` reads as a faint pinkish wireframe grid over white cards (`#FFFFFF`) on near-white ground (`#FBF8FC`), giving every section the visual cadence of an admin SaaS panel rather than an award-winning creative developer's showcase.
2. **Over-cluttered Portrait Frame (`Hero` -> `.portrait-card`):**  
   Om's studio photograph (`/images/om-enhanced.webp`) is doubly framed inside `.portrait-card.glass` and `.portrait-pane`, capped with a toolbar header and bottom caption bar, and obstructed on the lower corners by two floating HUD widgets: a `.reconstruct-btn` capsule over his right sleeve and a `.prism-3d` (`HeroPrismStage` + `3D PRISM` badge) sitting over his left shoulder/jacket. Removing `.prism-3d` and pill buttons off the photograph allows the portrait and GPU reconstruction shader to breathe as a clean, gallery-grade centerpiece.
3. **Low Luminance & Tonal Range:**  
   - **Light theme:** `#FBF8FC` ground vs. `#FFFFFF` card (`~1.04:1` contrast) lacks atmospheric depth; separation relies almost entirely on borders instead of tonal stepping, ambient radial lighting, or soft contact shadows.  
   - **Dark theme:** `#131316` ground with `#1F1F22` surfaces and `#5B403D` rose-brown borders feels flat and murky rather than deep architectural obsidian with crisp specular glass highlights.
4. **Identical Section Rhythm & Card-Grid Repetition:**  
   Every homepage section is separated by the same `96px` vertical padding and `1px` horizontal rule (`border-bottom: 1px solid var(--line)`), and every data block settles into bordered multi-column grids (`metrics` = 3 equal boxes, `project-row` = boxed left/right 2-column grid, `about-domains` = 3 equal boxes, `expertise` = 27 bordered cells inside 4 bordered tiers inside a bordered container, `career-grid` = 3 equal bordered boxes, `contact` = 2 bordered panels).
5. **Restrained Typographic Hierarchy:**  
   `Red Hat Text` at `56px` (`H1`) and `44px` (`H2`) over `15px` body provides functional legibility but lacks editorial drama, negative-space tension, and focal contrast across viewports (`1280px`–`1920px`).
6. **Utility-First Case Studies & 404 Page:**  
   `/work/[slug]` opens with a standard boxed hero and stacked bordered panels, while `app/not-found.tsx` is a single `32px`-padded `.glass` rectangle with centered utility links.

---

## 2. Core Visual Direction: "Luminous Mineral & Obsidian Editorial"

The refined aesthetic replaces boxed wireframes with **architectural hierarchy built on luminance contrast, borderless frosted glass, asymmetric editorial layouts, and disciplined accent color**.

### A. Sophisticated Colour Architecture (Light & Dark)

Preserves the signature **crimson (`#93000B` / `#FF6B6B`-mineral coral in dark) + deep teal (`#006A63` / `#5CE1D2` in dark)** heritage from the Stitch system while eliminating muddy brown/pink wireframes:

| Role | Light Theme ("Warm Alabaster & Smoked Mineral") | Dark Theme ("Deep Obsidian & Specular Slate") | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas Ground (`--bg`)** | `#F4F1EE` (warm architectural stone, not stark sterile white) | `#090A0F` (deep midnight obsidian) | Eliminates sterile glare; gives white glass surfaces true luminous lift |
| **Atmospheric Wash** | Soft diffused warm-ivory & pale-cyan ambient radial aura (`3–5%` opacity) | Subtle deep indigo-teal & crimson-ember volumetric glow (`6–9%` opacity) | Creates studio lighting depth without noisy gradients |
| **Elevated Surface (`--surface`)** | `#FFFFFF` / `rgba(255, 255, 255, 0.72)` with `backdrop-filter: blur(22px) saturate(135%)` | `#12141C` / `rgba(20, 23, 34, 0.68)` with `backdrop-filter: blur(24px) saturate(140%)` | Real multi-plane depth where cards/panels float via blur + shadow, not thick outlines |
| **Recessed Band (`--surface-low`)** | `#EAE5E0` (muted warm stone for alternating editorial bands) | `#0E1017` (sunken slate band for full-bleed contrast sections) | Replaces `border-bottom` section dividers with alternating tonal planes |
| **Invert / Showcase Band** | Selective deep obsidian band (`#111319` with `#F5F2EE` ink) for Project Showcase or Portrait Stage backdrop contrast even in Light mode | Deep glass studio plinth (`#06070A`) with subtle rim-lit studio vignette | Creates immediate visual drama and breaks the "all-white page" problem |
| **Hairline / Specular Rim (`--line`)** | Top specular highlight `rgba(255,255,255,0.85)` + ambient edge `rgba(24, 22, 26, 0.08)` | Top specular highlight `rgba(255,255,255,0.12)` + ambient edge `rgba(255,255,255,0.06)` | Replaces `#E4BEB9` pink wireframe boxes with authentic glass edge reflections |
| **Primary Ink (`--ink`)** | `#141418` | `#F3F2F5` | Crisp `>14:1` contrast for editorial readability |
| **Muted Ink (`--muted`)** | `#5A565E` | `#9A98A6` | Clean neutral slate (replaces brownish `#5B403D`) |
| **Primary Accent (`--accent`)** | `#A31621` (rich editorial carmine) | `#FF7A70` (luminous warm coral-crimson) | Reserved strictly for key actions, focus states, and single-word emphasis |
| **Secondary Signal (`--teal`)** | `#006E66` (architectural viridian) | `#5CE1D2` (crisp bio-teal telemetry) | Used for interactive pipeline states, live indicators, and active node connections |

### B. Borderless Glassmorphism & Depth Rules
- **No 4-sided colored wireframe outlines:** Replace `border: 1px solid var(--line)` on major containers with **layered ambient shadows + subtle directional top/left specular borders** (`1px solid rgba(...)` bright on top edge fading downward via CSS `mask` or directional box-shadow inset `inset 0 1px 0 var(--rim-highlight)`).
- **3 Elevation Tiers only:**
  1. **Canvas (`z-0`):** Clean stone or obsidian ground with restrained ambient cursor light (`HomePointerEffects`, softened opacity, smooth damping).
  2. **Floating Editorial Plane (`z-1`):** Borderless translucent glass (`blur(20px)`, soft multi-stop elevation shadow) for hero action controls, floating inspector, and active cards.
  3. **Docked Chrome (`z-10`+):** Ultra-thin pill header, Command Palette modal, and Shift+X overlay.

### C. Expressive Typography & Spatial Rhythm
Uses the existing self-hosted font stack (`Instrument Sans`, `Red Hat Text`, `Spline Sans Mono` in `app/layout.tsx`) with stronger typographic contrast—no heavy extra font downloads required, while optionally allowing a lightweight display optical tuning via CSS:
- **Hero Display (`H1`):** `clamp(3rem, 6.2vw, 5.5rem)`, `line-height: 0.96`, `letter-spacing: -0.04em`, mixing crisp weight contrast (`700` on name/headline vs. `400` subdued role descriptor) for unmistakable gallery scale.
- **Section Headings (`H2`):** Paired with oversize muted monospaced indices (`01` — `05` in `Spline Sans Mono` at subtle `0.18` opacity or inline hairline label) rather than plain `11px` pill tags.
- **Editorial Dividers:** Replaced `border-bottom: 1px solid var(--line)` between sections with **alternating tonal canvas bands + generous asymmetric whitespace** (`clamp(72px, 10vw, 136px)` vertical rhythm).

---

## 3. Page-by-Page & Section-by-Section Redesign Plan

### 1. Global Navigation Shell (`components/shell.tsx`, `components/navigation-menu.tsx`)
* **Current state:** Full-width sticky `.header-inner` bar with `.glass` border, left monogram (`op-glass.webp`), stacked nav links, `⌘K` button, and 3-way `.switcher` box on the right.
* **Refined design:**
  * **Floating Architectural Pill Header:** Narrower, centered translucent capsule (`max-width: 1120px`, `border-radius: 999px` on desktop) that detaches cleanly from the top viewport edge with frosted backdrop blur, collapsing outer box clutter into one razor-sharp floating bar.
  * **Minimalist Link Treatment:** Active section indicator becomes a crisp `4px` dot or animated sliding underline (`motion` layoutId / CSS transition) instead of a gray/bordered box around `.nav-active`.
  * **Streamlined Controls:** Theme switcher (`Light` / `Dark` / `System`) compactly styled as a borderless segmented pill; `⌘K` trigger styled as a sleek quiet keycap hint (`Search / Jump  ⌘K`) without heavy borders.
  * **Footer Redesign:** Replace the plain bordered footer strip with a sculptural, borderless closing band: oversized muted signature wordmark / monogram (`OM PATIL`), split 3-column metadata (Direct contact, Navigation anchor links, Build & Location coordinates `19.9975° N, 73.7898° E · Nashik`), keeping the exact `mailto:`, `tel:+917666126076`, and `Back to top` functionality.
  * **Command Palette (`Ctrl/Cmd+K`):** Deeper obsidian/frosted modal (`blur(32px)`), wider spacing, subtle icon badges, keyboard arrow highlight rail (`border-left` accent beam instead of full box borders), and instant preview metadata for each project/skill/action.

---

### 2. Homepage — Section 01: Hero & Portrait Showcase (`components/hero.tsx`, `portrait-panel.tsx`, `portrait-dissolve.tsx`)
* **Current state:** Left column has eyebrows + H1 + bio + 2 pill buttons + 3 equal bordered metric rectangles. Right column has `.portrait-card.glass` -> header bar (`OM PATIL · NASHIK, IN`) -> bordered `.portrait-pane` containing Om's photo, `RECONSTRUCT` button on his right sleeve, `.prism-3d` floating 3D widget over his left shoulder/chest, and a bordered footer bar.
* **Refined design:**
  * **Strict Cleanup — Remove Unnecessary Widgets Over the Photograph:**
    * **Completely remove `.prism-3d` (`HeroPrismStage` / `3D PRISM`)** from overlapping Om's portrait (`components/hero.tsx` / `portrait-panel.tsx` and unused hero bundle if no longer rendered on `/`, also reducing desktop initial WebGL load!).
    * **Remove the boxed `.reconstruct-btn` capsule and bordered card header/footer chrome** sitting on top of Om's jacket and torso.
  * **Full-Bleed Sculptural Portrait Stage (Right Column):**
    * Tall architectural `4:5` aspect portrait presentation (`om-enhanced.webp`) integrated directly into the canvas without outer box borders—using soft studio rim-lighting (a subtle radial aura behind the shoulders) and a gentle bottom atmospheric feather/gradient mask so Om emerges organically from the canvas in both Light and Dark themes.
    * **Seamless GPU Pixel Reconstruction (`PortraitDissolve`):** The WebGL2 pixel-reconstruction shader remains active directly over the portrait canvas! Instead of an intrusive pill button covering Om's blazer, cursor hover/movement creates an **organic optical lens dispersion & subtle particle reconstruction**, paired with a quiet, minimal hairline caption *below* the portrait frame (`Interactive GLSL Shader · Hover or click to reconstruct`) with a discreet inline `Reconstruct` text/icon trigger completely outside the photo bounds.
  * **Asymmetric Editorial Left Column:**
    * Status badge (`OPEN TO WORK · MERN & NEXT.JS`) as an unboxed micro-indicator with a subtle pulsing teal dot (`#006E66` / `#5CE1D2`).
    * Monumental Display Typography (`clamp(3.1rem, 6vw, 5.4rem)`) with tight tracking and intentional line breaks highlighting *"Full-stack products engineered with tactile precision."*
    * **Replace the 3 bordered metric boxes** with a **borderless typographic ledger**: large numerals (`02` Internships, `03` Flagship Builds, `2027` B.E. Graduation) separated by delicate vertical hairlines (`1px` subtle dividers) and zero outer rectangles.
    * Magnetic primary CTA (`Explore selected work →` in solid carmine/obsidian contrast pill) + refined ghost/underline secondary links (`Résumé`, `Get in touch`).

---

### 3. Homepage — Section 02: Featured Projects (`components/project.tsx`, `project-stage.tsx`, `project-device-3d.tsx`)
* **Current state:** Three identical `.project-row.glass` bordered cards (`margin-bottom: 32px`), each split `7fr 5fr` / `5fr 7fr` with an inner `.inset` box holding the 3D device stage and text on the side.
* **Refined design — Unboxed Cinematic Exhibition Band:**
  * **Tonal Contrast Band:** Set `#work` on a subtle contrasting plane (warm stone-grey `#EAE5E0` in Light mode or deep obsidian-slate `#0E1017` in Dark mode; or optional dark-stage spotlight for the 3D hardware frames so screens glow richly even in Light mode) so no outer card border is needed around `.project-row`.
  * **Break the Template Grid (3 Distinct Editorial Compositions):**
    1. **01 — GeoIntelligent Platform (Flagship Hero Feature):** Full-width split spotlight (`65% / 35%`), oversized `01` index watermark behind the title, unboxed interactive 3D Studio Display floating directly over ambient soft floor lighting (`project-stage.tsx` without an `.inset` border box), and concise impact metrics + architecture teaser.
    2. **02 & 03 — Empirical India & Developer Portfolio (Asymmetric Offset Duo):** Staggered editorial pairing—`Empirical India` elevated with a vertical portrait-oriented framing / Studio Display + mobile companion contrast, and `Developer Portfolio` offset lower in a wide architectural layout—removing outer box frames so the **3D devices themselves act as the sculptural anchors**.
  * **Clean Controls:** Move the `Studio Display · Drag to orbit / Video / Blueprint` micro-controls into a sleek single floating glass dock neatly beneath each 3D viewport rather than stamping text badges onto the corners of the screen.

---

### 4. Homepage — Section 03: About & Capabilities (`app/page.tsx`, `#about`)
* **Current state:** Standard left-to-right `.about` header followed by `.about-domains` (`3` equal bordered white rectangles sitting side-by-side).
* **Refined design — Asymmetric Editorial Spread:**
  * **Remove the 3 bordered boxes.**
  * **Left Column (`4fr`, sticky on desktop):** Oversize `02 / PRACTICE` index, bold editorial thesis statement (`"Bridging full-stack architecture with expressive spatial interfaces"`), and current Nashik / SVIT Computer Engineering context.
  * **Right Column (`8fr`):**
    * Narrative biography set in generous `18px–19px` editorial lead measure (`max-width: 58ch`).
    * **Stepped Capability Strips:** Instead of 3 equal bordered boxes (`Interface Engineering`, `Backend Systems`, `Database & Geospatial`), render them as **3 horizontal full-measure rows separated only by ultra-fine `1px` top hairlines**, each showing a crisp monospaced index (`A` / `B` / `C`), large subheading, and crisp summary paragraph—creating magazine-grade hierarchy with zero boxiness.

---

### 5. Homepage — Section 04: Interactive Technology Ecosystem (`components/expertise.tsx`, `ecosystem-graph.tsx`, `stack-console.tsx`)
* **Current state:** Left column has `.stack-console` box + `.matrix` outer bordered container enclosing 4 inner bordered `.skill-group` tiers containing **27 individual bordered `.skill-cell` boxes**. Right column has a bordered `.ecosystem-stage` box containing the SVG graph + a bordered `.inspector` box below. Result: 35+ nested borders on screen simultaneously.
* **Refined design — Sleek Architectural Command Studio:**
  * **Flatten Nested Boxes by ~80%:**
    * Remove all individual cell borders from `.skill-cell` and all outer borders around `.skill-group` and `.matrix`.
    * Render skills as **clean borderless typographic tokens / subtle frosted chips** grouped under understated hairline tier headers (`01 Interface & Motion`, `02 Application & Core`, `03 Backend & Realtime`, `04 Data & Tooling`), where **only the active/selected skill** receives a luminous frosted pill background + subtle accent glow.
  * **Focused Topology Canvas (`EcosystemGraph`):**
    * Give `.ecosystem-stage` a dedicated seamless studio slate surface (rich dark obsidian glass in Dark mode; soft mist-tinted mineral glass in Light mode) with subtle radial grid coordinates (`10%` opacity dots instead of heavy walls), letting the **Bezier connections, pulsing directional packets, and glowing tier nodes** become the visual star.
    * Integrate `StackConsole` (filter/layer selector) and `Inspector` (selected node details + linked real projects) into **one cohesive, borderless glass dock** cleanly attached at the top and bottom of the visual canvas instead of 3 disconnected boxes.

---

### 6. Homepage — Section 05: Scroll-Driven Career Timeline (`components/career-timeline.tsx`)
* **Current state:** Section header followed by `.career-grid` (`3` identical bordered rectangular cards side-by-side: Experience 1, Experience 2, Education) with a thin scroll line above them—visually resembling a pricing table.
* **Refined design — True Vertical / Staggered Architectural Spine:**
  * **Eliminate the 3-column bordered box grid on desktop.**
  * Replace with a **single continuous GSAP `ScrollTrigger` narrative spine** (`2-column asymmetric timeline`):
    * **Left rail (`35%`):** Sticky/tracked period stamp (`2023 — 2027`, `Internships`, `B.E. Computer Engineering`) + active illuminated node along a glowing vertical SVG beam that draws cleanly as you scroll.
    * **Right narrative (`65%`):** Stacked, generous **borderless editorial entries** separated by wide breathing room and hairline horizontal rules:
      * Each entry features crisp role typography, company/institution (`ARobiX Ai Pvt Ltd`, `SoftCrowd Technologies`, `SVIT, Nashik`), duration pill, and indented impact bullets—hovering an entry subtly illuminates its corresponding milestone dot on the GSAP spine.
    * Mobile (`<768px`) collapses gracefully into a clean left-aligned vertical rail with zero cramped boxes.

---

### 7. Homepage — Section 06: Contact & Availability (`app/page.tsx`, `#contact`)
* **Current state:** Two equal `6:6` bordered glass cards (`SocialLinks` + `CopyEmail` on left, `Inquiry` textarea/button on right).
* **Refined design — Full-Width Editorial Invitation:**
  * **Contrast Closing Statement:** Large display invitation (`"Let's build something deliberate."`) paired with direct click-to-copy email (`ompatil0993@gmail.com`) rendered as large interactive display typography (`clamp(1.25rem, 2.5vw, 2rem)`) rather than a small form field.
  * **Unboxed Left/Right Split:**
    * **Left (`5fr`):** Direct conduits (`Email`, `GitHub`, `LinkedIn`, `Phone +91 76661 26076`, `Location · Nashik, India`) as crisp underline-hover list rows with subtle directional arrow animation (`↗`), not 4 separate bordered boxes.
    * **Right (`7fr`):** Clean **translucent glass quick-inquiry surface** (`Inquiry`) with recessed borderless underline/matte inputs, instant `mailto:` handoff feedback, and direct `Download Résumé (PDF)` action.

---

### 8. Case Study Pages (`/work/[slug]/page.tsx`)
* **Current state:** Breadcrumb link, H1, summary, bordered pill `.tags`, boxed `.inset` hero figure, `.case-architecture` grid of bordered cards, and `.split` text columns.
* **Refined design — Editorial Monograph Layout:**
  * **Cinematic Opening Header:** Full-width top margin with subtle project category + year metadata, oversized `<ViewTransition>` title, and clean inline tech tags linking directly to `/?skill=...#stack` (styled as lightweight borderless pill tokens).
  * **Floating 3D & Media Stage:** Full-bleed `ProjectFigure detailed` unboxed on a subtle tonal stage backdrop with generous viewport width (`max-width: 1200px`), letting the 3D Studio Display / Phone rig and architecture toggle breathe.
  * **Technical Architecture Flow (`CaseArchitectureSection`):** Transform from generic bordered boxes into a **sleek connected pipeline ribbon** (numbered horizontal stages `01 → 02 → 03 → 04` connected by crisp teal/crimson hairline conduits and subtle directional chevrons).
  * **Editorial Two-Column Narrative + Sticky Next-Project Footer:** Keep `.split` Challenge / Approach / Engineering Outcomes clean with drop-in monospaced section numerals, ending with a bold, borderless **"Next Case Study →"** preview band cycling cleanly between `GeoIntelligent Platform`, `Empirical India`, and `Developer Portfolio`.

---

### 9. 404 Not-Found Page (`app/not-found.tsx`) & `Shift+X` X-Ray (`components/xray-overlay.tsx`)
* **404 Page (`app/not-found.tsx`):**
  * Replace the single `32px` boxed `.glass` card with a **full-viewport sculptural architectural error page**: giant background `404` ghost numeral (`Spline Sans Mono`), crisp single-sentence message (`"This route isn't indexed in the portfolio."`), and magnetic pill buttons back to `/` (`Return home`) or `Ctrl/Cmd+K` (`Open command palette`).
* **X-Ray Telemetry (`Shift+X`):**
  * Refine `.xray-grid` overlay lines from harsh grid boxes to subtle architectural drafting registration hairlines + crisp floating corner HUD badges showing real render pipeline notes (`Lenis + WebGL2 + R3F Lazy`).

---

## 4. Typography, Light/Dark Consistency & Motion Guardrails

1. **Zero Generic Decorative Clutter:** No floating random spheres, no fake terminal prompts, no invented metrics, and no widgets covering Om's photograph.
2. **Light & Dark Theme Symmetry:** Both Light ("Warm Alabaster & Smoked Mineral") and Dark ("Deep Obsidian & Specular Slate") will be audited side-by-side so glass contrast, hairlines, hover states, and 3D lighting read with equal editorial luxury.
3. **Motion Restraint:**
   * Preserve `prefers-reduced-motion: reduce` disables across Lenis, `PortraitDissolve`, `CareerTimeline`, and `SectionEntrances`.
   * Soften `HomePointerEffects` cursor glow opacity (`0.04–0.07`) so it acts like subtle gallery lighting rather than a bright spotlight blob.
   * Keep initial mobile JS free of 3D libraries (`0 B` R3F/Three on viewports `< 768px`, static crisp `Image` + lightweight responsive layout).
4. **Performance Budget:** Removing `HeroPrismStage` from `/` reduces initial homepage desktop JS work and eliminates simultaneous dual-WebGL contexts above the fold (`PortraitDissolve` WebGL2 + `HeroPrism` R3F), leaving only the ultra-lean `PortraitDissolve` canvas above the fold while 3D R3F project showcases lazy-load only as `#work` approaches the viewport.

---

## 5. Proposed Implementation Sequence (Upon Approval)

1. **Step 1 — Design Tokens, Glass & Typographic System (`app/globals.css`, `app/layout.tsx` if needed):**  
   Update colour tokens (`#F4F1EE` stone light / `#090A0F` obsidian dark, clean slate muted inks, specular rim shadows), remove mass `1px solid var(--line)` border rules, refine display/index type scale, and tune `HomePointerEffects` ambient studio lighting.
2. **Step 2 — Hero Cleanup & Portrait Stage (`components/hero.tsx`, `components/portrait-panel.tsx`, `components/portrait-dissolve.tsx`):**  
   Remove `.prism-3d` widget and `.reconstruct-btn` pill from over Om's photograph, remove outer `.portrait-card` chrome, build the borderless studio-lit portrait frame with bottom text/reconstruct bar below the photo, and convert the 3 bordered hero metric cards into a crisp typographic ledger.
3. **Step 3 — Header, Footer & Command Palette (`components/shell.tsx`, `components/navigation-menu.tsx`):**  
   Refine sticky pill header, minimal active dot/underline indicators, enhanced Command Palette spacing/lighting, and sculptural footer.
4. **Step 4 — Distinct Section Layouts (`components/project.tsx`, `project-stage.tsx`, `app/page.tsx` `#about` & `#contact`, `components/expertise.tsx`, `ecosystem-graph.tsx`, `career-timeline.tsx`):**  
   - **Featured Work:** Alternating contrast bands + asymmetric flagship/offset duo showcase without outer card boxes.  
   - **About:** Sticky left manifesto + stepped horizontal capability rows.  
   - **Skills Ecosystem:** Borderless skill tokens + cohesive top/bottom dock around the SVG graph.  
   - **Career Timeline:** Continuous vertical GSAP narrative spine replacing the 3-card pricing grid.  
   - **Contact:** Display copy-email invitation + underline contact rows + sleek translucent inquiry panel.
5. **Step 5 — Case Studies (`/work/[slug]/page.tsx`, `case-architecture-section.tsx`) & `app/not-found.tsx`:**  
   Unboxed floating stage, connected pipeline architecture strip, next-project navigation footer, and architectural 404 page.
6. **Step 6 — Visual QA, Light/Dark & Responsive Audit, Performance & Build Verification:**  
   Browser screenshot inspection across `320px`, `768px`, `1280px`, and `1440px` in both Light and Dark themes, keyboard/reduced-motion verification, and `npm run lint && npx tsc --noEmit && npm run build`.
