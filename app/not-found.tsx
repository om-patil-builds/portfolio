import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="shell not-found">
      <title>Page not found — Om Patil</title>
      <em>404</em>
      <h1>Page not found.</h1>
      <div className="actions">
        <Link href="/" className="button primary">Return home ↗</Link>
        <Link href="/#work" className="text-link">Featured projects →</Link>
      </div>
    </main>
  );
}
