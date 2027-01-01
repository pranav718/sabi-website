import { requests } from "./recording";
import recording from "./recording.json";

const initial = requests.indexOf(recording.repeated);
const total = requests.reduce((sum, trace) => sum + trace.calls.length + 1, 0);
const scale = Math.max(...requests.map(trace => trace.duration));
const ticks = Array.from({ length: 6 }, (_, i) => scale * i / 5);
const x = (ms: number) => ms * 1000 / scale;
type Request = typeof requests[number];

const weights = requests.map(trace => Math.ceil((trace.calls.length + 1) / 5));
const unit = 1000 / weights.reduce((sum, weight) => sum + weight);
const marks = requests.map((trace, i) => {
  const left = weights.slice(0, i).reduce((sum, weight) => sum + weight, 0) * unit;
  const center = left + weights[i] * unit / 2;
  return Array.from({ length: trace.calls.length + 1 }, (_, j) => center + (j - trace.calls.length / 2) * 13);
});

function Connections({ trace, index }: { trace: Request; index: number }) {
  function wire(i: number, end: number, bottom: number) {
    const from = marks[index][i];
    return (
      <path d={`M${from} 22 C${from} 92 ${end} 80 ${end} ${bottom}`} pathLength="1"
        className={i ? "stroke-rust" : "stroke-teal"} style={{ animationDelay: i * 13 + "ms" }} />
    );
  }

  return (
    <g data-trace={trace.id} className={index === initial ? "" : "hidden"}>
      <g className="threads" fill="none">
        {wire(0, 1, 195)}
        {trace.calls.map((call, i) => (
          <g key={call.id}>{wire(i + 1, x(call.start + call.duration / 2), 150)}</g>
        ))}
      </g>
      {trace.calls.map(call => (
        <rect key={call.id} x={x(call.start)} width={x(call.duration)} y="150" height="26"
          className="fill-rust stroke-paper" />
      ))}
      <path d={`M1 187 V199 H${x(trace.duration) - 1} V187`} className="fill-none stroke-teal stroke-2" />
      {trace === recording.repeated && (
        <g transform={`translate(${x(recording.repeated.warningTime)} 199)`} className="fill-ink stroke-ink">
          <path d="M0 0v-20" />
          <circle cy="-20" r="4" />
        </g>
      )}
      {trace === recording.slow && (
        <g transform={`translate(${x(recording.slow.retry.time)} 150)`} className="fill-ink stroke-ink">
          <path d="M0 -8v40" className="stroke-2" />
          <path d="M0 -16l7 7-7 7-7-7Z" />
        </g>
      )}
    </g>
  );
}

function Result({ trace, index }: { trace: Request; index: number }) {
  return (
    <div data-result={trace.id} hidden={index !== initial}>
      <div className="flex items-baseline justify-between gap-2">
        <code className="font-semibold">POST /checkout</code>
        <strong className="font-serif text-[28px] font-medium tracking-[-.045em] text-teal">{trace.duration} ms</strong>
      </div>
      <p className="mt-1 text-base">
        {trace === recording.repeated
          ? <>Twelve 9 ms queries ran in sequence. The app logged a possible N+1 on the root span at {recording.repeated.warningTime} ms.</>
          : trace === recording.slow
            ? <>One {trace.calls[0].duration} ms query. The retry at {recording.slow.retry.time} ms records a connection pool wait. Its duration is unknown.</>
            : <>One {trace.calls[0].duration} ms query, with 10 ms of work on either side.
                {trace === recording.reference && " Sabi chose this checkout as the reference."}</>}
      </p>
    </div>
  );
}

export default function StorageDiagram() {
  return (
    <figure id="lookup" className="storage border-ink border-b-0 pb-8">
      <figcaption className="flex-row items-center justify-between gap-1 py-3">
        <span>{requests.length} checkouts · {total} spans</span>
        <span data-controls hidden>Pick a request ↓</span>
      </figcaption>
      <div className="relative">
        <svg viewBox="0 0 1000 212" preserveAspectRatio="none" aria-hidden="true"
          className="h-[clamp(190px,22vw,240px)] w-full overflow-visible">
          {ticks.map(t => <path key={t} d={`M${x(t)} 138v74`} className="stroke-rule" strokeDasharray="2 3" />)}
          {marks.map((positions, i) => (
            <g key={requests[i].id} data-marks="" className={i === initial ? "lit" : ""}>
              {positions.map((position, j) => (
                <rect key={position} x={position - 4.5} y={j ? 11 : 6} width="9" height={j ? 22 : 32} />
              ))}
            </g>
          ))}
          {requests.map((trace, i) => <Connections key={trace.id} trace={trace} index={i} />)}
        </svg>
        <div className="requests absolute inset-x-0 top-0 flex" role="group" aria-label="Recorded checkouts" data-controls hidden>
          {requests.map((trace, i) => (
            <button key={trace.id} className="h-11" style={{ flex: weights[i] }} aria-pressed={i === initial}
              aria-label={`Checkout ${i + 1}, ${trace.duration} ms, ${trace.calls.length + 1} spans`} />
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-sm text-muted max-xs:text-xs" aria-hidden="true">
        {ticks.map(t => <span key={t} className="flex w-0 justify-center whitespace-nowrap first:justify-start last:justify-end">
          {t}{t === scale && " ms"}
        </span>)}
      </div>
      <div className="mt-3 mb-2 flex flex-wrap items-center justify-between gap-x-4 border-b border-rule py-1 text-caption">
        <div className="flex gap-5 font-medium">
          <span className="flex items-center gap-2 text-teal"><span className="h-2 w-5 border-2 border-t-0" />Checkout</span>
          <span className="flex items-center gap-2 text-rust"><span className="h-3 w-5 bg-current" />SELECT order</span>
        </div>
        <div className="ml-auto flex items-center gap-1" data-controls hidden>
          <button className="size-11 text-2xl" data-step="-1" aria-label="Previous checkout">←</button>
          <span>Request <b data-number="">{initial + 1}</b> of {requests.length}</span>
          <button className="size-11 text-2xl" data-step="1" aria-label="Next checkout">→</button>
        </div>
      </div>
      <div role="status" aria-atomic="true">
        {requests.map((trace, i) => <Result key={trace.id} trace={trace} index={i} />)}
      </div>
    </figure>
  );
}
