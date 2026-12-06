import type { StaticImageData } from "next/image";
import portfolioPreview from "@/public/work/portfolio/home.webp";
import mobilePreview from "@/public/work/portfolio/mobile.webp";
import geoDesktop from "@/public/work/geointelligent/home.webp";
import geoMobile from "@/public/work/geointelligent/mobile.webp";

export interface Experience {
  role: string;
  organization: string;
  dates: string;
  contribution: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  summary: string;
  technologies: string[];
  image: StaticImageData;
  mobileImage?: StaticImageData;
  imageAlt: string;
  shareImage: string;
  caption: string;
  sections: { title: string; body: string }[];
  links: { label: string; href: string; primary?: boolean }[];
}

export const profile = {
  name: "Om Patil",
  initials: "op",
  portrait: "/images/profile.jpg",
  role: "MERN Stack Developer",
  introduction: "Full-stack web development, from the interface to the database.",
  bio: "I’m Om, a MERN Stack Developer. I work across React interfaces, Node.js and Express servers, and MongoDB databases. I’m interested in opportunities to build full-stack web applications.",
  email: "", // Placeholder for a public contact address.
  resume: "/om-patil-resume.pdf",
  profiles: [{ label: "GitHub", href: "https://github.com/om-patil-builds" }],
};

export const experience: Experience[] = []; // Placeholder for verified role history.
export const education: { qualification: string; institution: string; dates: string }[] = [];
export const credentials: { title: string; issuer: string; date: string; href?: string }[] = [];

export const stackLayers = [
  { layer: "Client", tools: ["React"], sample: "root.render(<App />)" },
  { layer: "Server", tools: ["Node.js", "Express"], sample: 'app.get("/projects", listProjects)' },
  { layer: "Data", tools: ["MongoDB"], sample: "db.projects.find({})" },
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
    sections: [
      { title: "Scope", body: "This site serves two readers: someone scanning for a role match and someone exploring the implementation. It brings a compact work index and independently shareable project pages into the same reading flow." },
      { title: "Engineering decision", body: "The homepage and case studies render on the server from one typed collection. The theme switch handles browser storage in a small client component. The interactive stack console is isolated from the server-rendered page. Its reserved output area keeps nearby controls in place when a different layer is selected." },
      { title: "Result", body: "Project summaries, detailed notes and share metadata use the same records. The primary navigation and case studies remain readable with JavaScript disabled." },
    ],
    links: [{ label: "GitHub", href: "https://github.com/om-patil-builds/portfolio" }, { label: "Live demo", href: "/" }],
  },
];

export const navigation = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#stack" },
  { label: "Projects", href: "/#work" },
  { label: "Contact", href: "/#contact" },
];
