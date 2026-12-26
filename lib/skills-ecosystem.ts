export type StackLayerIndex = 0 | 1 | 2; // 0 = Client, 1 = Server, 2 = Data

export type SkillMotionKind =
  | "orbit"
  | "lift"
  | "waveform"
  | "pulse"
  | "spark"
  | "snap"
  | "glide"
  | "dock"
  | "lock"
  | "branch";

export interface SkillCodeSample {
  file: string;
  snippet: string;
}

export interface SkillMeta {
  layer: StackLayerIndex;
  role: string;
  summary: string;
  connects: string[];
  motion: SkillMotionKind;
  code: SkillCodeSample;
  projectUsage?: Record<string, string>;
}

const RAW_META: Record<string, SkillMeta> = {
  // Frontend development
  "React.js": {
    layer: 0,
    role: "Component UI",
    summary: "Builds modular, interactive interfaces, custom hooks, and state-driven client views.",
    connects: ["Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Web Audio API", "Node.js"],
    motion: "orbit",
    code: {
      file: "useVoiceSession.tsx",
      snippet: `const [status, setStatus] = useState<"idle" | "listening">("idle");
const abortRef = useRef<AbortController | null>(null);
const interrupt = () => abortRef.current?.abort("barge-in");`,
    },
    projectUsage: {
      "ai-voice-assistant": "React 19 client managing live microphone state, barge-in controls, and quota UI.",
      "geointelligent-platform": "Category and location search interface with interactive lead prioritization.",
      "empirical-india": "Modular roll-forming machinery catalogue and customer enquiry components.",
      "ovee-paithani": "Client storefront components for product catalogues, cart, wishlist, and checkout flows.",
    },
  },
  "Next.js": {
    layer: 0,
    role: "App Router",
    summary: "Combines Server Components, App Router metadata, and static or dynamic rendering.",
    connects: ["React.js", "TypeScript", "Tailwind CSS", "Vercel", "Node.js"],
    motion: "lift",
    code: {
      file: "app/collections/[slug]/page.tsx",
      snippet: `export async function generateMetadata({ params }: Props) {
  const collection = await getCollection((await params).slug);
  return { title: \`\${collection.name} — Ovee Paithani\` };
}`,
    },
    projectUsage: {
      "empirical-india": "App Router structure for machinery catalogue pages and SEO metadata.",
      "ovee-paithani": "App Router storefront pages, collection routes, and retail/wholesale shopping flows.",
    },
  },
  TypeScript: {
    layer: 0,
    role: "Type safety",
    summary: "Enforces typed data contracts across storefront models, UI components, and APIs.",
    connects: ["Next.js", "React.js", "JavaScript", "Node.js", "VS Code"],
    motion: "snap",
    code: {
      file: "types/commerce.ts",
      snippet: `export interface CartItem {
  productId: string;
  quantity: number;
  mode: "retail" | "wholesale";
}`,
    },
    projectUsage: {
      "ovee-paithani": "Typed product catalogues, cart, wishlist, wholesale enquiry, and order tracking models.",
    },
  },
  JavaScript: {
    layer: 0,
    role: "Core runtime",
    summary: "Powers asynchronous browser interactions, AudioWorklet nodes, and Node.js services.",
    connects: ["React.js", "TypeScript", "Node.js", "Web Audio API", "HTML5", "CSS3"],
    motion: "snap",
    code: {
      file: "pcm-processor.js",
      snippet: `class PcmProcessor extends AudioWorkletProcessor {
  process([input]) {
    if (input?.[0]) this.port.postMessage(floatTo16k(input[0]));
    return true;
  }
}`,
    },
  },
  "Tailwind CSS": {
    layer: 0,
    role: "Utility styling",
    summary: "Implements responsive layout grids and tokenized design systems rapidly.",
    connects: ["Next.js", "React.js", "CSS3", "HTML5"],
    motion: "glide",
    code: {
      file: "storefront-grid.tsx",
      snippet: `<section className="grid grid-cols-1 md:grid-cols-12 gap-4">
  <div className="md:col-span-7 bg-[var(--surface)]" />
</section>`,
    },
    projectUsage: {
      "empirical-india": "Responsive industrial layout across product showcases and enquiry forms.",
      "ovee-paithani": "Responsive boutique storefront system across mobile drawers, catalogues, and checkout.",
    },
  },
  "Web Audio API": {
    layer: 0,
    role: "PCM & AudioWorklet",
    summary: "Captures 16 kHz mono PCM frames off the main thread and schedules gapless playback.",
    connects: ["React.js", "WebSockets", "JavaScript", "Edge Neural TTS", "Groq Whisper"],
    motion: "waveform",
    code: {
      file: "audioWorklet.ts",
      snippet: `const ctx = new AudioContext({ sampleRate: 16000 });
await ctx.audioWorklet.addModule("/pcm-processor.js");
const mic = new AudioWorkletNode(ctx, "pcm-capture");
mic.port.onmessage = ({ data }) => socket.send(data);`,
    },
    projectUsage: {
      "ai-voice-assistant":
        "Off-thread AudioWorklet capture with silence filtering, instant barge-in abort, and PlaybackCursor resumption.",
    },
  },
  HTML5: {
    layer: 0,
    role: "Semantic markup",
    summary: "Structures accessible landmarks, forms, and SEO-friendly document outlines.",
    connects: ["CSS3", "JavaScript", "Tailwind CSS", "React.js"],
    motion: "glide",
    code: {
      file: "section.html",
      snippet: `<section id="stack" aria-labelledby="skills-heading">
  <div role="group" aria-label="Filter technical skills" />
</section>`,
    },
  },
  CSS3: {
    layer: 0,
    role: "Visual craft",
    summary: "Drives custom properties, responsive grid layouts, and reduced-motion-safe transitions.",
    connects: ["HTML5", "Tailwind CSS", "JavaScript"],
    motion: "glide",
    code: {
      file: "globals.css",
      snippet: `.tech-tile {
  background: color-mix(in srgb, var(--surface) 52%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent);
}`,
    },
  },

  // Backend & databases
  "Node.js": {
    layer: 1,
    role: "Server runtime",
    summary: "Executes event-driven REST APIs, real-time WebSocket streams, and AI integrations.",
    connects: ["Express.js", "WebSockets", "MongoDB", "MySQL", "REST API", "Docker"],
    motion: "dock",
    code: {
      file: "server.js",
      snippet: `const server = http.createServer(app);
attachVoiceSocket(server, { abortOnBargeIn: true });
server.listen(process.env.PORT || 8080);`,
    },
    projectUsage: {
      "ai-voice-assistant": "Orchestrates STT, LLM token streaming, TTS synthesis, and daily quota guards.",
      "geointelligent-platform": "Executes business prospecting workflows and third-party API aggregation.",
      "ovee-paithani": "Team-developed backend runtime supporting e-commerce APIs, payments, and email alerts.",
    },
  },
  "Express.js": {
    layer: 1,
    role: "API framework",
    summary: "Structures middleware pipelines, CORS origin validation, and MVC backend controllers.",
    connects: ["Node.js", "REST API", "MVC Architecture", "JWT Authentication", "MongoDB", "Postman"],
    motion: "dock",
    code: {
      file: "app.js",
      snippet: `app.use(cors({ origin: allowedOrigins }));
app.use("/api/prospects", verifyJwt, prospectRouter);
app.use(errorHandler);`,
    },
    projectUsage: {
      "ai-voice-assistant": "Express 5 server handling session recovery routes, rate limits, and health checks.",
      "geointelligent-platform": "REST API layer powering business discovery and lead ranking endpoints.",
      "ovee-paithani": "Team-developed server routes handling catalogues, customer accounts, wholesale, and orders.",
    },
  },
  MongoDB: {
    layer: 2,
    role: "Document store",
    summary: "Persists flexible JSON schemas, indexed collections, and conversational session state.",
    connects: ["Node.js", "Express.js", "REST API", "MVC Architecture", "Render"],
    motion: "lock",
    code: {
      file: "session.model.ts",
      snippet: `await Session.findOneAndUpdate(
  { sessionId },
  { $set: { cursorIndex, locale, messages } },
  { upsert: true, new: true }
);`,
    },
    projectUsage: {
      "ai-voice-assistant": "MongoDB Atlas persistence via Mongoose for session recovery with in-memory fallback.",
      "geointelligent-platform": "Stores discovered business listings and prioritized prospect records.",
      "ovee-paithani": "Team-managed persistence storing saree collections, customer accounts, orders, and enquiries.",
    },
  },
  WebSockets: {
    layer: 1,
    role: "Duplex streaming",
    summary: "Maintains low-latency full-duplex binary audio and token streams via ws.",
    connects: ["Node.js", "Express.js", "Web Audio API", "Groq Whisper", "Edge Neural TTS", "Render"],
    motion: "pulse",
    code: {
      file: "ws-gateway.ts",
      snippet: `wss.on("connection", (ws) => {
  ws.on("message", (frame) => router.handleBinary(frame));
  stream.on("sentence", (mp3) => ws.send(mp3));
});`,
    },
    projectUsage: {
      "ai-voice-assistant": "Bidirectional ws stream carrying 16 kHz mic audio up and synthesized TTS sentences down.",
    },
  },
  MySQL: {
    layer: 2,
    role: "Relational SQL",
    summary: "Models normalized relational tables, foreign-key joins, and structured transactions.",
    connects: ["Node.js", "Express.js", "MVC Architecture"],
    motion: "lock",
    code: {
      file: "queries.sql",
      snippet: `SELECT p.id, p.name, c.label
FROM projects p
JOIN categories c ON p.category_id = c.id
ORDER BY p.priority DESC;`,
    },
  },
  "REST API": {
    layer: 1,
    role: "Service contract",
    summary: "Connects client interfaces with backend endpoints and third-party AI services.",
    connects: ["Express.js", "Node.js", "React.js", "Postman", "JWT Authentication", "Google Gemini"],
    motion: "pulse",
    code: {
      file: "places.controller.ts",
      snippet: `export async function searchBusinesses(req, res) {
  const { category, city } = validateQuery(req.query);
  const leads = await placesService.discover(category, city);
  return res.status(200).json({ leads });
}`,
    },
    projectUsage: {
      "ovee-paithani":
        "Frontend API integration for customer auth, cart, wishlist, checkout, order tracking, and wholesale forms.",
    },
  },
  "MVC Architecture": {
    layer: 1,
    role: "Code structure",
    summary: "Separates data models, request controllers, and service logic cleanly.",
    connects: ["Express.js", "MongoDB", "MySQL", "Node.js"],
    motion: "lock",
    code: {
      file: "structure.txt",
      snippet: `src/
 ├── models/      # Mongoose & SQL schemas
 ├── controllers/ # HTTP request validation
 └── services/    # LLM, STT & business logic`,
    },
  },
  "JWT Authentication": {
    layer: 1,
    role: "Stateless auth",
    summary: "Secures protected API routes and user sessions with signed bearer tokens.",
    connects: ["Express.js", "REST API", "Node.js"],
    motion: "lock",
    code: {
      file: "auth.middleware.ts",
      snippet: `const token = req.headers.authorization?.split(" ")[1];
req.user = jwt.verify(token, process.env.JWT_SECRET);
next();`,
    },
    projectUsage: {
      "ovee-paithani": "Frontend customer authentication and protected session flows for accounts and order tracking.",
    },
  },

  // Cloud & deployment
  AWS: {
    layer: 1,
    role: "Cloud infra",
    summary: "Provides scalable cloud compute and networking primitives for web workloads.",
    connects: ["Docker", "Nginx", "Node.js"],
    motion: "dock",
    code: {
      file: "deploy.yml",
      snippet: `aws ecr get-login-password --region ap-south-1
docker push $ECR_REGISTRY/api:latest
aws ecs update-service --force-new-deployment`,
    },
  },
  Vercel: {
    layer: 1,
    role: "Edge hosting",
    summary: "Deploys Next.js and React frontends with preview branches and edge routing.",
    connects: ["Next.js", "React.js", "GitHub", "Cloudflare"],
    motion: "lift",
    code: {
      file: "vercel.json",
      snippet: `{
  "framework": "nextjs",
  "headers": [{ "source": "/(.*)", "headers": [...] }]
}`,
    },
    projectUsage: {
      "ai-voice-assistant": "Hosts the React 19 + Vite voice client with Web AudioWorklet assets.",
    },
  },
  Render: {
    layer: 1,
    role: "API hosting",
    summary: "Hosts Node.js, Express, and WebSocket backend services with managed environment config.",
    connects: ["Node.js", "Express.js", "WebSockets", "GitHub", "MongoDB"],
    motion: "dock",
    code: {
      file: "render.yaml",
      snippet: `services:
  - type: web
    name: voice-assistant-api
    env: node
    startCommand: node dist/server.js`,
    },
    projectUsage: {
      "ai-voice-assistant": "Runs the persistent Node.js + Express 5 + ws backend for live audio sessions.",
    },
  },
  Cloudflare: {
    layer: 1,
    role: "DNS & CDN",
    summary: "Handles DNS routing, TLS termination, and edge caching in front of web apps.",
    connects: ["Vercel", "Nginx", "REST API"],
    motion: "pulse",
    code: {
      file: "edge-headers.txt",
      snippet: `Cache-Control: public, max-age=0, must-revalidate
Strict-Transport-Security: max-age=31536000; includeSubDomains`,
    },
  },
  Docker: {
    layer: 1,
    role: "Containers",
    summary: "Packages runtimes and services into reproducible container images.",
    connects: ["Node.js", "Nginx", "AWS", "Git"],
    motion: "dock",
    code: {
      file: "Dockerfile",
      snippet: `FROM node:22-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/server.js"]`,
    },
  },
  Nginx: {
    layer: 1,
    role: "Reverse proxy",
    summary: "Routes incoming HTTP and WebSocket upgrades cleanly to upstream Node services.",
    connects: ["Docker", "AWS", "Cloudflare", "Node.js"],
    motion: "dock",
    code: {
      file: "nginx.conf",
      snippet: `location /ws {
  proxy_pass http://node_upstream;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
}`,
    },
  },

  // Developer tools & AI
  "Google Gemini": {
    layer: 1,
    role: "AI summaries",
    summary: "Generates structured business outreach summaries and multimodal AI workflows.",
    connects: ["REST API", "Node.js", "React.js", "OpenAI / ChatGPT"],
    motion: "spark",
    code: {
      file: "summary.service.ts",
      snippet: `const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: \`Summarize outreach angle for \${business.name}\`,
});`,
    },
    projectUsage: {
      "geointelligent-platform": "Generates outreach summaries for discovered Google Places leads.",
    },
  },
  "Groq Whisper": {
    layer: 1,
    role: "Multilingual STT",
    summary: "Transcribes English, Marathi, and Hindi speech with silence gating and rate guards.",
    connects: ["Web Audio API", "WebSockets", "Node.js", "Edge Neural TTS", "REST API"],
    motion: "waveform",
    code: {
      file: "stt.service.ts",
      snippet: `const { text } = await groq.audio.transcriptions.create({
  file: toFile(pcmWav, "speech.wav"),
  model: "whisper-large-v3-turbo",
});`,
    },
    projectUsage: {
      "ai-voice-assistant":
        "Transcribes English, Marathi, and Hindi voice input with conditional Marathi refinement and STT rate limiting.",
    },
  },
  "Edge Neural TTS": {
    layer: 1,
    role: "Streaming speech",
    summary: "Synthesizes neural speech sentence-by-sentence as tokens stream, with Web Speech fallback.",
    connects: ["WebSockets", "Web Audio API", "Groq Whisper", "Node.js"],
    motion: "waveform",
    code: {
      file: "tts-stream.ts",
      snippet: `for await (const sentence of splitSentences(llmStream)) {
  const audio = await edgeTts.synthesize(sentence, locale);
  cursor.enqueue(audio, { signal: bargeIn.signal });
}`,
    },
    projectUsage: {
      "ai-voice-assistant":
        "Concurrent sentence-level speech synthesis paired with PlaybackCursor and Web Speech API fallback.",
    },
  },
  "OpenAI / ChatGPT": {
    layer: 1,
    role: "AI integration",
    summary: "Powers conversational LLM pipelines, structured outputs, and rapid prototyping.",
    connects: ["REST API", "Google Gemini", "Claude AI", "Groq Whisper"],
    motion: "spark",
    code: {
      file: "llm-stream.ts",
      snippet: `const stream = await client.chat.completions.create({
  model: "gpt-oss-20b",
  messages: history,
  stream: true,
}, { signal: abortController.signal });`,
    },
  },
  "Claude AI": {
    layer: 1,
    role: "AI workflow",
    summary: "Assists with architecture reasoning, code review, and full-stack feature prototyping.",
    connects: ["OpenAI / ChatGPT", "VS Code", "TypeScript"],
    motion: "spark",
    code: {
      file: "review.prompt.md",
      snippet: `Analyze WebSocket barge-in race conditions between
AbortController cancellation and PlaybackCursor reset.`,
    },
  },
  Git: {
    layer: 1,
    role: "Version control",
    summary: "Tracks feature branches, clean atomic commits, and collaborative code history.",
    connects: ["GitHub", "VS Code", "Docker"],
    motion: "branch",
    code: {
      file: "terminal",
      snippet: `git checkout -b feat/voice-barge-in
git add -p && git commit -m "feat: cancel TTS on VAD onset"`,
    },
  },
  GitHub: {
    layer: 1,
    role: "Collaboration",
    summary: "Coordinates pull requests, code reviews, and automated Vercel/Render deployments.",
    connects: ["Git", "Vercel", "Render"],
    motion: "branch",
    code: {
      file: "workflow.yml",
      snippet: `on: [push, pull_request]
jobs:
  verify:
    run: npm run lint && npm run build`,
    },
  },
  Postman: {
    layer: 1,
    role: "API testing",
    summary: "Validates REST endpoints, request payloads, auth headers, and edge cases.",
    connects: ["REST API", "Express.js", "JWT Authentication"],
    motion: "pulse",
    code: {
      file: "tests.js",
      snippet: `pm.test("Returns 200 & lead list", () => {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().leads).to.be.an("array");
});`,
    },
  },
  "VS Code": {
    layer: 0,
    role: "IDE & tooling",
    summary: "Primary editor for TypeScript diagnostics, debugging, and Git workflows.",
    connects: ["TypeScript", "Git", "Claude AI"],
    motion: "snap",
    code: {
      file: "settings.json",
      snippet: `{
  "typescript.tsdk": "node_modules/typescript/lib",
  "editor.codeActionsOnSave": { "source.fixAll.eslint": "explicit" }
}`,
    },
  },
};

export function getSkillMeta(skill: string): SkillMeta {
  return (
    RAW_META[skill] ?? {
      layer: 1,
      role: "Engineering stack",
      summary: "Part of the full-stack web engineering toolkit.",
      connects: [],
      motion: "lift",
      code: {
        file: "stack.ts",
        snippet: `// Configured in production workflow`,
      },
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
  "Next.js": ["Next.js", "Next"],
  "Node.js": ["Node.js", "Node"],
  "Express.js": ["Express", "Express.js", "Express 5"],
  "Google Gemini": ["Google Gemini", "Gemini"],
  "Tailwind CSS": ["Tailwind CSS", "TailwindCSS"],
  MongoDB: ["MongoDB", "MongoDB Atlas", "Mongoose"],
  WebSockets: ["WebSockets", "WebSocket", "ws"],
  "Web Audio API": ["Web Audio API", "Web Audio", "AudioWorklet"],
  "Groq Whisper": ["Groq Whisper", "Whisper"],
  "Edge Neural TTS": ["Edge Neural TTS", "Edge TTS", "Web Speech"],
  "REST API": ["REST API", "REST APIs"],
  "JWT Authentication": ["JWT Authentication", "JWT"],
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

export function matchProjectEvidence<
  T extends {
    slug?: string;
    technologies: string[];
    summary?: string;
    sections?: { body: string }[];
    architecture?: { stack: string; detail: string }[];
  },
>(skill: string, projects: T[]): T[] {
  const aliases = SKILL_ALIASES[skill] ?? [skill];
  return projects.filter(project => {
    if (project.technologies.some(tech => aliases.includes(tech))) return true;
    // Match explicitly documented integrations (e.g. Gemini summaries in GeoIntelligent sections)
    if (skill === "Google Gemini" && project.sections?.some(s => /\bGemini\b/i.test(s.body))) {
      return true;
    }
    if (
      project.architecture?.some(node =>
        aliases.some(alias => new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(node.stack)),
      )
    ) {
      return true;
    }
    return false;
  });
}

export function getProjectUsageNote(
  skill: string,
  project: {
    slug: string;
    technologies: string[];
    architecture?: { step: string; stack: string; detail: string }[];
  },
): string | undefined {
  const curated = getSkillMeta(skill).projectUsage?.[project.slug];
  if (curated) return curated;

  const aliases = SKILL_ALIASES[skill] ?? [skill];
  const node = project.architecture?.find(item =>
    aliases.some(alias =>
      new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(
        `${item.stack} ${item.detail}`,
      ),
    ),
  );
  return node?.detail;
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
