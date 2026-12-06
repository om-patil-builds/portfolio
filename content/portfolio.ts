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
  image: string;
  imageAlt: string;
  shareImage: string;
  caption: string;
  scope: string;
  decision: string;
  result: string;
  links: { label: string; href: string }[];
}

export const profile = {
  name: "Om Patil",
  initials: "op",
  role: "MERN Stack Developer",
  introduction: "Full-stack web development, from the interface to the database.",
  bio: "", // Placeholder for Om’s approved first-person bio.
  email: "", // Placeholder for a public contact address.
  resume: "", // Placeholder for an approved résumé URL.
  profiles: [] as { label: string; href: string }[],
};

export const experience: Experience[] = []; // Placeholder for verified role history.
export const skills = [
  { layer: "Interface", tools: "React" },
  { layer: "Server & API", tools: "Node.js, Express" },
  { layer: "Database", tools: "MongoDB" },
];

export const projects: Project[] = [
  {
    slug: "developer-portfolio",
    title: "Developer portfolio",
    category: "Personal website",
    summary: "A closer look at the design and engineering of the site you’re exploring.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: "/work/portfolio/home.webp",
    imageAlt: "Desktop homepage with Om Patil’s name beside a green wireframe knot.",
    shareImage: "/work/portfolio/share.png",
    caption: "The wireframe is a static render, so its geometry adds detail without a rendering loop.",
    scope: "This site serves two readers: someone scanning for a role match and someone exploring the implementation. It brings a compact work index and independently shareable project pages into the same reading flow.",
    decision: "The homepage and case studies render on the server from one typed collection. The theme switch handles browser storage in a small client component. The illustration ships as an optimized image, which keeps its fine lines visible without running a 3D scene.",
    result: "Project summaries, detailed notes and share metadata use the same records. The primary navigation and case studies remain readable with JavaScript disabled.",
    links: [{ label: "Explore the homepage", href: "/" }],
  },
];

export const navigation = [
  { label: "Work", href: "/#work" },
  { label: "Stack", href: "/#stack" },
  ...(experience.length ? [{ label: "Experience", href: "/#experience" }] : []),
  { label: "Contact", href: "/#contact" },
];
