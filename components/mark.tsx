export function Mark() {
  return <svg className="mark" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">
    {Array.from({ length: 12 }, (_, i) =>
      <path key={i} d="M21 1h6l-1 23h-4z" transform={`rotate(${i * 30} 24 24)`} />
    )}
  </svg>;
}
