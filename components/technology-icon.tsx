import type { CSSProperties } from "react";

// Monochrome masks keep all 31 marks legible across both themes.
const icons: Record<string, [string, string]> = {
  "React.js": ["react", "#61dafb"],
  "Next.js": ["nextdotjs", "var(--ink)"],
  JavaScript: ["javascript", "#f7df1e"],
  TypeScript: ["typescript", "#3178c6"],
  "Tailwind CSS": ["tailwindcss", "#06b6d4"],
  "Web Audio API": ["webaudio", "#38bdf8"],
  HTML5: ["html5", "#e34f26"],
  CSS3: ["css", "#8b5cf6"],
  "Node.js": ["nodedotjs", "#5fa04e"],
  "Express.js": ["express", "var(--ink)"],
  MongoDB: ["mongodb", "#47a248"],
  WebSockets: ["websockets", "#a78bfa"],
  MySQL: ["mysql", "#4479a1"],
  "REST API": ["api", "var(--accent)"],
  "MVC Architecture": ["mvc", "var(--accent)"],
  "JWT Authentication": ["jsonwebtokens", "#d63aff"],
  AWS: ["aws", "#ff9900"],
  Vercel: ["vercel", "var(--ink)"],
  Render: ["render", "var(--ink)"],
  Cloudflare: ["cloudflare", "#f38020"],
  Docker: ["docker", "#2496ed"],
  Nginx: ["nginx", "#009639"],
  Git: ["git", "#f05032"],
  GitHub: ["github", "var(--ink)"],
  Postman: ["postman", "#ff6c37"],
  "OpenAI / ChatGPT": ["openai", "#10a37f"],
  "Google Gemini": ["googlegemini", "#4285f4"],
  "Claude AI": ["claude", "#d97757"],
  "Groq Whisper": ["groq", "#f55036"],
  "Edge Neural TTS": ["edgetts", "#2dd4bf"],
  "VS Code": ["vscode", "#007acc"],
};

export function technologyStyle(name: string) {
  const icon = icons[name];
  if (!icon) return;
  return {
    "--glyph": `url("/stack/${icon[0]}.svg")`,
    "--brand": icon[1],
  } as CSSProperties;
}

export function TechnologyIcon({ name, tile = false }: { name: string; tile?: boolean }) {
  const icon = icons[name];
  if (!icon) return null;
  const [slug] = icon;
  const glyph = <span className="glyph" aria-hidden="true" style={technologyStyle(name)} />;
  if (tile && (slug === "react" || slug === "javascript")) {
    return <span className="skill-mark">{glyph}</span>;
  }
  return glyph;
}
