export const repo = "https://github.com/pranav718/sabi";
const benchmarks = repo + "/blob/main/docs/benchmarks.md";

export function Commands({ children }: { children: string }) {
  return (
    <div className="commands">
      <pre tabIndex={0}>{children}</pre>
      <button hidden>Copy</button>
      <span role="status" />
    </div>
  );
}

export function Header() {
  return (
    <header>
      <a className="brand" href="/">Sabi</a>
      <nav>
        <a href={repo + "#quickstart"}>Docs</a>
        <a className="benchmarks" href={benchmarks}>Benchmarks</a>
        <a href={repo}>GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  );
}

export function Footer({ demoRevision }: { demoRevision: string }) {
  return (
    <footer>
      <a href={repo + "/blob/" + demoRevision + "/examples/checkout-demo/main.go"}>Demo source</a>
      <a href={benchmarks}>Benchmarks</a>
      <a href={repo + "#limits"}>Limits</a>
    </footer>
  );
}
