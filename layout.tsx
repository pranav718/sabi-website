export const repo = "https://github.com/pranav718/sabi";
const benchmarks = "/benchmarks/";

export function Commands({ label, children }: { label: string; children: string }) {
  return (
    <div className="commands">
      <div>
        <span>{label}</span>
        <button hidden aria-label={`Copy commands for ${label}`}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
            <rect x="5" y="5" width="9" height="10" rx="1" />
            <path d="M10 3V1H1v10h2" />
          </svg>
          Copy
        </button>
        <span role="status" />
      </div>
      <pre tabIndex={0} aria-label={label}>{children}</pre>
    </div>
  );
}

export function Header({ current }: { current?: "storage" | "benchmarks" | "docs" }) {
  return (
    <header>
      <a className="skip" href="#content">Skip to content</a>
      <a className="brand" href="/">Sabi</a>
      <span className="descriptor">OpenTelemetry on one machine</span>
      <nav aria-label="Main">
        <a href="/docs/" aria-current={current === "docs" ? "page" : undefined}>Docs</a>
        <a href="/storage/" aria-current={current === "storage" ? "page" : undefined}>Storage</a>
        <a href={benchmarks} aria-current={current === "benchmarks" ? "page" : undefined}>Benchmarks</a>
        <a href={repo}>GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  );
}

export function Footer({ demoRevision }: { demoRevision?: string }) {
  return (
    <footer>
      {demoRevision
        ? <a href={repo + "/blob/" + demoRevision + "/examples/checkout-demo/main.go"}>Demo source</a>
        : <a href="/">Checkout demo</a>}
      <a href={benchmarks}>Benchmarks</a>
      <a href={repo + "#limits"}>Limits</a>
    </footer>
  );
}
