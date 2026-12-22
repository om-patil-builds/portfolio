import type { StaticImageData } from "next/image";
import portfolioPreview from "@/public/work/portfolio/home.webp";
import mobilePreview from "@/public/work/portfolio/mobile.webp";
import geoDesktop from "@/public/work/geointelligent/home.webp";
import geoMobile from "@/public/work/geointelligent/mobile.webp";
import empiricalIndia from "@/public/work/empirical-india.webp";

export interface Experience {
  role: string;
  organization: string;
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
  architecture: ArchitectureNode[];
  sections: { title: string; body: string }[];
  links: { label: string; href: string; primary?: boolean }[];
}

const email = "ompatil0993@gmail.com";

export const profile = {
  name: "Om Patil",
  initials: "op",
  portrait: "/images/om-enhanced.webp",
  role: "MERN Stack Developer",
  introduction: "Full-stack web development, from the interface to the database.",
  location: "Nashik, India",
  bio: [
    "I build responsive React interfaces and the APIs behind them using Node.js, Express, and MongoDB.",
    "On GeoIntelligent, I built the backend and the first version of the frontend. My teammate then refined the interface and added motion.",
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
  { role: "MERN Stack Intern", organization: "ARobiX Ai Pvt Ltd, Nashik", dates: "Current · Remote", contribution: "Developing MERN features, integrating REST APIs and AI functionality, and collaborating through Git and GitHub." },
  { role: "MERN Stack Intern", organization: "SoftCrowd Technologies, Nashik", dates: "Jan–Feb 2026 · Onsite", contribution: "Completed a one-month internship building web applications with MongoDB, Express.js, React.js, and Node.js as part of a team." },
];
export const education: { qualification: string; institution: string; dates: string }[] = [{ institution: "Sir Visvesvaraya Institute of Technology, Chincholi, Nashik", qualification: "B.E. in Computer Engineering", dates: "2023–2027 · In progress" }];
export const credentials: { title: string; issuer: string; date: string; href?: string }[] = [];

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
    skills: ["Node.js", "Express.js", "MongoDB", "MySQL", "REST API", "MVC Architecture", "JWT Authentication"],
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
    summary: "A prospecting tool for finding businesses by location and prioritizing leads. I developed the backend and designed and built the initial frontend. My teammate refined the UI and added animations.",
    technologies: ["React", "Node.js", "Express", "MongoDB", "Google Places API"],
    image: geoDesktop,
    mobileImage: geoMobile,
    imageAlt: "GeoIntel’s landing page pairs its business prospecting introduction with a globe traced by green arcs.",
    shareImage: "/work/geointelligent/home.webp",
    caption: "The GeoIntel landing page introduces location-based business discovery.",
    architecture: [
      { step: "Client UI", stack: "React", detail: "Business category & location search interface with refined UI motion.", sectionTitle: "Collaboration" },
      { step: "API Layer", stack: "Node.js · Express", detail: "Backend REST endpoints orchestrating prospecting workflows and lead prioritization.", sectionTitle: "My contribution" },
      { step: "Discovery & AI", stack: "Google Places API · Gemini", detail: "Fetches matching business listings by location and generates outreach summaries.", sectionTitle: "How it works" },
      { step: "Database", stack: "MongoDB", detail: "Stores discovered business records and prioritized prospect data.", sectionTitle: "My contribution" },
    ],
    sections: [
      { title: "How it works", body: "Users choose a business category and location. GeoIntel finds matching listings through Google Places and uses Gemini to generate business summaries that can inform outreach." },
      { title: "My contribution", body: "I worked on the backend and took the initial frontend from UI design through implementation." },
      { title: "Collaboration", body: "My teammate built on the initial frontend, refining the interface and adding animations." },
    ],
    links: [
      { label: "Live Demo", href: "https://geointel-five.vercel.app/", primary: true },
      { label: "GitHub", href: "https://github.com/om-patil-builds/geo-intelligence-platform" },
    ],
  },
  {
    slug: "empirical-india",
    title: "Empirical India",
    category: "Collaborative industrial manufacturing website",
    summary: "A professional industrial website showcasing manufacturing capabilities, machinery, product catalogs, and customer enquiry solutions.",
    technologies: ["Next.js", "React", "Tailwind CSS"],
    image: empiricalIndia,
    imageAlt: "Empirical India homepage featuring roll-forming machinery and a product enquiry call to action.",
    shareImage: "/work/empirical-india.webp",
    caption: "The homepage introduces Empirical India’s roll-forming and manufacturing capabilities.",
    architecture: [
      { step: "App Router", stack: "Next.js", detail: "Structures machinery, product catalog, and customer enquiry pages.", sectionTitle: "About the project" },
      { step: "UI Components", stack: "React", detail: "Presents roll-forming lines, manufacturing capabilities, and interactive showcases.", sectionTitle: "About the project" },
      { step: "Utility Styling", stack: "Tailwind CSS", detail: "Delivers responsive layout and industrial presentation across public pages.", sectionTitle: "Technology" },
    ],
    sections: [
      { title: "About the project", body: "A professional industrial website showcasing manufacturing capabilities, machinery, product catalogs, and customer enquiry solutions." },
      { title: "Technology", body: "The live site is built with Next.js and React, with Tailwind CSS utility classes visible in its public pages." },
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
    imageAlt: "Om Patil’s developer portfolio with the profile panel and MERN stack console.",
    shareImage: "/work/portfolio/share.png",
    caption: "One content record supplies the project summary, case study, and sharing metadata.",
    architecture: [
      { step: "Typed Data", stack: "TypeScript", detail: "Single typed collection driving project cards, case studies, and metadata.", sectionTitle: "Scope" },
      { step: "Server Pages", stack: "Next.js App Router", detail: "Server-renders homepage and /work/[slug] routes with proxy.ts 404 handling.", sectionTitle: "Engineering decision" },
      { step: "Client Islands", stack: "React Client", detail: "Isolates theme storage, 3D optical instruments, and stack console controls.", sectionTitle: "Engineering decision" },
      { step: "Design System", stack: "Tailwind CSS", detail: "Tokenized light/dark glass surfaces, typography, and reduced-motion fallbacks.", sectionTitle: "Result" },
    ],
    sections: [
      { title: "Scope", body: "This site serves two readers: someone scanning for a role match and someone exploring the implementation. It brings a compact work index and independently shareable project pages into the same reading flow." },
      { title: "Engineering decision", body: "The homepage and case studies render on the server from one typed collection. The theme switch handles browser storage in a small client component. The interactive stack console is isolated from the server-rendered page. Its reserved output area keeps nearby controls in place when a different layer is selected." },
      { title: "Result", body: "Project summaries, detailed notes and share metadata use the same records. The primary navigation and case studies remain readable with JavaScript disabled." },
    ],
    links: [{ label: "GitHub", href: "https://github.com/om-patil-builds/portfolio" }, { label: "Live demo", href: "/" }],
  },
];

export const navigation = [
  { label: "Projects", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#stack" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];
