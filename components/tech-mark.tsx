export function TechMark({ name }: { name: string }) {
  if (name === "Express") return <span className="tech-mark express" aria-hidden="true">ex</span>;
  return <svg className="tech-mark" viewBox="0 0 32 32" aria-hidden="true" fill="none">
    {name === "React" && <g stroke="currentColor" strokeWidth="1.4">
      {[0, 60, 120].map(angle => <ellipse key={angle} cx="16" cy="16" rx="14" ry="5.3" transform={`rotate(${angle} 16 16)`}/>)}
      <circle cx="16" cy="16" r="2.5" fill="currentColor"/>
    </g>}
    {name === "MongoDB" && <><path fill="currentColor" d="M16 2C13 7 7 12 9 19c1 4 4 7 7 9 4-3 7-7 7-12 0-5-4-10-7-14Z"/><path d="M16 10v20" stroke="var(--surface)" strokeWidth="1.3"/></>}
    {name === "Node.js" && <><path d="m16 2 12 7v14l-12 7-12-7V9Z" stroke="currentColor" strokeWidth="2"/><path d="M11 22V11l10 11V11" stroke="currentColor" strokeWidth="2"/></>}
  </svg>;
}
