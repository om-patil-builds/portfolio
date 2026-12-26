export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 69 40" aria-hidden="true" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M20 0a20 20 0 1 0 12 36v4h9V28h10a14 14 0 0 0 0-28H32v4A20 20 0 0 0 20 0Zm0 9a11 11 0 1 0 .01 0ZM41 9h10a5 5 0 0 1 0 10H41Z"
      />
      <path className="mark-pixel" fill="var(--accent)" d="M59 31h9v9h-9z" />
    </svg>
  );
}

const paths = {
  out: "M4 20 20 4M4 4h16v16",
  down: "M12 2v19M3 12l9 9 9-9",
  up: "M12 22V3m-9 9 9-9 9 9",
  download: "M12 1v15m-6-6 6 6 6-6M3 15v6h18v-6",
};

export function Arrow({ direction = "out" }: { direction?: keyof typeof paths }) {
  return (
    <svg className={`icon arrow arrow-${direction}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[direction]} />
    </svg>
  );
}
