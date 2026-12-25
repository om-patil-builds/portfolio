export type StackLayerIndex = 0 | 1 | 2; // 0 = Client, 1 = Server, 2 = Data

export interface SkillMeta {
  layer: StackLayerIndex;
  role: string;
  summary: string;
  connects: string[];
}

const RAW_META: Record<string, SkillMeta> = {
  // Frontend development
  "React.js": {
    layer: 0,
    role: "Component UI",
    summary: "Builds modular, interactive interfaces, custom hooks, and state-driven views.",
    connects: ["Next.js", "JavaScript", "TypeScript", "Tailwind CSS", "REST API", "Node.js"],
  },
  "Next.js": {
    layer: 0,
    role: "App Router",
    summary: "Combines Server Components, App Router metadata, and static/dynamic rendering.",
    connects: ["React.js", "TypeScript", "Tailwind CSS", "Vercel", "Node.js"],
  },
  JavaScript: {
    layer: 0,
    role: "Core runtime",
    summary: "Powers asynchronous browser interactions and full-stack Node.js services.",
    connects: ["React.js", "TypeScript", "Node.js", "HTML5", "CSS3"],
  },
  TypeScript: {
    layer: 0,
    role: "Type safety",
    summary: "Enforces typed data contracts across content records, components, and APIs.",
    connects: ["Next.js", "React.js", "JavaScript", "Node.js", "VS Code"],
  },
  "Tailwind CSS": {
    layer: 0,
    role: "Utility styling",
    summary: "Implements responsive layout grids and tokenized design systems rapidly.",
    connects: ["Next.js", "React.js", "CSS3", "HTML5"],
  },
  HTML5: {
    layer: 0,
    role: "Semantic markup",
    summary: "Structures accessible landmarks, forms, and SEO-friendly document outlines.",
    connects: ["CSS3", "JavaScript", "Tailwind CSS", "React.js"],
  },
  CSS3: {
    layer: 0,
    role: "Visual craft",
    summary: "Drives custom properties, glass surfaces, responsive media queries, and motion.",
    connects: ["HTML5", "Tailwind CSS", "JavaScript"],
  },

  // Backend & databases
  "Node.js": {
    layer: 1,
    role: "Server runtime",
    summary: "Executes event-driven REST services, integrations, and backend workflows.",
    connects: ["Express.js", "JavaScript", "TypeScript", "MongoDB", "MySQL", "REST API", "Docker"],
  },
  "Express.js": {
    layer: 1,
    role: "API framework",
    summary: "Structures middleware pipelines, routing, and MVC backend controllers.",
    connects: ["Node.js", "REST API", "MVC Architecture", "JWT Authentication", "MongoDB", "Postman"],
  },
  MongoDB: {
    layer: 2,
    role: "Document store",
    summary: "Persists flexible JSON-like schemas and indexed collections for MERN apps.",
    connects: ["Node.js", "Express.js", "REST API", "MVC Architecture"],
  },
  MySQL: {
    layer: 2,
    role: "Relational SQL",
    summary: "Models normalized relational tables, joins, and structured transactions.",
    connects: ["Node.js", "Express.js", "MVC Architecture"],
  },
  "REST API": {
    layer: 1,
    role: "Service contract",
    summary: "Connects client interfaces with backend endpoints and third-party services.",
    connects: ["Express.js", "Node.js", "React.js", "Postman", "JWT Authentication", "Google Gemini"],
  },
  "MVC Architecture": {
    layer: 1,
    role: "Code structure",
    summary: "Separates data models, request controllers, and presentation concerns cleanly.",
    connects: ["Express.js", "MongoDB", "MySQL", "Node.js"],
  },
  "JWT Authentication": {
    layer: 1,
    role: "Stateless auth",
    summary: "Secures protected API routes and user sessions with signed bearer tokens.",
    connects: ["Express.js", "REST API", "Node.js"],
  },

  // Cloud & deployment
  AWS: {
    layer: 1,
    role: "Cloud infra",
    summary: "Provides scalable cloud compute and hosting primitives for web workloads.",
    connects: ["Docker", "Nginx", "Node.js"],
  },
  Vercel: {
    layer: 1,
    role: "Edge hosting",
    summary: "Deploys Next.js, React, and Vite frontends with preview branches and edge routing.",
    connects: ["Next.js", "React.js", "GitHub", "Cloudflare"],
  },
  Render: {
    layer: 1,
    role: "API hosting",
    summary: "Hosts Node.js, Express, and WebSocket backend services with managed environment config.",
    connects: ["Node.js", "Express.js", "GitHub", "MongoDB"],
  },
  Cloudflare: {
    layer: 1,
    role: "DNS & CDN",
    summary: "Handles DNS routing, TLS termination, and edge caching in front of apps.",
    connects: ["Vercel", "Nginx", "REST API"],
  },
  Docker: {
    layer: 1,
    role: "Containers",
    summary: "Packages runtimes and services into reproducible container environments.",
    connects: ["Node.js", "Nginx", "AWS", "Git"],
  },
  Nginx: {
    layer: 1,
    role: "Reverse proxy",
    summary: "Routes incoming HTTP traffic, static assets, and upstream Node services.",
    connects: ["Docker", "AWS", "Cloudflare", "Node.js"],
  },

  // Developer tools & AI
  Git: {
    layer: 1,
    role: "Version control",
    summary: "Tracks feature branches, clean commits, and collaborative code history.",
    connects: ["GitHub", "VS Code", "Docker"],
  },
  GitHub: {
    layer: 1,
    role: "Collaboration",
    summary: "Coordinates pull requests, team reviews, and deployment integrations.",
    connects: ["Git", "Vercel", "Render"],
  },
  Postman: {
    layer: 1,
    role: "API testing",
    summary: "Validates REST endpoints, request payloads, auth headers, and responses.",
    connects: ["REST API", "Express.js", "JWT Authentication"],
  },
  "OpenAI / ChatGPT": {
    layer: 1,
    role: "AI integration",
    summary: "Supports AI-assisted development workflows and prompt-driven API features.",
    connects: ["REST API", "Google Gemini", "Claude AI"],
  },
  "Google Gemini": {
    layer: 1,
    role: "AI summaries",
    summary: "Generates business outreach summaries in GeoIntelligent and AI web workflows.",
    connects: ["REST API", "Node.js", "React.js", "OpenAI / ChatGPT"],
  },
  "Claude AI": {
    layer: 1,
    role: "AI workflow",
    summary: "Assists with architecture reasoning, code review, and AI feature prototyping.",
    connects: ["OpenAI / ChatGPT", "VS Code", "TypeScript"],
  },
  "VS Code": {
    layer: 0,
    role: "IDE & tooling",
    summary: "Primary editor for TypeScript diagnostics, debugging, and Git integration.",
    connects: ["TypeScript", "Git", "Claude AI"],
  },
};

export function getSkillMeta(skill: string): SkillMeta {
  return (
    RAW_META[skill] ?? {
      layer: 1,
      role: "Engineering stack",
      summary: "Part of the full-stack web engineering toolkit.",
      connects: [],
    }
  );
}

// Symmetric adjacency lookup so hovering or selecting any node highlights both directions cleanly
export function getConnectedSkills(skill: string): string[] {
  const direct = new Set(getSkillMeta(skill).connects);
  for (const [other, meta] of Object.entries(RAW_META)) {
    if (meta.connects.includes(skill)) {
      direct.add(other);
    }
  }
  direct.delete(skill);
  return Array.from(direct);
}

export const LAYER_LABELS: Record<StackLayerIndex, string> = {
  0: "Client layer",
  1: "Server & tooling",
  2: "Data layer",
};

const SKILL_ALIASES: Record<string, string[]> = {
  "React.js": ["React", "React.js", "React 19"],
  "Express.js": ["Express", "Express.js", "Express 5"],
  "Google Gemini": ["Google Gemini", "Gemini"],
  "Tailwind CSS": ["Tailwind CSS", "TailwindCSS"],
  MongoDB: ["MongoDB", "MongoDB Atlas", "Mongoose"],
};

export function resolveCanonicalSkill(tech: string, allSkills: string[]): string | undefined {
  if (allSkills.includes(tech)) return tech;
  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    if (aliases.includes(tech) && allSkills.includes(canonical)) {
      return canonical;
    }
  }
  return undefined;
}

export function matchProjectEvidence<T extends { technologies: string[]; summary?: string; sections?: { body: string }[] }>(
  skill: string,
  projects: T[],
): T[] {
  const aliases = SKILL_ALIASES[skill] ?? [skill];
  return projects.filter(project => {
    if (project.technologies.some(tech => aliases.includes(tech))) return true;
    // Match explicitly documented integrations (e.g. Gemini summaries in GeoIntelligent sections)
    if (skill === "Google Gemini" && project.sections?.some(s => /\bGemini\b/i.test(s.body))) {
      return true;
    }
    return false;
  });
}

export interface EcosystemEdge {
  from: string;
  to: string;
}

export function buildEcosystemEdges(visibleSkills: Set<string>): EcosystemEdge[] {
  const seen = new Set<string>();
  const edges: EcosystemEdge[] = [];

  for (const from of visibleSkills) {
    for (const to of getSkillMeta(from).connects) {
      if (!visibleSkills.has(to)) continue;
      const key = from < to ? `${from}::${to}` : `${to}::${from}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from, to });
    }
  }
  return edges;
}
