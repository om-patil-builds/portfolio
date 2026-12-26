# Advanced UI & 3D Creative Engineering Plan (`2027 Edition`)

**Target repository:** `/home/om/projects/portfolio` (Next.js `16.5.0` · React `19.3.1` · Tailwind CSS `4.3.3` · TypeScript `^5`)  
**Baseline:** Branch `dev-enhance` (`7ef6197`) — Stitch visual foundation implemented  
**Status:** Proposal awaiting review & approval (no application source code modified)

---

## 1. Executive Summary & Architectural Critique

The Stitch redesign (`DESIGN_IMPLEMENTATION_PLAN.md` + commit `7ef6197`) successfully established a sharp editorial foundation: high-contrast typography (`Red Hat Text`, `Instrument Sans`, `Spline Sans Mono`), an intentional warm-lavender and oxblood/teal palette (`#FBF8FC` / `#131316`, `#93000B` / `#FFB4AB`, `#006A63` / `#80D5CB`), typed single-source content (`content/portfolio.ts`), and clean Next.js 16.5 Server/Client boundaries.

To elevate this foundation into a **2027-caliber creative-engineering portfolio** without sacrificing authenticity, speed, or clarity, the next evolution should focus on **tactile optical realism, purposeful WebGL/3D craftsmanship, and architectural storytelling**:

### Current Codebase Gaps Identified
1. **Hero 3D (`components/hero.tsx`)**: Currently renders a static CSS badge (`<span className="prism">3D prism</span>`) instead of a real interactive Three.js / React Three Fiber focal instrument. Even the Stitch prototype (`design-references/stitch_futuristic_developer_portfolio/code.html`) only drew a 52×52 2D-projected canvas wireframe.
2. **Portrait Experience (`components/portrait-dissolve.tsx`)**: Currently uses a 2D `<canvas>` 44×44 square mosaic brush on hover. It does not react to mode switches (`Builder` / `Freelance` / `Education`), lacks edge-aware particle reconstruction, and lacks GPU optical dispersion.
3. **Project Showcases (`components/project.tsx`)**: Renders static `<Image>` screenshots inside a CSS `.preview-matte` with a basic `3deg` hover tilt. There are no true 3D device rigs, no live video product demonstrations, and no interactive stage switcher.
4. **Orphaned Pointer & Magnetic Motion (`components/home-pointer-effects.tsx`, `home-pointer-motion.ts`)**: Both files exist in `components/`, and `ProjectButton` already carries `data-magnetic`, yet `HomePointerEffects` is never mounted in `app/page.tsx` and `.project-slot` is absent from `ProjectReveal`—meaning magnetic buttons, spotlight sheen, and card tilt are currently inactive.
5. **Skill Ecosystem (`components/expertise.tsx`)**: The `"Ecosystem map"` toggle currently applies `.domain-map`, which renders a static vertical pill list rather than an interactive architectural node-link graph connected to `StackConsole` (`Client` / `Server` / `Data`) and real project evidence.
6. **Glassmorphism & Transitions (`app/globals.css`, `app/work/[slug]/page.tsx`)**: Glass surfaces use flat `backdrop-filter` and uniform `1px` highlights without cursor-reactive Fresnel rim lighting. Page navigation between `/` and `/work/[slug]` uses hard cuts without View Transitions or scroll-scrubbed storytelling.

### Core Creative Direction: *"Optical Instrument & Architectural Glass"*
Rather than adding generic floating spheres, neon cyber-grids, or noisy particle fields, every enhancement will reinforce **one cohesive physical metaphor**:
> *Precision optical glass, brushed titanium hardware, and live architectural telemetry layered over a calm editorial canvas.*

All authentic content in `content/portfolio.ts`—Om's real portrait (`/images/om-enhanced.webp`), the 3 verified projects (`GeoIntelligent Platform`, `Empirical India`, `Developer portfolio`), 2 internships (`ARobiX Ai Pvt Ltd`, `SoftCrowd Technologies`), SVIT `B.E. 2023–2027`, 27 skills across 4 domains, and `/OmPatil-Resume.pdf`—remains untouched and authoritative.

---

## 2. Enhancement Architecture & Specifications

### 2.1 Custom Interactive 3D Hero Graphics (Three.js + React Three Fiber)

#### Design Concept
Replace the static `.prism` placeholder and enrich the hero stage with an **Interactive Refractive OP-Prism & Precision Gimbal**—an architectural 3D instrument inspired by `public/art/op-glass.webp` and calibrated to the `#FBF8FC` / `#131316` canvas:
- **Primary 3D Focal Object (`HeroPrismCanvas`)**:
  - Anchored inside an interactive HUD/viewport in the right hero column (upgrading the `.prism` slot into an expandable/draggable 3D glass instrument panel, plus an optional whisper-quiet spatial coordinate grid plane behind the hero split on `≥ 1024px`).
  - **Geometry**: Custom Blender-modeled interlocking `"op"` / chamfered octahedral prism suspended inside two ultra-thin brushed-titanium gimbal rings (`#E6E2E8` light / `#39393C` dark).
  - **Material & Shader**: Custom refractive glass shader (`MeshPhysicalMaterial` with `transmission`, `ior: 1.52`, `thickness`, subtle dispersion, or a custom GLSL Fresnel-dispersion shader for 60fps performance without heavy multi-pass FBO overhead). Internal rim highlights shift subtly between **Oxblood (`#93000B`) / Coral (`#FFB4AB`)** and **Teal (`#006A63`) / Aqua (`#80D5CB`)** based on theme and active Portrait Mode (`Builder`, `Freelance`, `Education`).
  - **Interaction**: Pointer drag-to-orbit (`@use-gesture/react` or R3F pointer inertia), subtle pointer parallax tilt when idle, and crisp axis telemetry (`X / Y / Z` or mode state) in `Spline Sans Mono`.
- **Performance & Fallback Contract**:
  - Loaded strictly on desktop/tablet (`≥ 768px`) with `prefers-reduced-motion: no-preference` via `next/dynamic(..., { ssr: false })` gated by a `matchMedia` + `IntersectionObserver` wrapper.
  - Uses `frameloop="demand"` (invalidating frames on pointer move, drag, theme switch, or damped settle) or pauses automatically when scrolled out of view (`scrollY > heroBottom`), keeping idle GPU usage near `0%`.
  - **Mobile / Reduced-Motion Fallback**: Renders a crisp, zero-WebGL vector SVG/CSS architectural prism badge—preserving instant hero LCP and zero 3D bundle cost on phones.

---

### 2.2 Original Photograph: GPU Shader & Particle Reconstruction (`/images/om-enhanced.webp`)

Om's original photograph (`/images/om-enhanced.webp`, `1254 × 1254`) must remain the eager, high-priority LCP `<img>` element with **zero AI modification, facial warping, or permanent color filters**.

Upgrade `components/portrait-dissolve.tsx` into a **WebGL2 / GLSL Optical Reconstruction Layer** (`PortraitShaderStage`) positioned cleanly over the `<img>` inside `.portrait-pane`:

1. **Luminance-Guided Pixel Reconstruction Wave**:
   - Triggered on initial desktop reveal (subtle 650ms settle), whenever the user switches Portrait Mode (`Builder` ↔ `Freelance` ↔ `Education`), or clicks a subtle `Reconstruct` micro-control in the portrait header.
   - **How it works**: On load, an offscreen sampler reads `/images/om-enhanced.webp` (same-origin) into a GPU texture. A custom vertex + fragment shader subdivides the overlay into crisp architectural micro-cells (`~48×48` to `64×64` adaptive grid) and sweeps a diagonal reconstruction wavefront across the portrait. Leading-edge particles briefly flash with `#93000B` (oxblood) and `#006A63` (teal) chromatic edge accents before snapping back to `alpha = 0`, revealing the razor-sharp untouched Next.js `<Image>`.
2. **Velocity-Sensitive Optical Lens Ripple (Pointer Hover)**:
   - On fine-pointer hover, a custom GLSL fragment shader renders a soft, localized **micro-prism refraction & pixel-lattice reveal** around the cursor (`radius ~ 72px`) that decays smoothly via exponential damping when the pointer stops or leaves—giving tactile feedback without obscuring Om's face.
3. **Accessibility & Performance**:
   - Canvas pauses its `requestAnimationFrame` loop completely when idle (`energy === 0`) and on tab blur / offscreen scroll.
   - Disabled automatically under `prefers-reduced-motion: reduce`, `forced-colors: active`, or touch devices (`pointer: coarse`).

---

### 2.3 Cinematic Project Showcases: Interactive 3D Device Mockups & Video Demos

Replace the flat `.preview-matte` static card preview in `components/project.tsx` with a **Cinematic 3D Hardware Stage (`ProjectDeviceStage`)** while preserving every project record, caption, technology tag, and `/work/[slug]` link.

#### Features per Project Card
1. **Interactive 3D Twin-Device Rig (Desktop `≥ 1024px`)**:
   - Uses a lightweight, Draco-compressed **Blender `.glb` Studio Display + Smartphone Twin Rig** (for `GeoIntelligent Platform` and `Developer portfolio`, which supply both `image` and `mobileImage`) and a **Single Studio Display Rig** (for `Empirical India`, which supplies a desktop screenshot).
   - **Live Screen Textures**: Project screenshots (`staticImageData` / `.webp`) and demo videos (`THREE.VideoTexture`) are mapped directly onto the 3D screen meshes with calibrated color management (`THREE.SRGBColorSpace`) and subtle anti-glare glass specular reflections (`roughness: 0.12`, `clearcoat: 0.6`).
   - **Micro-Parallax & Hover Orbit**: Pointer movement smoothly rotates the hardware stage (`±7°` yaw, `±4°` pitch) with spring damping; scroll position creates subtle depth separation between the background monitor and foreground phone.
2. **Integrated Media Mode Switcher (`Showcase` | `Video Demo` | `Mobile` where applicable)**:
   - Placed in `.device-label` above the stage without altering the 7:5 / 5:7 asymmetric card grid:
     - **`Showcase` (Default)**: High-DPI static screenshot inside the 3D bezel.
     - **`Video Demo`**: Plays real recorded product walkthrough footage (`MP4 / H.264` + `WebM / VP9`, muted, looping, `preload="none"`, `poster` set to the existing `.webp` screenshot) directly on the 3D screen—plus a clean Play/Pause & timeline progress bar for accessibility.
     - **`Mobile`** *(GeoIntelligent & Developer Portfolio)*: Smoothly pivots the 3D camera/rig to bring the smartphone frame into primary inspection focus.
3. **Case Study Page Continuity (`app/work/[slug]/page.tsx`)**:
   - Carries the upgraded 3D stage (with an expanded interactive camera orbit + video playback controls) into `ProjectFigure detailed`.
   - Adds an interactive **Architecture Flow Strip** sourced directly from each project's real technologies (e.g., `React UI → Express REST → Google Places API → Gemini Summaries` for GeoIntelligent), highlighting the matching narrative section below on click.
4. **Lightweight Mobile & Reduced-Motion Alternative**:
   - Below `1024px` or when `prefers-reduced-motion: reduce` is active, renders the existing accessible `.preview-matte` + `<Image>` + native `<video controls playsInline poster={...}>` switcher with **zero WebGL overhead**.

---

### 2.4 Interactive Technology Ecosystem (`components/expertise.tsx`)

Upgrade the `"Ecosystem map"` view inside `#stack` from a static pill list into an **Interactive Architectural Dependency & Proof Graph** (`EcosystemGraph`), keeping the server-rendered `"Matrix grid"` as the default fast-scan view and preserving all **27 skills across 4 groups** in `content/portfolio.ts`.

#### Graph Architecture & Authenticity Rules
- **Zero fabricated proficiency scores or invented links**: Every node and edge comes strictly from:
  1. `skillGroups` (4 domain hubs + 27 skill nodes),
  2. `stackLayers` (`Client` / `Server` / `Data` architectural tiers),
  3. Real project technology evidence via a clean alias map (e.g., `React.js` ↔ `React`, `Express.js` ↔ `Express`, `Tailwind CSS` ↔ `Tailwind CSS`).
- **Interactive Canvas/SVG Force-Layered Topology**:
  - Uses a **deterministic layered architectural layout** (Frontend → Backend & Data → Cloud & Deployment → Developer Tools & AI) enhanced with subtle spring physics (`d3-force` or lightweight custom spring solver) and smooth quadratic Bézier SVG paths:
  - **Bidirectional Sync with Inspector & `StackConsole`**:
    - Clicking or keyboard-focusing any skill node highlights its domain hub, connected architectural edges (with an animated directional pulse along active paths when motion is enabled), and populates the right-hand `.inspector` with real project case study links (`/work/[slug]`).
    - Clicking `Client`, `Server`, or `Data` inside `StackConsole` simultaneously filters/illuminates the corresponding architectural tier in the Ecosystem Graph—unifying the console and skill matrix into one cohesive system diagram.
  - **Full Accessibility**: Every node is a semantic `<button>` or focusable SVG element with `aria-pressed`, arrow-key traversal, and `aria-live="polite"` inspector updates.

---

### 2.5 Premium Glassmorphism, Depth & Lighting System (`app/globals.css`)

Elevate the existing `.glass`, `.inset`, `.header-inner`, and `.preview-matte` tokens from flat translucent cards to **Multi-Layered Optical Glass**:

1. **Cursor-Reactive Fresnel Specular Rim**:
   - A single lightweight `requestAnimationFrame` pointer tracker updates `--pointer-x` and `--pointer-y` CSS custom properties on interactive `.glass` surfaces (desktop fine-pointer only).
   - A `::before` pseudo-element with `mask-composite: exclude` renders a hairline `1px` specular edge glint that follows the cursor along card borders—subtly tinted `#93000B` / `#006A63` in light mode and `#FFB4AB` / `#80D5CB` in dark mode (`opacity: 0.18–0.32`).
2. **Calibrated Frosted Micro-Grain & Depth Stacking**:
   - Layer 1 (Base): `color-mix(in srgb, var(--surface) 72%, transparent)` + `backdrop-filter: blur(18px) saturate(150%)`.
   - Layer 2 (Optical Grain): Ultra-lightweight inline SVG noise data-URI (`opacity: 0.025`) preventing flat digital banding on gradients.
   - Layer 3 (Edge & Shadow): Dual-shadow elevation combining a tight ambient contact shadow + soft negative-spread lift + `inset 0 1px 0 var(--glint)`.
3. **Theme-Aware Ambient Horizon Shader (Optional Background Enhancement)**:
   - Replace static body radial gradients on desktop with a whisper-quiet (`< 4%` contrast), low-resolution (`0.5x DPR`, `15fps`-capped) fragment shader canvas fixed behind the page that softly drifts the 3 palette washes (`#93000B`, `#006A63`, `#00497F`) as you scroll—and cross-fades cleanly on Light ↔ Dark switch. Static CSS radial washes remain the instant paint & mobile/reduced-motion base.

---

### 2.6 Scroll-Driven Storytelling, Magnetic Motion & Micro-Interactions

1. **Lenis + GSAP ScrollTrigger Synchronization (`LenisProvider`)**:
   - Install `lenis` (`lenis/react`) and synchronize its `raf` loop with `gsap.ticker` inside a client provider (enabled only when `prefers-reduced-motion: no-preference`).
   - Preserves native anchor jumps (`#work`, `#about`, `#stack`, `#experience`, `#contact`), `scroll-padding-top: 100px`, and `ScrollProgress` hairline accuracy.
2. **Scroll-Scrubbed Narrative Choreography**:
   - **Hero → Work Transition**: As the user scrolls past `#home`, the Hero 3D prism subtly rotates and settles while the top navigation bar gains elevated glass density.
   - **Featured Work Cards**: Connect `ProjectReveal` with `.project-slot` and GSAP `ScrollTrigger` for subtle vertical parallax separation between hardware frames and editorial copy.
   - **Career & Education Timeline (`#experience`)**: Add an animated architectural progress rail (`scaleY` / `scaleX` scrubbed to scroll) linking `ARobiX Ai Pvt Ltd` → `SoftCrowd Technologies` → `SVIT B.E. Computer Engineering (2023–2027)`.
3. **Magnetic Buttons & Pointer Sheen (`HomePointerEffects` Reactivation)**:
   - Mount `HomePointerEffects` in `app/page.tsx` and refactor `home-pointer-motion.ts` so:
     - `[data-magnetic]` applies cleanly to primary CTAs (`Explore featured work`, `Start a Project`, `Download CV`, `Create email draft`, and social pills) using Motion's `springValue` while keeping hit targets rock-steady.
     - Card tilt and edge-light tracking bind cleanly to `.project-slot` / `.glass` surfaces.
4. **View Transitions (`/` ↔ `/work/[slug]`)**:
   - Leverage React 19 / Next.js 16.5 View Transitions (`viewTransitionName` per project slug on `.preview-matte` and `<h3>` titles) so clicking a project card smoothly morphs the hardware showcase into the case study hero in supporting browsers, with instant navigation fallback everywhere else.
5. **Upgraded Command Palette (`⌘K` / `Ctrl+K` in `NavigationMenu`)**:
   - Expand `components/navigation-menu.tsx` from a basic link filter into a full keyboard-first palette: jump to any section or case study, toggle Light/Dark theme, trigger Portrait Reconstruction, switch Ecosystem View, or copy `ompatil0993@gmail.com`—with proper focus restoration on `Escape`.

---

### 2.7 Additional Innovative Experiences (High-Craft Differentiators)

1. **"Architecture X-Ray" Mode (`Shift + X` or Subtle Header Toggle)**:
   - A signature creative-developer Easter egg that speaks directly to technical recruiters and engineers: toggling **X-Ray Mode** overlays clean `Spline Sans Mono` architectural annotations directly onto the live page—marking **Server Components** vs. **Client Islands**, WebGL canvas draw budgets, and token metrics (`--accent`, `--glass`, `cacheComponents`) with hairline blueprint outlines. Zero clutter when off; unforgettable when discovered.
2. **Procedural Web Audio Tactile Micro-Feedback (Opt-in, Muted by Default)**:
   - Zero-asset (`0 kB`) Web Audio API oscillator synthesis producing ultra-soft, glassy `12ms` acoustic ticks when toggling the Stack Console (`Client`/`Server`/`Data`), switching Portrait Modes, or flipping Theme—strictly **muted by default** with an unobtrusive sound toggle in the Command Palette / Footer.
3. **Interactive Case-Study Stack Inspector (`/work/[slug]`)**:
   - Clicking any technology pill on a case study or homepage project highlights where it fits in the 3-tier `Client → Server → Data` architecture and links straight to `#stack` pre-selected on that skill (`/?skill=MongoDB#stack`).

---

## 3. Technical Stack, Libraries & Custom Shaders

### 3.1 Required NPM Packages (Verified for React `19.3.1` + Next.js `16.5.0`)

> [!IMPORTANT]
> Because `package.json` uses **React `19.3.1`**, React Three Fiber **v9** (`@react-three/fiber@^9`) and Drei **v10** (`@react-three/drei@^10`) must be used instead of R3F v8 (React 18 only) or R3F v10 (WebGPU-first experimental default).

| Package | Version / Target | Purpose | Loading Strategy |
|---|---|---|---|
| `three` & `@types/three` | `^0.174.x` | Core WebGL2 rendering, `VideoTexture`, GLSL `ShaderMaterial` | Lazy-loaded via `next/dynamic` (`ssr: false`) inside desktop WebGL islands |
| `@react-three/fiber` | `^9.x` (React 19) | Declarative R3F scene graph for Hero Prism & 3D Project Device Stages | Client-only dynamic chunk (`≥ 768px` / `≥ 1024px`) |
| `@react-three/drei` | `^10.x` (React 19) | `useGLTF` (Draco), `Environment` / `Lightformer`, `Float`, `ContactShadows`, `RoundedBox` | Tree-shaken named imports only |
| `lenis` | `^1.2.x` | Butter-smooth momentum scrolling synced with `gsap.ticker` | Root `LenisProvider` (disabled on `prefers-reduced-motion`) |
| `@use-gesture/react` | `^10.x` | Physics-friendly drag/pinch/inertia on the 3D Hero Prism & Device Rigs | Loaded with 3D client components |
| `d3-force` & `@types/d3-force` *(optional)* | `^3.x` | Gentle spring settling for the Ecosystem Map nodes (or zero-dep 40-line spring solver) | Lazy-loaded only when user opens `"Ecosystem map"` |

*(Existing `gsap ^3.15.1` and `motion ^15.0.1` remain in place—no duplicate animation libraries needed. Note: `next.config.ts` should add `transpilePackages: ["three"]` if required by Turbopack, and raw `.glsl` imports can be typed as string modules or inline TypeScript template literals for zero-config Turbopack builds.)*

### 3.2 Custom GLSL Shaders (In-Repo)

| Shader Module | Location | Visual Effect | Performance Safeguard |
|---|---|---|---|
| `refractionPrism` (`vert` + `frag`) | `components/shaders/refraction-prism.ts` | Single-pass Schlick Fresnel reflection, subtle RGB chromatic dispersion, and oxblood/teal internal caustics | Avoids heavy multi-pass `EffectComposer` bloom/transmission buffers |
| `portraitReconstruct` (`vert` + `frag`) | `components/shaders/portrait-reconstruct.ts` | Diagonal luminance-driven particle/cell reconstruction wave + cursor micro-lens dispersion over `/images/om-enhanced.webp` | Runs `rAF` only during transition or active hover; freezes & sleeps at rest |
| `ambientHorizon` (`frag`) | `components/shaders/ambient-horizon.ts` | Ultra-subtle simplex noise drift across the 3 brand washes (`#93000B`, `#006A63`, `#00497F`) | Capped at `0.5×` DPR and `15 fps`; skipped on mobile & reduced motion |

---

## 4. External Assets & Tooling Production Matrix (Blender, Spline, Google Flow)

To achieve true 2027 hardware & motion craft without procedural-primitive shortcuts, **generate the following assets externally** and place them in `public/models/` and `public/work/videos/`.

### 4.1 Assets to Generate in **Blender 4.x+** (Recommended Primary 3D Pipeline)

| Asset File | Target Path | Specifications & Geometry Rules | Material / UV Setup |
|---|---|---|---|
| **OP Refractive Prism & Titanium Gimbal** | `public/models/op-prism.glb` | Sculpted, beveled `"op"` monogram core (matching `public/art/op-glass.webp` proportions) nested inside two thin concentric chamfered gimbal rings. **Poly budget:** `< 12,000` triangles. **Export:** `.glb` with Draco compression (`< 120 kB`), origin centered at `(0,0,0)`, scale normalized to `1.0` unit radius. | Two named materials: `OP_GlassCore` (clean smooth normals for transmission/refraction) and `Titanium_Gimbal` (brushed metallic roughness). |
| **Twin Studio Display & Smartphone Rig** | `public/models/device-rig.glb` | Minimalist architectural 16:9 thin-bezel monitor on a sculpted chamfered stand + matching frameless smartphone positioned slightly forward-right. **Poly budget:** `< 18,000` triangles. **Export:** `.glb` with Draco compression (`< 150 kB`). Separate objects: `MonitorBody`, `MonitorScreen`, `PhoneBody`, `PhoneScreen`. | `MonitorScreen` and `PhoneScreen` MUST have clean, non-flipped planar UVs filling `[0,1] × [0,1]` so `Texture` / `VideoTexture` maps 1:1 with zero cropping. `MonitorBody` & `PhoneBody` use brushed anodized metal material. |
| *(Optional)* **Single Studio Display Rig** | `public/models/display-single.glb` | Same monitor without the smartphone for `Empirical India` (desktop-only project), or simply hide `PhoneBody` / `PhoneScreen` nodes programmatically from `device-rig.glb` (recommended to avoid extra network fetch). | Same as above. |

### 4.2 **Spline** (Alternative Option for Hero Sculptural Asset)
- **When to use Spline**: If you prefer Spline's visual glass-material & lighting playground for rapidly iterating on the **Hero `"op"` Prism** (`op-prism`), you can sculpt and light it in Spline.
- **Crucial Integration Rule**: Do **not** embed `@splinetool/react-spline` as a second heavy 3D runtime alongside Three.js/R3F. Instead, export from Spline as **`.glb` (glTF Binary)** and load it inside our unified React Three Fiber `<Canvas>` via `useGLTF` so both the Hero Prism and Project Device Stages share one single cached Three.js chunk.

### 4.3 **Google Flow (Veo)** & Real Product Screen Captures (Video & Motion Assets)

> [!WARNING]
> **Authenticity Rule:** Never use AI video generation to invent or hallucinate fake UI screens for `GeoIntelligent Platform`, `Empirical India`, or your portfolio. Real product demos must come from actual screen recordings; reserve **Google Flow** for atmospheric motion, lighting loops, and editorial framing backdrops.

| Asset File | Source Tool | Specifications & Usage |
|---|---|---|
| `public/work/videos/geointel-demo.mp4` + `.webm` | **Real Screen Capture** (OBS / Screen Studio / Playwright capture of `https://geointel-five.vercel.app/`) | `1280×720` (16:9), `30fps`, `8–12s` seamless walkthrough (search location → places extraction → map pins & results). Strip audio track (`-an`), H.264 CRF 24 + VP9 (`< 2.2 MB`). |
| `public/work/videos/empirical-demo.mp4` + `.webm` | **Real Screen Capture** of `https://www.empiricalindia.com/` | `1280×720` (16:9), `30fps`, `8–10s` smooth scroll through roll-forming machinery & catalog sections. Strip audio, `< 2.0 MB`. |
| `public/work/videos/portfolio-demo.mp4` + `.webm` | **Real Screen Capture** of local/live portfolio | `1280×720` (16:9), `30fps`, `8–10s` showing Portrait Reconstruction, Stack Console, and Case Study navigation. `< 1.8 MB`. |
| `public/art/hero-caustic-loop.mp4` + `.webm` | **Google Flow (Veo)** | **4–5s seamless macro optical-glass refraction & caustic light sweep loop** (`720×720` or `1080×1080`, muted, `< 600 kB`) on a near-white `#FBF8FC` studio ground with subtle oxblood `#93000B` and teal `#006A63` light refractions. Used as a lightweight ambient backdrop for the Hero Prism HUD on mid-tier devices or Video Demo intro transitions. **Prompt guide:** *"Macro studio photography of translucent optical glass prism refracting soft crimson and deep teal caustic light across a clean off-white lavender matte surface, ultra-slow minimal architectural motion, seamless loop, no text, no objects."* |
| `public/art/case-backdrop-loop.webm` *(optional)* | **Google Flow (Veo)** | Subtle `4s` architectural depth-of-field studio light-shift background for the 3D device stage poster/ambient frame (`#FBF8FC` / `#131316` tones, `< 500 kB`). |

---

## 5. Performance, Accessibility & Responsive Guardrails

| Dimension | Hard Target / Rule |
|---|---|
| **Hero LCP** | `< 1.8s` on 4G throttled desktop/mobile. `/images/om-enhanced.webp` stays an eager server-rendered `<Image fetchPriority="high">`. Zero WebGL scripts block initial hydration or First Paint. |
| **JavaScript Budget** | `three` + `@react-three/fiber` + `@react-three/drei` split into an async client chunk loaded **only** when `(min-width: 768px)` and `prefers-reduced-motion: no-preference` match and the section approaches the viewport (`IntersectionObserver` with `200px` rootMargin). |
| **GPU & Battery** | Active `<Canvas>` instances use `dpr={[1, 1.75]}`, pause rendering completely when off-screen or when `document.hidden === true`, and limit simultaneous active WebGL contexts to `<= 2` in viewport. |
| **Mobile (`< 768px` / `< 1024px`)** | No heavy 3D device canvases on phones. Clean static `.preview-matte` bezel + responsive `<Image>` + native tap-to-play `<video poster>` demo toggle + lightweight CSS prism emblem. |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | Disables Lenis smooth wheel, GSAP scroll scrubbing, portrait shader waves, 3D auto-rotation, magnetic spring pull, and ambient noise shader. All content remains 100% visible, crisp, and interactive. |
| **Accessibility (`WCAG 2.2 AA`)** | Every `<Canvas>` carries `aria-hidden="true"` or a descriptive `role="img"` / `aria-label` alongside keyboard-accessible HTML controls (`Overview`/`Video`/`Mobile` buttons, Skill Matrix buttons, `⌘K` palette with focus trap & restoration). Preserve `forced-colors: active` and `@supports not (backdrop-filter)` fallbacks. |

---

## 6. Phase-Wise Implementation Roadmap

### Phase 0: External Asset Production & Dependency Foundation
**Goal:** Prepare external 3D/video assets and wire React 19-compatible packages + Next.js 16.5 config without altering UI behavior yet.
- **Tasks:**
  1. Generate `op-prism.glb` and `device-rig.glb` in **Blender** (or `op-prism.glb` in Spline) with Draco compression (`< 150 kB` each) and place in `public/models/`.
  2. Record real walkthrough videos for GeoIntelligent, Empirical India, and Developer Portfolio; transcode to audio-free MP4/WebM (`< 2.2 MB` each) under `public/work/videos/`.
  3. Generate `hero-caustic-loop.webm` via **Google Flow** and place in `public/art/`.
  4. Install `three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `@use-gesture/react`, `lenis`.
  5. Configure `next.config.ts` (`transpilePackages: ["three"]` if needed by Turbopack) and add `public/draco/` local decoder files (so Draco `.glb` loading never depends on an external CDN).
- **Acceptance Criteria:** `npm run build`, `npx tsc --noEmit`, and `npm run lint` pass with zero React 19 peer-dependency errors.

---

### Phase 1: Optical Glassmorphism, Magnetic Motion & Smooth Scroll Infrastructure
**Goal:** Upgrade core tactile surfaces, reactivate & modernize pointer physics, and add Lenis + GSAP ScrollTrigger choreography.
- **Files to Modify / Create:**
  - `app/globals.css`: Upgrade `.glass`, `.inset`, `.header-inner`, and `.preview-matte` with optical micro-noise, dual-depth shadows, and `--pointer-x` / `--pointer-y` cursor-reactive specular rim lighting (`::before` mask).
  - `components/lenis-provider.tsx` *(new)*: Client wrapper syncing `ReactLenis` with `gsap.ticker` and `ScrollTrigger`, gated by `prefers-reduced-motion: no-preference`.
  - `components/home-pointer-motion.ts` & `components/home-pointer-effects.tsx`: Reactivate and mount in `app/page.tsx`; expand `[data-magnetic]` across primary hero/header/contact CTAs; track global `--pointer-x`/`--pointer-y` glass reflections via one `rAF` loop.
  - `app/layout.tsx`: Integrate `LenisProvider` around shell/children cleanly.
- **Acceptance Criteria:** Smooth 60fps scroll, active magnetic buttons on desktop mouse only, dynamic glass rim highlights in both Light (`#FBF8FC`) and Dark (`#131316`) themes, instant zero-lag fallback under `prefers-reduced-motion: reduce`.

---

### Phase 2: Custom 3D Hero Graphics & GPU Portrait Shader Reconstruction
**Goal:** Deliver the signature first-screen experience with R3F 3D optics and custom GLSL portrait reconstruction.
- **Files to Modify / Create:**
  - `components/shaders/refraction-prism.ts` *(new)*: Custom GLSL Fresnel + chromatic dispersion shader synced to Light/Dark theme tokens.
  - `components/hero-prism-3d.tsx` *(new)* & `components/hero-prism-stage.tsx` *(new)*: Lazy-loaded R3F `<Canvas>` rendering `op-prism.glb` with drag-to-orbit inertia, mode-reactive accent lighting, and SVG fallback on `< 768px` / reduced-motion.
  - `components/shaders/portrait-reconstruct.ts` *(new)* & `components/portrait-dissolve.tsx`: Upgrade the 2D mosaic brush to a WebGL2 luminance-wave pixel reconstruction shader + cursor optical lens ripple over `/images/om-enhanced.webp`.
  - `components/portrait-panel.tsx` & `components/hero.tsx`: Trigger subtle reconstruction wave on `Builder` / `Freelance` / `Education` mode changes, add optional `Reconstruct` micro-trigger button, and mount `HeroPrismStage`.
  - *(Optional)* `components/ambient-horizon.tsx` *(new)*: Low-DPR (`0.5×`) subtle background gradient-mesh shader for desktop.
- **Acceptance Criteria:** Hero LCP stays `< 1.8s` with eager `<Image>` untouched; R3F chunk only downloads on desktop; WebGL context sleeps when scrolled out of `#home`; portrait face remains sharp and unaltered at rest.

---

### Phase 3: Cinematic 3D Project Showcases & Video Demonstrations
**Goal:** Transform the 3 project cards and `/work/[slug]` detail pages into interactive 3D hardware showcases with live product video playback.
- **Files to Modify / Create:**
  - `components/project-device-3d.tsx` *(new)*: R3F scene loading `device-rig.glb`, applying `StaticImageData` textures or `THREE.VideoTexture` onto `MonitorScreen` / `PhoneScreen`, with spring hover tilt, drag-to-inspect, and `Showcase` / `Video Demo` / `Mobile` camera presets.
  - `components/project-stage.tsx` *(new)*: Responsive wrapper rendering `ProjectDevice3D` on `≥ 1024px` (with `IntersectionObserver` lazy mount + `frameloop="demand"`) and crisp `.preview-matte` + native `<video>` fallback below `1024px` or `prefers-reduced-motion`.
  - `components/project.tsx` & `components/project-reveal.tsx`: Add `.project-slot` scroll-choreographed entrances and integrate `ProjectStage` inside `ProjectFigure` (both homepage preview and `detailed` case-study mode).
  - `app/work/[slug]/page.tsx`: Add interactive Architecture Flow Strip derived from `project.technologies` and CSS View Transition names (`view-transition-name`) for morphing transitions from `/#work`.
- **Acceptance Criteria:** All 3 projects render crisp desktop + mobile/video views without cropping UI; videos only stream when `"Video Demo"` is activated (`preload="none"`); mobile layouts have zero horizontal overflow.

---

### Phase 4: Interactive Technology Ecosystem & Unified Stack Console
**Goal:** Replace the static `.domain-map` list with a living architectural topology synchronized with the Inspector and `StackConsole`.
- **Files to Modify / Create:**
  - `components/ecosystem-graph.tsx` *(new)*: Interactive layered SVG + damped-spring node-link map covering all 27 `skillGroups` entries, 4 domain hubs, and architectural edges (`Client ↔ Server ↔ Data`).
  - `components/expertise.tsx` & `components/stack-console.tsx`: Connect `StackConsole` (`Client`, `Server`, `Data`) to highlight matching architectural tiers in `EcosystemGraph`; support URL query deep-linking (`/?skill=MongoDB#stack`) from case studies.
- **Acceptance Criteria:** All 27 skills remain server-rendered and searchable; keyboard arrow/Tab navigation and `aria-live` Inspector announcements pass accessibility checks; zero fabricated proficiency percentages or external project claims.

---

### Phase 5: Scroll Storytelling, Command Palette (`⌘K`) & Signature Engineering Touches
**Goal:** Tie the entire portfolio together with narrative scroll pacing, keyboard power-user tools, and creative-developer polish.
- **Files to Modify / Create:**
  - `components/navigation-menu.tsx`: Upgrade `⌘K` dialog into a full Command Palette (section jump, case-study search, Theme toggle, Portrait Reconstruct trigger, Ecosystem toggle, Copy Email, X-Ray toggle, Sound toggle) with focus trap and focus return.
  - `components/career-timeline.tsx` *(new)* & `app/page.tsx`: Add a `ScrollTrigger`-scrubbed architectural milestone rail across `#experience` (`ARobiX Ai`, `SoftCrowd Technologies`, `SVIT B.E. 2023–2027`).
  - `components/xray-overlay.tsx` *(new)* & `lib/sound-synth.ts` *(new)*: Implement the `Shift+X` **Architecture X-Ray** blueprint overlay and opt-in (muted-by-default) Web Audio API micro-ticks.
- **Acceptance Criteria:** `Escape` restores focus cleanly; X-Ray mode never interferes with pointer clicks (`pointer-events: none`); audio context is never created unless explicitly opted in by user gesture.

---

### Phase 6: Cross-Device Verification, Performance Audit & Release Sign-Off
**Goal:** Validate production build, accessibility, visual fidelity, and Core Web Vitals before merge.
- **Verification Checklist:**
  1. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` (`next build`).
  2. Test all routes (`/`, `/work/geointelligent-platform`, `/work/empirical-india`, `/work/developer-portfolio`, and unknown slug `404` via `proxy.ts`).
  3. Audit Light & Dark themes across `320px`, `390px`, `768px`, `1024px`, and `1440px` viewports.
  4. Verify `prefers-reduced-motion: reduce`, `forced-colors: active`, keyboard-only navigation, `200%` browser zoom, and JavaScript-disabled SSR readability.
  5. Profile Lighthouse Performance, LCP, CLS (`< 0.02`), and WebGL memory disposal across route transitions (`/` → `/work/[slug]` → `/`).

---

## 7. Phase 1 Execution Log & Verification Report

### Completed Changes (Phase 1)
- **Dependency verified & installed:** `lenis` (`1.3.32`, `react >= 17.0.0`) added to `package.json` with zero React `19.3.1` peer conflicts.
- **Smooth Scroll + GSAP Ticker Sync:** Added [lenis-provider.tsx](file:///home/om/projects/portfolio/components/lenis-provider.tsx) wrapping [layout.tsx](file:///home/om/projects/portfolio/app/layout.tsx), respecting `prefers-reduced-motion: reduce` and header anchor offsets (`-96px`).
- **Optical Glassmorphism & Specular Rim Lighting:** Upgraded [globals.css](file:///home/om/projects/portfolio/app/globals.css) with Light/Dark `--rim-glint`, `--surface-sheen`, `--bezel-highlight`, micro-noise glass layering, cursor-reactive `1px` masked border specular glints (`data-pointer-lit`), tactile hover lift across buttons/cards, and `prefers-reduced-transparency` / `forced-colors` fallbacks.
- **Pointer Motion, Magnetic CTAs & Card Tilt:** Updated [home-pointer-effects.tsx](file:///home/om/projects/portfolio/components/home-pointer-effects.tsx) (route-aware via `usePathname()`), [home-pointer-motion.ts](file:///home/om/projects/portfolio/components/home-pointer-motion.ts), and [home-pointer-effects.module.css](file:///home/om/projects/portfolio/components/home-pointer-effects.module.css) to match the Stitch palette; mounted globally in [layout.tsx](file:///home/om/projects/portfolio/app/layout.tsx). Added `.project-slot` 3D perspective wrapper in [project-reveal.tsx](file:///home/om/projects/portfolio/components/project-reveal.tsx) and `[data-magnetic] > .magnetic-inner` on key CTAs in [shell.tsx](file:///home/om/projects/portfolio/components/shell.tsx), [project-button.tsx](file:///home/om/projects/portfolio/components/project-button.tsx), [hero.tsx](file:///home/om/projects/portfolio/components/hero.tsx), [page.tsx](file:///home/om/projects/portfolio/app/page.tsx), and [contact-tools.tsx](file:///home/om/projects/portfolio/components/contact-tools.tsx).
- **Themed 404 Route:** Added [not-found.tsx](file:///home/om/projects/portfolio/app/not-found.tsx) so missing case-study slugs match Light/Dark themes instead of rendering Next.js's default white 404 page.

### Verification Results
- **Lint, TypeScript & Production Build (after final edits):** `npm run lint`, `npx tsc --noEmit`, and `npm run build` exited with code `0` (`10/10` static/partial pages generated).
- **Browser Visual QA, Responsive & Accessibility (`http://localhost:3100/`):**
  - **Desktop Light (`1440×900`):** `0` console/page/network errors; `/images/om-enhanced.webp` loaded cleanly; alternating 7:5 / 5:7 project cards verified; glass cards and `.project-slot` updated `--gx`, `--gy`, `data-pointer-lit`, `data-tilted`, and `rotateX`/`rotateY` smoothly on pointer move. *(Post-QA fix applied in `app/globals.css`: corrected `--edge-position` CSS calc to `calc(var(--edge-position, 35) * 1% ...)` so unitless GSAP values animate the metallic bezel sheen cleanly.)*
  - **Desktop Dark (`1440×900`):** Theme toggle persisted `data-theme="dark"` with legible contrast across glass surfaces and bezels.
  - **Keyboard & ARIA:** Visible `:focus-visible` outlines on Tab, `⌘K` / Menu dialog opens and closes on `Escape`, Portrait mode buttons and `StackConsole` (`Client`/`Server`/`Data`) update `aria-pressed` properly.
  - **Routing (`404` & Case Study):** `/work/geointelligent-platform` returned HTTP `200` with `0` errors; `/work/invalid-slug` returned HTTP `404` (subsequently themed via `app/not-found.tsx`).
  - **Mobile (`390×844`):** `0` horizontal overflow; single-column stacking and compact header verified.

### Remaining Blockers / Limitations
- **`prefers-reduced-motion: reduce` browser emulation:** The built-in webview browser sandbox does not support `page.emulateMedia()`, so `prefers-reduced-motion: reduce` CSS/JS gating was verified by code inspection and media-query guards rather than live media emulation.
- **Audio feedback:** Intentionally omitted per updated approval refinements.

### Assets & Dependencies Required Before Phase 2
1. **NPM Packages (Phase 2):** `three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `@use-gesture/react` (to be verified for React `19.3.1` compatibility prior to install).
2. **External 3D Asset (`Blender 4.x+` or `Spline -> .glb`):** `public/models/op-prism.glb` (Draco-compressed `< 120 kB`, `< 12k` tris, `OP_GlassCore` + `Titanium_Gimbal` materials). Until supplied, a **procedural Three.js/R3F chamfered glass prism + titanium gimbal prototype** can be used in Phase 2 development.
3. **Google Flow Asset (Optional / Atmospheric Loop):** `public/art/hero-caustic-loop.webm` (`< 600 kB`, 4–5s optical refraction loop) if desired for subtle mid-tier/backdrop polish.
4. *(Phase 3 ahead)* `public/models/device-rig.glb` and real screen-recorded walkthrough videos (`public/work/videos/*.mp4|webm`).

---

## 8. Phase 2 Execution Log, Visual Evaluation & Verification Report

### Completed Changes (Phase 2)
- **Dependencies Verified & Installed:** `three` (`0.188.0`), `@react-three/fiber@^9.8.2` (peer `react: >=19 <19.4`), `@react-three/drei@^10.7.9`, and `@types/three` (`0.188.0`), verified compatible with React `19.3.1` and Next.js `16.5.0`. Skipped `@use-gesture/react` in favor of native pointer capture to keep dependencies minimal.
- **Procedural 3D Hero Optical Instrument:** Created [refraction-prism.ts](file:///home/om/projects/portfolio/components/shaders/refraction-prism.ts), [hero-prism-3d.tsx](file:///home/om/projects/portfolio/components/hero-prism-3d.tsx), and [hero-prism-stage.tsx](file:///home/om/projects/portfolio/components/hero-prism-stage.tsx), mounted in [hero.tsx](file:///home/om/projects/portfolio/components/hero.tsx). Features a faceted hexagonal borosilicate crystal (`MeshPhysicalMaterial` + custom GLSL Fresnel dispersion shell), interlocking oxblood/teal `"OP"` core filaments, brushed-titanium dual gimbal rings with calipers, Drei `<Environment frames={1}>` studio `<Lightformer>` reflections, drag-to-orbit with momentum inertia, cursor parallax, theme-reactive lighting (`data-theme`), portrait-mode precession, `IntersectionObserver` + `visibilitychange` `frameloop` pausing, and a static SVG fallback for mobile / reduced-motion / WebGL-unavailable environments.
- **GPU Portrait Pixel Reconstruction Shader:** Created [portrait-reconstruct.ts](file:///home/om/projects/portfolio/components/shaders/portrait-reconstruct.ts) and upgraded [portrait-dissolve.tsx](file:///home/om/projects/portfolio/components/portrait-dissolve.tsx) to a WebGL2/WebGL1 GLSL fragment shader overlaid 1:1 on `/images/om-enhanced.webp` (`object-fit: cover` UV matched). Supports diagonal luminance-weighted pixel-grid reconstruction waves (on initial desktop settle, mode switches, and `Reconstruct` button click) and a velocity-reactive cursor optical lens while sleeping (`0` rAF calls) at rest.
- **Portrait Controls & Visual Polish Fixes (from Browser QA):**
  - Calibrated crystal material (`transmission: 0.72` light / `0.84` dark, `sheen: 0.7`, lower bounce `<Lightformer>`) after initial screenshots showed alpha-refracted darkening in light mode.
  - Moved `ReconstructButton` ([portrait-panel.tsx](file:///home/om/projects/portfolio/components/portrait-panel.tsx)) into the bottom-left corner of `.portrait-pane` ([globals.css](file:///home/om/projects/portfolio/app/globals.css)) so `PORTRAIT // OM PATIL` and `Builder / Freelance / Education` remain on a single `44px` horizontal row on desktop.

### Verification & Performance Measurements
- **Lint, TypeScript & Build (after final code edit):** `npm run lint`, `npx tsc --noEmit`, and `npm run build` exited with code `0` (compile `311ms`, TypeScript `1566ms`, `10/10` static/partial routes generated).
- **Bundle Telemetry (`.next/static/chunks/`):** Three.js + R3F runtime is split into an async client chunk (`987K` uncompressed lazy chunk, loaded via `next/dynamic({ ssr: false })` only on desktop `≥ 768px` with WebGL and `prefers-reduced-motion: no-preference`; mobile receives `0` 3D JS).
- **Browser Visual QA (`http://localhost:3100/`):**
  - **Desktop Light (`1440×900`):** `0` console errors, `0` failed requests (`28/28` HTTP `200`). `.prism.prism-3d` (`182×94`) and `<canvas>` (`80×80`, `three.js r188`) rendered cleanly over the bottom-right jacket corner; dragging `+55, -25` toggled `.is-dragging` / `ORBITING` and released cleanly back to `DRAG · TILT`. `button.reconstruct-btn` (`113.6×28`) sat cleanly at bottom-left, `canvas.portrait-dissolve` (`457×457`) ran pixel reconstruction waves cleanly, and `.portrait-card .panel-line` aligned on one `44px` horizontal row (`Builder`, `Freelance`, `Education`).
  - **Desktop Dark (`1440×900`):** Verified `data-theme="dark"` coral/teal iridescent crystal lighting and verified dark-themed `/work/invalid-slug` `404` page ([not-found.tsx](file:///home/om/projects/portfolio/app/not-found.tsx)).
  - **Keyboard Accessibility:** Verified sequential `Tab` focus rings on `Reconstruct`, `Builder`, `Freelance`, and `Education`.
  - **Mobile Fallback (`390×844`):** `0` horizontal overflow (`bodyWidth: 375 <= 390`); `.prism` and `.reconstruct-btn` both confirmed hidden (`isVisible: false`).
  - **Visual Assessment:** Inspected final screenshot ([final_step_46.png](file:///home/om/.gemini/antigravity/brain/01924b7f-cc6a-4c75-92ad-4eec87f7e6a7/browser_evidence/dd80928e-881f-4008-929e-148e78a440aa/final_step_46.png)) — balanced above-the-fold composition, crisp glass specular edges, unobscured portrait, and luminous optical glass instrument matching the Stitch palette.

### Remaining Blockers & Sandboxed Measurement Gaps
- **Live Browser `rAF` FPS, Paint/LCP Timing & `prefers-reduced-motion` Emulation:** The built-in `webview_browser` worker disallows `page.evaluate()`, `$eval`, `waitForFunction`, and `page.emulateMedia()`, so in-page `performance.getEntriesByType('paint')`, `largest-contentful-paint`, `rAF` FPS sampling, and live `prefers-reduced-motion: reduce` media emulation could not be automated inside `webview_browser` (reduced-motion fallbacks are enforced via `matchMedia` and CSS `@media (prefers-reduced-motion: reduce)` guards).

### External Assets Needed Next (Final Phase 2 Polish & Phase 3)
1. **Optional Final Hero 3D Model (`Blender 4.x+` or `Spline -> .glb`):** `public/models/op-prism.glb` (Draco-compressed `< 120 kB`, `< 12k` tris, `OP_GlassCore` + `Titanium_Gimbal`) if you want to replace the procedural R3F crystal/gimbal prototype.
2. **Phase 3 — 3D Device Rig (`Blender 4.x+`):** `public/models/device-rig.glb` (monitor + smartphone rig with 1:1 planar screen UVs, Draco `< 150 kB`) — or we can start Phase 3 with a clean procedural R3F studio monitor + smartphone prototype.
3. **Phase 3 — Real Product Walkthrough Videos:** Screen-captured MP4/WebM clips (`1280×720`, audio stripped, `< 2.2 MB`) for `GeoIntelligent Platform`, `Empirical India`, and `Developer portfolio` under `public/work/videos/`.
4. **Optional Atmospheric Loop (`Google Flow`):** `public/art/hero-caustic-loop.webm` (`< 600 kB`) for subtle backdrop transitions.

---

## 9. Phase 3 Execution Log, Visual Evaluation & Verification Report

### Completed Changes (Phase 3)
- **Zero New Dependencies:** Reused the existing `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `motion`, and React `19.3.1` native `<ViewTransition>` runtime—no additional packages installed.
- **Procedural 3D Desktop & Mobile Device Stages:** Created [project-device-3d.tsx](file:///home/om/projects/portfolio/components/project-device-3d.tsx) and [project-stage.tsx](file:///home/om/projects/portfolio/components/project-stage.tsx) integrated into [project.tsx](file:///home/om/projects/portfolio/components/project.tsx).
  - Builds a procedural brushed-aluminum Studio Display (`RoundedBox`, stand, base, soft ground shadow, anti-glare glass coat, status LED) sized dynamically to each project's real screenshot aspect ratio (`1440×900`, `1440×1000`, `1200×623`), plus a companion Smartphone rig (`GeoIntelligent Platform`, `Developer portfolio`).
  - Supports cursor tilt, pointer drag-to-inspect with `Reset` button, `Desktop` / `Mobile` camera rack-focus switching, theme-reactive hardware/lighting, `IntersectionObserver` lazy mount (`rootMargin: "260px"`), and `frameloop` pausing (`"never"` when offscreen, `"demand"` when idle).
  - Provides instant SSR & mobile (`< 1024px`) / reduced-motion / WebGL-unavailable fallbacks via the Stitch `.preview-matte` bezel and `.mobile-fallback-frame`.
- **Walkthrough Video Pipeline:** Typed optional `video?: { mp4?: string; webm?: string; label?: string }` on `Project` in [portfolio.ts](file:///home/om/projects/portfolio/content/portfolio.ts) and wired `THREE.VideoTexture` + `<video preload="none" poster={...}>` with automatic fallback to project screenshots on error or when videos are absent.
- **Truthful Architecture Flow Visualizations:** Added verified `architecture` step collections to all 3 projects in [portfolio.ts](file:///home/om/projects/portfolio/content/portfolio.ts), created [project-architecture.tsx](file:///home/om/projects/portfolio/components/project-architecture.tsx) and [case-architecture-section.tsx](file:///home/om/projects/portfolio/components/case-architecture-section.tsx), upgraded [project-notes.tsx](file:///home/om/projects/portfolio/components/project-notes.tsx) (`Overview` | `Project details` | `Architecture`), and connected architecture nodes on [app/work/[slug]/page.tsx](file:///home/om/projects/portfolio/app/work/%5Bslug%5D/page.tsx) to scroll-highlight matching narrative sections.
- **App Router View Transitions & Header Polish:** Wired React 19 `<ViewTransition name={...} share="morph" default="none">` across [project.tsx](file:///home/om/projects/portfolio/components/project.tsx) and [app/work/[slug]/page.tsx](file:///home/om/projects/portfolio/app/work/%5Bslug%5D/page.tsx), anchored `<header>` via `viewTransitionName: "site-header"` in [shell.tsx](file:///home/om/projects/portfolio/components/shell.tsx), and updated [globals.css](file:///home/om/projects/portfolio/app/globals.css) (including `86%` header glass fill for cleaner text diffusion over scrolled content, `108px` `scroll-margin-top` for anchor clearance, and `prefers-reduced-motion` view-transition disablement).

### Verification & Bundle Measurements
- **Lint, TypeScript & Production Build (after final CSS polish):** `npm run lint`, `npx tsc --noEmit`, and `npm run build` exited `0` (compile `447ms`, TypeScript `1119ms`, `10/10` static/partial pages generated).
- **Bundle Telemetry (`.next/static/chunks/`):** Shared Three.js/R3F/Drei chunk actually decreased from `987K` to `915K` uncompressed (`+76K` + `27K` async split chunks for `ProjectDevice3D` / `RoundedBox`), loaded lazily on desktop `≥ 1024px` only when cards approach the viewport (`0` 3D JS loaded on mobile).
- **Browser Visual QA (`http://localhost:3100/`):**
  - **Desktop Light (`1440×900`):** `0` console/WebGL errors, `0` failed requests (`26/26` HTTP `200`). Verified all 3 projects lazy-mount 3D rigs (`641.9×430.1`, `641.9×473.4`, `641.9×363.6`), `Desktop` ↔ `Mobile` 3D camera transitions, orbit drag `.is-dragging` + `Reset` restore, and `Architecture` tab node selection. Inspected [final_step_32.png](file:///home/om/.gemini/antigravity/brain/01924b7f-cc6a-4c75-92ad-4eec87f7e6a7/browser_evidence/36f0ed57-c253-4c01-97ac-d5a60f9e7375/final_step_32.png).
  - **Case Study & Dark Mode (`/work/geointelligent-platform`):** Verified `1022.0×667.5` detailed 3D stage, `.case-architecture` section highlight (`data-highlighted` on `#section-how-it-works`), `data-theme="dark"` contrast across all 4 nodes and `.case-links` in [final_step_66.png](file:///home/om/.gemini/antigravity/brain/01924b7f-cc6a-4c75-92ad-4eec87f7e6a7/browser_evidence/36f0ed57-c253-4c01-97ac-d5a60f9e7375/final_step_66.png), and `← Selected work` return transition.
  - **Mobile Fallback (`390×844`):** `0` horizontal overflow (`bodyWidth: 375 <= 390`), `.stage-3d-overlay` count `0`, and working static `.preview-matte` + `.mobile-fallback-frame` toggle.
  - *(Post-QA polish applied in `app/globals.css` and verified by build: raised `.header-inner` background opacity from `76%` to `86%` and added `scroll-margin-top: 108px` on anchored sections/cards.)*

### Remaining Blockers & External Assets Required
- **Live Browser `rAF` FPS & `prefers-reduced-motion` Emulation:** Same `webview_browser` limitation (`page.evaluate()` and `page.emulateMedia()` unsupported); reduced-motion and `frameloop` controls are enforced via `matchMedia`, `IntersectionObserver`, and CSS rules.
- **External Assets for Final Production Media (Optional / User-Supplied):**
  1. `public/work/videos/geointel-demo.mp4` + `.webm`, `empirical-demo.mp4` + `.webm`, `portfolio-demo.mp4` + `.webm` (real screen-recorded walkthroughs, `1280×720`, audio-free, `< 2.2 MB` each; enable by adding `video` to each record in `content/portfolio.ts`).
  2. *(Optional)* `public/models/device-rig.glb` (Blender Draco `.glb` with 1:1 planar screen UVs) if you later want to swap out the procedural R3F Studio Monitor + Smartphone rig.

---

## 10. Phase 4 Execution Log, Visual Evaluation & Verification Report

### Completed Changes (Phase 4)
- **Zero New Dependencies:** Implemented using pure TypeScript, responsive CSS Grid, and a lightweight `ResizeObserver`-measured SVG cubic-Bézier overlay (no `d3-force` or external graph libraries added).
- **Factual Technology Ecosystem Model ([skills-ecosystem.ts](file:///home/om/projects/portfolio/lib/skills-ecosystem.ts)):** Mapped all `27` authentic skills from `skillGroups` in [portfolio.ts](file:///home/om/projects/portfolio/content/portfolio.ts) to architectural layers (`0: Client`, `1: Server & tooling`, `2: Data`), concise factual summaries, symmetric architectural connections, and canonical project evidence aliases (`React.js → React`, `Express.js → Express`, plus documented `Google Gemini` support on `GeoIntelligent Platform`)—with zero fabricated expertise or skill percentages.
- **Interactive SVG Node-Link Topology ([ecosystem-graph.tsx](file:///home/om/projects/portfolio/components/ecosystem-graph.tsx)):** Replaced the static `.domain-map` list with a 4-tier glass topology (`.ecosystem-stage`) rendering semantic `<button aria-pressed>` nodes across 4 domain columns (or auto-fitting grid when filtered to 1 domain) and live SVG cubic-Bézier edges (`64` dependency curves at `All stack`, with animated dashed signal flow on `.eco-edge.is-hot` when `prefers-reduced-motion: no-preference`, hover/focus preview, and mobile single-column stacking).
- **Bidirectional `StackConsole` & Inspector Synchronization ([expertise.tsx](file:///home/om/projects/portfolio/components/expertise.tsx), [stack-console.tsx](file:///home/om/projects/portfolio/components/stack-console.tsx), [page.tsx](file:///home/om/projects/portfolio/app/page.tsx)):**
  - Selecting a skill updates `.inspector` (factual summary, clickable `Connected in stack` chips, and `Featured work` links) and automatically syncs `StackConsole` (`Client`, `Server`, `Data`) with its monospace scramble transition.
  - Selecting `Client`, `Server`, or `Data` in `StackConsole` highlights matching tier nodes/edges (`.is-layer-match`) and focuses the corresponding layer's anchor skill (`React.js`, `Node.js`, `MongoDB`).
- **Case-Study Deep-Linking ([app/work/[slug]/page.tsx](file:///home/om/projects/portfolio/app/work/%5Bslug%5D/page.tsx)):** Linked technology tags on case study pages to `/?skill=<canonical>#stack`, automatically opening `Ecosystem map` focused on that technology.

### Verification Results
- **Lint, TypeScript & Production Build (after final edits):** `npm run lint`, `npx tsc --noEmit`, and `npm run build` exited `0` (compile `412ms`, TypeScript `1634ms`, `10/10` static/partial pages generated).
- **Browser Visual QA (`http://localhost:3100/#stack`):**
  - **Desktop Light (`1440×900`):** `0` console/page errors, `0` failed requests (`38/38` HTTP `200`). Verified `27` `.eco-node` buttons across `4` `.eco-tier` columns, `64` SVG `<path class="eco-edge">` curves, `StackConsole` `Data` -> `MongoDB` sync (`> db.projects.find({})`), `Express.js` -> `Server` sync (`> app.get("/projects", listProjects)` + `8` connected chips + `GeoIntelligent Platform ↗`), `.inspector-chip` traversal (`REST API`), domain filter (`Backend & databases`, `data-columns="1"`), and `Tab` keyboard focus outlines. Inspected [final_step_23.png](file:///home/om/.gemini/antigravity/brain/01924b7f-cc6a-4c75-92ad-4eec87f7e6a7/browser_evidence/8ba93fce-abac-4f08-bf1d-0abbe212cea5/final_step_23.png).
  - **Case Study Deep-Link (`/?skill=MongoDB#stack`):** Clicked `MongoDB` tag on `/work/geointelligent-platform`; landed cleanly on `/?skill=MongoDB#stack` with `Ecosystem map` open, `MongoDB` selected, `Data` active, and `#stack h2` clear of the sticky header (`y = 336.1px > 84px`).
  - **Desktop Dark (`1440×900`):** Verified `data-theme="dark"` contrast across `.ecosystem-stage`, `.eco-node`, `.eco-edge.is-hot`, `.inspector`, and `StackConsole`.
  - **Mobile Responsive (`390×844`):** `0` horizontal overflow (`body` `375px <= 390px`), single-column stacking of all 4 tiers, and `.inspector` cleanly below.

### Remaining Blockers
- **Sandboxed Browser `prefers-reduced-motion` Emulation:** Same `webview_browser` limitation (`page.emulateMedia()` unsupported); reduced-motion curve animation disablement (`eco-signal` gated behind `@media (prefers-reduced-motion: no-preference)`) and `StackConsole` scramble skipping are enforced via media-query guards.

---

## 11. Phase 5 Execution Log, Visual Evaluation & Verification Report

### Completed Changes (Phase 5)
- **Zero New Dependencies & Zero Audio Feedback:** Reused existing `gsap` (`ScrollTrigger`), React 19 `createPortal` / `useSyncExternalStore`, and Next.js `useRouter` / `usePathname`. Audio feedback intentionally omitted.
- **Upgraded Command Palette ([navigation-menu.tsx](file:///home/om/projects/portfolio/components/navigation-menu.tsx), [expertise.tsx](file:///home/om/projects/portfolio/components/expertise.tsx)):**
  - Upgraded `⌘K` / `Ctrl+K` dialog with categorized search across Navigation (`6`), Projects (`3` case studies), all `27` Skills (surfacing on search and jumping cleanly to `#stack` in `Ecosystem map` mode via `portfolio:select-skill`), Résumé actions (View/Download PDF), Clipboard email copy, GitHub/LinkedIn, Light/Dark theme toggle, and `Shift+X` X-Ray toggle.
  - Supports `ArrowUp` / `ArrowDown`, `Enter`, backdrop click, `Escape` focus restoration to trigger, and portals `<dialog>` to `document.body` with `position: fixed; inset: 0; margin: auto; z-index: 60;` so it always stays centered in the viewport regardless of scroll position.
- **Scroll-Driven Career Timeline ([career-timeline.tsx](file:///home/om/projects/portfolio/components/career-timeline.tsx), [page.tsx](file:///home/om/projects/portfolio/app/page.tsx)):**
  - Replaced the static career grid with a GSAP `ScrollTrigger`-scrubbed architectural milestone rail (`scaleX` oxblood-to-teal gradient track + interactive `01`, `02`, `03` milestone stop buttons) over your authentic `ARobiX Ai Pvt Ltd`, `SoftCrowd Technologies`, and `SVIT B.E. Computer Engineering (2023–2027)` records, preserving `#experience`, `#education`, and `#achievements`.
- **Architecture X-Ray Mode (`Shift+X`) ([xray-overlay.tsx](file:///home/om/projects/portfolio/components/xray-overlay.tsx), [layout.tsx](file:///home/om/projects/portfolio/app/layout.tsx)):**
  - Optional `Shift+X` (or Command Palette) blueprint overlay displaying live `pointer-events: none` region bounds, dimensions, Next.js Server/Client island roles, and a compact bottom-left HUD (`Escape` or `Shift+X` to exit).
- **Section Reveal Polish ([page.tsx](file:///home/om/projects/portfolio/app/page.tsx), [globals.css](file:///home/om/projects/portfolio/app/globals.css)):** Added `data-reveal` choreography on `#about` domain cards and `#contact` glass panel, plus full reduced-motion fallbacks.

### Verification Results
- **Lint, TypeScript & Production Build (after final edits):** `npm run lint`, `npx tsc --noEmit`, and `npm run build` exited `0` (`297ms` compile, `2.7s` TypeScript, `10/10` static/partial routes built).
- **Browser Visual QA (`http://localhost:3100/`):**
  - **Command Palette (`Ctrl+K`):** Confirmed centered viewport geometry (`x: 344.5, y: 162, 576×476`) even when scrolled to `#stack`, `#menu-search` auto-focus, `Escape` focus restoration to `button.menu-trigger`, `ArrowDown`/`ArrowUp` cycling, `"mongo"` -> `ArrowDown` -> `Enter` closing cleanly (`isVisible: false`, `open: null`) while opening `Ecosystem map` on `MongoDB`, `"geo"` -> `Enter` closing and navigating to `/work/geointelligent-platform` (`0` console/network errors), and Light/Dark toggle status confirmation.
  - **Career Timeline (`#experience`):** Verified `1320×660` section, scrubbed rail, clickable milestone stops (`01` / `02` / `03`), dark-mode contrast, and [final_step_12.png](file:///home/om/.gemini/antigravity/brain/01924b7f-cc6a-4c75-92ad-4eec87f7e6a7/browser_evidence/2bace70c-ba2b-402b-9632-7e92e4f2fcd6/final_step_12.png).
  - **Architecture X-Ray (`Shift+X`):** Verified `html[data-xray="true"]`, `7` `.xray-box` blueprint frames + `.xray-hud`, underlying click-through preserved (`pointer-events: none`), and clean `Escape` exit.
  - **Mobile (`390×844`):** `0` horizontal overflow (`375px <= 390px`), single-column stacking of `.career-stops` & `.career-grid`, and `339×498` Command Palette fitting inside `92vw`.

### Remaining Blockers
- **Sandboxed Browser `prefers-reduced-motion` Emulation:** Same `webview_browser` limitation (`page.emulateMedia()` unsupported); `CareerTimeline` static `scale(1)` fallback and `NavigationMenu` instant scroll are enforced via `matchMedia("(prefers-reduced-motion: reduce)")` and CSS media rules.
- **Next Stage:** Phase 6 (Final Cross-Device Verification, Performance Audit & Release Sign-Off) awaits your approval.





