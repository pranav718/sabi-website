import { repeatedSample as sample } from "./recording";

const stages = [
  {
    title: "OTLP receiver",
    detail: `The app sends ${sample.checkout.calls.length + 1} spans and a warning to Sabi.`,
    drawing: (
      <>
        <rect x="8" y="26" width="144" height="18" />
        {sample.checkout.calls.map((call, i) => (
          <rect key={call.id} x={16 + i * 11} y="56" width="9" height="20" fill={i ? "var(--color-rust)" : undefined} />
        ))}
        <path d="M16 98h63v6H16zM16 112h104v6H16zM16 126h84v6H16z" />
      </>
    ),
  },
  {
    title: "Write-ahead log",
    detail: "Sabi appends each batch to the log on disk.",
    drawing: [100, 138, 76, 127, 114, 82, 136, 92].map((width, i) => (
      <rect key={i} x="10" y={10 + 18 * i} width={width} height="10" />
    )),
  },
  {
    title: "Active memory",
    detail: "You can now find the checkout by its trace ID.",
    drawing: Array.from({ length: 6 }, (_, i) => (
      <path key={i} transform={`translate(10 ${10 + i * 24})`} d="M0 0h29v19H0zM34 0h66v19H34zM105 0h35v19h-35z" />
    )),
  },
  {
    title: "Local segments",
    detail: "Sabi flushes rows to disk in compressed columns.",
    drawing: (
      <>
        <path d="M10 10h20v140H10zM36 10h40v140H36zM82 10h27v140H82zM115 10h35v140h-35z" />
        <path d="M10 35h20m-20 36h20m-20 46h20M36 73h40m-40 47h40M82 94h27M115 38h35m-35 64h35m-35 29h35"
          stroke="var(--color-paper)" strokeWidth="5" />
      </>
    ),
  },
  {
    title: "Optional archive",
    detail: "If configured, Sabi moves older segments to a directory or S3.",
    drawing: [0, 1, 2, 3].map(i => (
      <g key={i} transform={`translate(${10 + i % 2 * 74} ${10 + Math.floor(i / 2) * 74})`}>
        <path d="M0 0h66v66H0zM5 5v56h56V5z" fillRule="evenodd" />
        <path d="M14 17h38v6H14zM14 30h27v6H14z" />
      </g>
    )),
  },
];

function WriteLayers() {
  return (
    <svg className="layers m-auto w-full max-w-[425px] max-[741px]:mb-5 max-[741px]:max-w-[300px]" viewBox="0 0 460 512" aria-hidden="true">
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0" stroke="currentColor" strokeWidth="1.4" />
        </pattern>
      </defs>
      <path d="M24 52v300M62 52v400m320-400v400" stroke="var(--color-rule)" strokeDasharray="3 4" />
      <path d="M24 352v100" stroke="var(--color-rust)" strokeDasharray="3 5" />
      {stages.map(({ title, drawing }, i) => (
        <g key={title} className="layer font-mono text-base leading-[normal] text-teal last-of-type:text-rust" transform={`translate(0 ${52 + i * 100})`}>
          <rect x="12" y="-45" width="438" height="100" fill="transparent" />
          <path d="M24 0h38m320 0h36" stroke="currentColor" />
          <circle cx="24" r="4" fill="var(--color-paper)" stroke="currentColor" strokeWidth="2" />
          <text x="428" y="5" fill="currentColor">0{i + 1}</text>
          <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path fill="var(--color-paper)" d="M62 0 222-40 382 0v10L222 50 62 10Z" />
            <path fill="url(#hatch)" d="M62 0 222 40v10L62 10Z" />
            <path fill="currentColor" d="M222 40 382 0v10L222 50Z" />
          </g>
          <g className="records" transform="matrix(1 .25 -1 .25 222 -40)" fill="currentColor">
            {drawing}
          </g>
        </g>
      ))}
      <circle className="packet pointer-events-none fill-ink stroke-paper stroke-2 opacity-0" cx="24" r="7" />
    </svg>
  );
}

export default function StorageDiagram() {
  return (
    <figure className="storage border-ink border-b-0">
      <figcaption className="flex-row flex-wrap items-center max-lg:gap-2 max-[381px]:grid max-[381px]:gap-2.5">
        <div className="flex items-baseline gap-5 max-lg:grid max-lg:gap-0 max-[741px]:flex-1">
          <code>POST /checkout</code>
          <span role="status">{sample.checkout.calls.length + 1} spans · 1 warning · {sample.checkout.duration} ms</span>
        </div>
        <button className="follow w-[146px] px-3.5 max-lg:w-[130px] max-lg:px-2" hidden>Follow a write</button>
      </figcaption>
      <div className="write-path grid grid-cols-[43%_1fr] items-center gap-[8%] pt-1 pb-7.5 max-lg:gap-[4%] max-[741px]:block max-[741px]:pb-4">
        <WriteLayers />
        <ol>
          {stages.map(({ title, detail }) => (
            <li key={title} className="not-first:border-t not-first:border-rule">
              <button disabled
                className="grid min-h-[92px] w-full grid-cols-[44px_1fr] content-center py-3 text-left text-base text-muted disabled:cursor-text
                  max-[741px]:min-h-0 max-[741px]:grid-cols-[36px_1fr]">
                <strong className="font-serif text-[23px] leading-7.5 font-medium tracking-[-.035em] max-[741px]:text-xl/7.5">{title}</strong>
                {detail}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <dl className="read-paths border-t border-rule py-4 max-[741px]:text-base">
        <div>
          <dt className="font-semibold text-teal">Through the server</dt>
          <dd>Memory, local segments and any configured archive</dd>
        </div>
        <div>
          <dt className="font-semibold text-rust">With <code>--archive</code></dt>
          <dd>Archived segments only, even when the server is offline</dd>
        </div>
      </dl>
    </figure>
  );
}
