import Script from "next/script";

export const repo = "https://github.com/pranav718/sabi";
const benchmarks = "/benchmarks/";

export function BrowserScript({ src }: { src: string }) {
  // Only next dev hydrates these pages. The static export has no Next.js runtime.
  return process.env.NODE_ENV === "development"
    ? <Script src={src} type="module" strategy="afterInteractive" />
    : <script src={src} type="module" />;
}

export function Commands({ label, children }: { label: string; children: string }) {
  return (
    <div className="commands mt-5 mb-7 rounded-sm bg-terminal text-[#f8f6ef]">
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-[#ffffff30] px-4 text-caption text-[#d5d6ce] max-xs:px-3 max-xs:text-sm">
        <span>{label}</span>
        <button className="inline-flex min-h-11 items-center gap-2 text-white hover:text-[#98ddcb] focus-visible:outline-white focus-visible:-outline-offset-1" hidden aria-label={`Copy commands for ${label}`}>
          <svg className="max-xs:hidden" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
            <rect x="5" y="5" width="9" height="10" rx="1" />
            <path d="M10 3V1H1v10h2" />
          </svg>
          Copy
        </button>
        <span className="order-first text-[#98ddcb] empty:hidden" role="status" />
      </div>
      <pre className="m-0 bg-transparent p-4 text-caption leading-[1.65] whitespace-pre max-xs:p-3 max-xs:text-sm" tabIndex={0} aria-label={label}>{children}</pre>
    </div>
  );
}

export function Header({ current }: { current?: "storage" | "benchmarks" | "docs" }) {
  return (
    <header className="flex items-center gap-5 border-b-4 border-double py-[19px] text-base font-medium short:py-2.5 max-md:gap-4.5 max-md:py-[9px] max-sm:flex-wrap max-sm:gap-3 max-sm:text-caption max-xs:gap-0 max-xs:pt-1.5 max-xs:pb-0">
      <a className="absolute top-2 -translate-y-[150%] focus:z-10 focus:translate-y-0 focus:bg-paper focus:px-3" href="#content">Skip to content</a>
      <a className="brand gap-2.5 font-serif text-[40px] leading-none tracking-[-.06em] max-md:text-[28px]" href="/">Sabi</a>
      <span className="border-l border-rule pl-5 font-serif text-base leading-[1.4] text-muted italic xs:max-xl:hidden max-xs:ml-auto max-xs:border-0 max-xs:pl-0 max-xs:text-[13px]">OpenTelemetry on one machine</span>
      <nav className="ml-auto flex items-center gap-9 max-md:gap-4.5 max-sm:gap-3.5 max-xs:w-full max-xs:justify-between max-xs:gap-1.5" aria-label="Main">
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
    <footer className="flex flex-wrap items-center gap-9 border-t-4 border-double border-ink py-[19px] text-base font-medium text-muted max-md:gap-4.5 max-sm:text-caption max-xs:justify-between max-xs:gap-2 max-xs:text-sm">
      {demoRevision
        ? <a href={repo + "/blob/" + demoRevision + "/examples/checkout-demo/main.go"}>Demo source</a>
        : <a href="/">Checkout demo</a>}
      <a href={benchmarks}>Benchmarks</a>
      <a href={repo + "#limits"}>Limits</a>
    </footer>
  );
}
