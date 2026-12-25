import type { StaticImageData } from "next/image";
import voiceDesktop from "@/public/work/ai-voice-assistant/home.webp";
import voiceMobile from "@/public/work/ai-voice-assistant/mobile.webp";
import portfolioPreview from "@/public/work/portfolio/home.webp";
import mobilePreview from "@/public/work/portfolio/mobile.webp";
import geoDesktop from "@/public/work/geointelligent/home.webp";
import geoMobile from "@/public/work/geointelligent/mobile.webp";
import empiricalIndia from "@/public/work/empirical-india.webp";

export interface Experience {
  role: string;
  organization: string;
  logo: string;
  technologies: string[];
  dates: string;
  contribution: string;
}

export interface ArchitectureNode {
  step: string;
  stack: string;
  detail: string;
  sectionTitle?: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  summary: string;
  technologies: string[];
  image: StaticImageData;
  mobileImage?: StaticImageData;
  video?: { mp4?: string; webm?: string; label?: string };
  imageAlt: string;
  shareImage: string;
  caption: string;
  pipelineKind?: "voice";
  architecture: ArchitectureNode[];
  sections: { title: string; body: string }[];
  links: { label: string; href: string; primary?: boolean }[];
}

const email = "ompatil0993@gmail.com";

export const profile = {
  name: "Om Patil",
  initials: "op",
  portrait: "/images/om-portrait.webp",
  role: "MERN Stack Developer",
  introduction:
    "I build responsive websites and full‑stack apps, from React interfaces to Node.js APIs and MongoDB databases.",
  location: "Nashik, India",
  bio: [
    "Building ideas into digital solutions.",
    "I'm Om Patil, a Full-Stack Developer, Freelancer and final-year Computer Engineering student based in Nashik, India.",
    "I specialize in MERN stack development, building responsive web applications, reliable backend systems and AI-powered solutions.",
    "I also take on freelance projects, focusing on clean code, performance and user-friendly digital experiences.",
  ],
  email,
  emailHref: `mailto:${email}`,
  phone: "7666126076",
  linkedin: "https://www.linkedin.com/in/om-patil-6500ab31a",
  resume: "/OmPatil-Resume.pdf",
  profiles: [
    { label: "GitHub", href: "https://github.com/om-patil-builds" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/om-patil-6500ab31a" },
  ],
};

export const experience: Experience[] = [
  {
    role: "MERN Stack Intern",
    organization: "ARobiX Ai Pvt Ltd, Nashik",
    logo: "/career/arobix.webp",
    technologies: ["REST API", "Git", "GitHub"],
    dates: "Current · Remote",
    contribution:
      "Developing MERN features, integrating REST APIs and AI functionality, and collaborating through Git and GitHub.",
  },
  {
    role: "MERN Stack Intern",
    organization: "SoftCrowd Technologies, Nashik",
    logo: "/career/softcrowd.png",
    technologies: ["MongoDB", "Express.js", "React.js", "Node.js"],
    dates: "Jan–Feb 2026 · Onsite",
    contribution:
      "Completed a one-month internship building web applications with MongoDB, Express.js, React.js, and Node.js as part of a team.",
  },
];
export const education: { qualification: string; institution: string; dates: string }[] = [
  {
    institution: "Sir Visvesvaraya Institute of Technology, Chincholi, Nashik",
    qualification: "B.E. in Computer Engineering",
    dates: "2023–2027 · In progress",
  },
];
export const services = [
  {
    name: "Business websites",
    detail:
      "A responsive Next.js site where visitors can browse your products, explore your services and send an enquiry.",
    example: "Empirical India",
    href: "/work/empirical-india",
  },
  {
    name: "Full-stack applications",
    detail:
      "React applications with sign-in, searchable records and dashboards connected to a Node.js backend.",
    example: "GeoIntelligent Platform",
    href: "/work/geointelligent-platform",
  },
  {
    name: "APIs & integrations",
    detail:
      "Express APIs that validate incoming data, store it in MongoDB and connect your app to services like Google Places.",
    example: "Backend architecture",
    href: "/work/geointelligent-platform#case-arch-heading",
  },
];

export const award = {
  title: "SmartTransit",
  event: "Build For Bharat Hackathon 2026",
  dates: "25–26 July 2026",
  certificate: {
    pdf: "/certificates/build-for-bharat-2026.pdf",
    thumbnail: "/certificates/build-for-bharat-2026.webp",
  },
  organizer: "TenAI’s Consulting India Pvt. Ltd.",
  result: "First place",
  contribution:
    "I tested the APIs for our team’s public transport system, which lets passengers track buses and operators monitor their fleet.",
  sources: [
    { label: "My LinkedIn activity", href: "https://in.linkedin.com/in/om-patil-6500ab31a" },
  ],
  outcome: "Winning first place gave our team access to an accelerator program.",
};

export const stackLayers = [
  { layer: "Client", sample: "root.render(<App />)" },
  { layer: "Server", sample: 'app.get("/projects", listProjects)' },
  { layer: "Data", sample: "db.projects.find({})" },
];

export const skillGroups = [
  {
    title: "Frontend development",
    skills: ["React.js", "Next.js", "JavaScript", "TypeScript", "Tailwind CSS", "HTML5", "CSS3"],
  },
  {
    title: "Backend & databases",
    skills: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
      "REST API",
      "MVC Architecture",
      "JWT Authentication",
    ],
  },
  {
    title: "Cloud & deployment",
    skills: ["AWS", "Vercel", "Render", "Cloudflare", "Docker", "Nginx"],
  },
  {
    title: "Developer tools & AI",
    skills: ["Git", "GitHub", "Postman", "OpenAI / ChatGPT", "Google Gemini", "Claude AI", "VS Code"],
  },
];

export const projects: Project[] = [
  {
    slug: "geointelligent-platform",
    title: "GeoIntelligent Platform",
    category: "Collaborative full-stack project",
    summary:
      "A prospecting tool for finding businesses by location and prioritizing leads. I developed the backend and designed and built the initial frontend. My teammate refined the UI and added animations.",
    technologies: ["React", "Node.js", "Express", "MongoDB", "Google Places API"],
    image: geoDesktop,
    mobileImage: geoMobile,
    imageAlt:
      "GeoIntel’s landing page pairs its business prospecting introduction with a globe traced by green arcs.",
    shareImage: "/work/geointelligent/home.webp",
    caption: "The GeoIntel landing page introduces location-based business discovery.",
    architecture: [
      {
        step: "Client UI",
        stack: "React",
        detail: "Business category & location search interface with refined UI motion.",
        sectionTitle: "Collaboration",
      },
      {
        step: "API Layer",
        stack: "Node.js · Express",
        detail: "Backend REST endpoints orchestrating prospecting workflows and lead prioritization.",
        sectionTitle: "My contribution",
      },
      {
        step: "Discovery & AI",
        stack: "Google Places API · Gemini",
        detail: "Fetches matching business listings by location and generates outreach summaries.",
        sectionTitle: "How it works",
      },
      {
        step: "Database",
        stack: "MongoDB",
        detail: "Stores discovered business records and prioritized prospect data.",
        sectionTitle: "My contribution",
      },
    ],
    sections: [
      {
        title: "How it works",
        body: "Users choose a business category and location. GeoIntel finds matching listings through Google Places and uses Gemini to generate business summaries that can inform outreach.",
      },
      {
        title: "My contribution",
        body: "I worked on the backend and took the initial frontend from UI design through implementation.",
      },
      {
        title: "Collaboration",
        body: "My teammate built on the initial frontend, refining the interface and adding animations.",
      },
    ],
    links: [
      { label: "Live Demo", href: "https://geointel-five.vercel.app/", primary: true },
      { label: "GitHub", href: "https://github.com/om-patil-builds/geo-intelligence-platform" },
    ],
  },
  {
    slug: "ai-voice-assistant",
    title: "Real-Time AI Voice Assistant",
    category: "Full-stack conversational AI",
    summary:
      "A browser-based conversational AI voice assistant featuring low-latency voice activity detection, instant barge-in interruption, sentence-streaming speech playback, multilingual communication, and persistent session recovery.",
    technologies: [
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "WebSockets",
      "Web Audio API",
      "Groq Whisper",
      "Edge Neural TTS",
      "Vercel",
      "Render",
    ],
    image: voiceDesktop,
    mobileImage: voiceMobile,
    imageAlt:
      "Real-Time AI Voice Assistant interface showing WebSocket status, barge-in controls, daily quota tracking, and microphone trigger.",
    shareImage: "/work/ai-voice-assistant/home.webp",
    caption:
      "The voice assistant pairs an AudioWorklet client with bidirectional WebSocket streaming, instant barge-in, and daily usage controls.",
    pipelineKind: "voice",
    architecture: [
      {
        step: "Microphone",
        stack: "AudioWorklet · Web Audio",
        detail:
          "Captures 16 kHz mono PCM frames off the main thread using React 19, Vite, Web Audio API, and AudioWorklet with client-side silence filtering.",
        sectionTitle: "Low-latency capture & barge-in",
      },
      {
        step: "VAD",
        stack: "Voice Activity · AbortController",
        detail:
          "Detects speech onset in real time and triggers an AbortController signal to immediately cancel in-flight LLM streams and active audio playback for instant barge-in.",
        sectionTitle: "Low-latency capture & barge-in",
      },
      {
        step: "STT",
        stack: "Groq Whisper · Rate Guard",
        detail:
          "Transcribes English, Marathi, and Hindi speech with STT rate limiting, silence gating, and conditional Marathi transcription refinement.",
        sectionTitle: "Multilingual speech & voice commands",
      },
      {
        step: "LLM",
        stack: "GPT-OSS-20B · Model Fallback",
        detail:
          "Streams conversational replies through Node.js, Express 5, and ws using GPT-OSS-20B with automatic rate-limit model fallback and multilingual voice-command guards.",
        sectionTitle: "Reliability, quotas & recovery",
      },
      {
        step: "TTS",
        stack: "Edge Neural TTS · Web Speech",
        detail:
          "Synthesizes Microsoft Edge Neural TTS sentence-by-sentence as tokens stream, with Web Speech Synthesis API fallback when neural synthesis is unavailable.",
        sectionTitle: "Sentence-streaming playback & resumption",
      },
      {
        step: "Audio Playback",
        stack: "PlaybackCursor · MongoDB",
        detail:
          "Schedules gapless sentence playback while tracking PlaybackCursor offsets for “continue” resumption and persisting sessions in MongoDB Atlas via Mongoose with automatic in-memory fallback.",
        sectionTitle: "Sentence-streaming playback & resumption",
      },
    ],
    sections: [
      {
        title: "Overview & stack",
        body: "Built with React 19, Vite, Web Audio API, AudioWorklet, WebSockets, and the Web Speech Synthesis API on Vercel, backed by Node.js, Express 5, ws, and Mongoose on Render with MongoDB Atlas persistence.",
      },
      {
        title: "Low-latency capture & barge-in",
        body: "AudioWorklet captures microphone frames without blocking rendering while real-time voice activity detection monitors speech onset. Speaking mid-reply fires an AbortController that cancels active LLM generation and stops scheduled audio playback immediately.",
      },
      {
        title: "Sentence-streaming playback & resumption",
        body: "Streamed LLM tokens are segmented into sentences and synthesized concurrently via Microsoft Edge Neural TTS (with Web Speech Synthesis API fallback). A PlaybackCursor tracks sentence progress so users can interrupt anytime and resume seamlessly.",
      },
      {
        title: "Multilingual speech & voice commands",
        body: "Supports English, Marathi, and Hindi conversations through Groq Whisper with conditional Marathi transcription refinement. Multilingual voice commands include false-trigger prevention to avoid misfires on background speech or partial fragments.",
      },
      {
        title: "Reliability, quotas & recovery",
        body: "Enforces daily usage quotas, STT rate limiting, CORS origin validation, silence filtering, and automatic rate-limit model fallback from GPT-OSS-20B, alongside persistent session recovery with automatic in-memory database fallback and automated tests.",
      },
    ],
    links: [
      { label: "Live Demo", href: "https://ai-voice-assistant-tan-eight.vercel.app", primary: true },
      { label: "GitHub", href: "https://github.com/om-patil-builds/ai-voice-assistant" },
    ],
  },
  {
    slug: "empirical-india",
    title: "Empirical India",
    category: "Collaborative industrial manufacturing website",
    summary:
      "A manufacturing website where buyers can compare roll-forming machinery and send product enquiries.",
    technologies: ["Next.js", "React", "Tailwind CSS"],
    image: empiricalIndia,
    imageAlt:
      "Empirical India homepage featuring roll-forming machinery and a product enquiry call to action.",
    shareImage: "/work/empirical-india.webp",
    caption: "The homepage introduces Empirical India’s roll-forming and manufacturing capabilities.",
    architecture: [
      {
        step: "App Router",
        stack: "Next.js",
        detail: "Structures machinery, product catalog, and customer enquiry pages.",
        sectionTitle: "About the project",
      },
      {
        step: "UI Components",
        stack: "React",
        detail: "Presents roll-forming lines, manufacturing capabilities, and interactive showcases.",
        sectionTitle: "About the project",
      },
      {
        step: "Utility Styling",
        stack: "Tailwind CSS",
        detail: "Delivers responsive layout and industrial presentation across public pages.",
        sectionTitle: "Technology",
      },
    ],
    sections: [
      {
        title: "About the project",
        body: "The product catalogue connects machinery specifications to an enquiry form so buyers can contact Empirical India about a particular production line.",
      },
      {
        title: "Technology",
        body: "The site uses Next.js for routing, React components for the product catalogue and Tailwind CSS for responsive layouts.",
      },
    ],
    links: [{ label: "Visit Website", href: "https://www.empiricalindia.com/", primary: true }],
  },
  {
    slug: "developer-portfolio",
    title: "Developer portfolio",
    category: "Personal website",
    summary: "A closer look at the design and engineering of the site you’re exploring.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: portfolioPreview,
    mobileImage: mobilePreview,
    imageAlt: "Om Patil’s portfolio with his portrait, developer introduction and core technologies.",
    shareImage: "/work/portfolio/share.png",
    caption: "One content record supplies the project summary, case study, and sharing metadata.",
    architecture: [
      {
        step: "Typed Data",
        stack: "TypeScript",
        detail: "Single typed collection driving project cards, case studies, and metadata.",
        sectionTitle: "Scope",
      },
      {
        step: "Server Pages",
        stack: "Next.js App Router",
        detail: "Server-renders homepage and /work/[slug] routes with proxy.ts 404 handling.",
        sectionTitle: "Engineering decision",
      },
      {
        step: "Client Islands",
        stack: "React Client",
        detail: "Isolates theme storage, interactive 3D previews, and stack console controls.",
        sectionTitle: "Engineering decision",
      },
      {
        step: "Design System",
        stack: "Tailwind CSS",
        detail: "Shared light and dark colours, typography, and reduced-motion fallbacks.",
        sectionTitle: "Result",
      },
    ],
    sections: [
      {
        title: "Scope",
        body: "This site serves two readers: someone scanning for a role match and someone exploring the implementation. It brings a compact work index and independently shareable project pages into the same reading flow.",
      },
      {
        title: "Engineering decision",
        body: "The homepage and case studies render on the server from one typed collection. The theme switch handles browser storage in a small client component. The interactive stack console is isolated from the server-rendered page. Its reserved output area keeps nearby controls in place when a different layer is selected.",
      },
      {
        title: "Result",
        body: "Project summaries, detailed notes and share metadata use the same records. The primary navigation and case studies remain readable with JavaScript disabled.",
      },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/om-patil-builds/portfolio" },
      { label: "Live demo", href: "/" },
    ],
  },
];

export const navigation = [
  { label: "Home", href: "/#home", description: "Hero" },
  { label: "About", href: "/#about", description: "About me, experience & education" },
  { label: "Freelance", href: "/#freelance", description: "Web development services" },
  { label: "Skills", href: "/#stack", description: "Technical skills & ecosystem" },
  { label: "Projects", href: "/#work", description: "Featured projects" },
  { label: "Awards", href: "/#achievements", description: "Awards & achievements" },
  { label: "Contact", href: "/#contact", description: "Get in touch" },
];
