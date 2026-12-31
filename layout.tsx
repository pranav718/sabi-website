export const repo = "https://github.com/pranav718/sabi";
const benchmarks = "/benchmarks/";

export function Commands({ children }: { children: string }) {
  return (
    <div className="commands">
      <pre tabIndex={0}>{children}</pre>
      <button hidden>Copy</button>
      <span role="status" />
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
