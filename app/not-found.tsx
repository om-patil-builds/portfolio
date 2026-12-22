import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="shell section">
      <div className="glass" style={{ padding: "32px", maxWidth: "40rem" }}>
        <p className="label">404 // Route not found</p>
        <h1 style={{ fontSize: "36px", lineHeight: "42px", marginTop: "8px" }}>Page not found</h1>
        <p className="lead" style={{ marginTop: "12px" }}>
          The requested page or case study could not be found.
        </p>
        <div className="actions" style={{ marginTop: "24px" }}>
          <Link href="/" className="button primary" data-magnetic>
            <span className="magnetic-inner">Back to portfolio ↗</span>
          </Link>
          <Link href="/#work" className="text-link">
            View featured work ↓
          </Link>
        </div>
      </div>
    </main>
  );
}
