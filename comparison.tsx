import type { Sample } from "./recording";

export default function Comparison({ sample }: { sample: Sample }) {
  const { checkout, reference } = sample;
  const retry = "retry" in checkout ? checkout.retry : null;
  const baselineCall = reference.calls[0];
  const sharedEnd = baselineCall.start + baselineCall.duration;
  const difference = checkout.duration - reference.duration;
  const percent = (ms: number) => (100 * ms / checkout.duration) + "%";

  return (
    <figure id="comparison" className="comparison scroll-mt-4 border-ink">
      <figcaption className="flex-row items-center gap-3 py-3.5 short:py-2.5 max-sm:text-sm">
        <div className="flex items-baseline gap-5 max-md:grid max-md:gap-0.5">
          <code className="max-md:text-base">POST /checkout</code>
          <span className="max-sm:text-balance">{sample.samples} requests · {sample.windowMinutes} min baseline</span>
        </div>
        <a className="action shrink-0 gap-3.5 max-md:gap-2 max-md:px-3 max-md:text-caption max-sm:px-2.5" href="#demo">Run the demo <span aria-hidden="true">↓</span></a>
      </figcaption>
      <div className="timeline grid grid-cols-[var(--labels)_1fr_var(--end)] pt-1.5 pb-6.5 short:pt-0 short:pb-4.5 max-md:pt-0 max-sm:pb-5">
        <div className="playback col-span-full grid min-h-11 grid-cols-subgrid items-center
          max-md:grid-cols-[90px_1fr_70px] max-md:has-[button[hidden]]:grid-cols-[0_1fr_70px]" hidden>
          <button type="button" className="w-fit min-h-11 pr-2 text-base font-book">Replay</button>
          <input className="col-start-2 -mx-2 h-11 w-[calc(100%+16px)] min-w-0 cursor-pointer appearance-none accent-teal forced-colors:appearance-auto"
            type="range" min="0" max={checkout.duration} defaultValue={checkout.duration}
            aria-label="Elapsed checkout time" />
          <span className="text-right text-base font-medium text-teal" aria-hidden="true">{checkout.duration} ms</span>
        </div>
        <div className="ticks pb-3.5 max-md:hidden" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(i => <span key={i}>{i * checkout.duration / 4} ms</span>)}
        </div>
        {[reference, checkout].map(trace => (
          <div className="request relative col-span-full grid grid-cols-subgrid items-center py-4.5 short:py-4
            max-md:grid-cols-1 max-md:gap-[9px] max-md:py-[13px]" key={trace.duration} data-duration={trace.duration}>
            <div className="label max-md:flex max-md:items-baseline max-md:gap-2.5 max-md:text-base">
              <strong>{trace === reference ? "Baseline" : "Regression"}</strong>
              <span className="block text-base text-muted">{trace.calls.length} {trace.calls.length === 1 ? "call" : "calls"}</span>
              <b className="absolute top-1/2 right-0 -translate-y-1/2 text-[22px] max-md:static max-md:ml-auto max-md:translate-y-0 max-md:text-lg">
                {trace.duration} ms
              </b>
            </div>
            <div className="plot relative h-13 max-md:h-[41px]" aria-hidden={trace === reference || undefined}>
              <div className="root h-[15px] bg-track max-md:h-2.5" style={{ width: percent(trace.duration) }} />
              {trace.calls.map((call, index) => (
                <div key={call.id} data-start={call.start} data-end={call.start + call.duration}
                  className={trace === checkout && retry ? "call slow" : "call"}
                  style={{ left: percent(call.start), width: percent(call.duration) }}>
                  {!retry && <span aria-hidden="true">{index + 1}</span>}
                  {trace === checkout && !retry && (
                    <input className="absolute inset-0 size-full cursor-pointer opacity-0" type="radio" name="query" hidden value={call.id}
                      aria-label={`Call ${index + 1}, SELECT order, ${call.start} to ${call.start + call.duration} ms`} />
                  )}
                </div>
              ))}
              {trace === checkout && (
                <span className="overlap" aria-hidden="true" hidden
                  style={{ left: percent(baselineCall.start), width: percent(baselineCall.duration) }} />
              )}
              {retry && trace === checkout && (
                <span className="retry absolute bottom-0 h-full w-0.5 -translate-x-1/2 bg-ink ring-1 ring-paper" aria-hidden="true" style={{ left: percent(retry.time) }} />
              )}
            </div>
          </div>
        ))}
        <div className="bracket col-start-2 -mt-[11px] text-center leading-[1.4] font-book text-rust
          before:mb-2 before:block before:h-2.5 before:border before:border-t-0 max-md:mt-0 max-md:text-[16px]" style={{
          marginLeft: percent(sharedEnd),
          width: percent(difference),
        }}>
          <span>{retry ? "Longer query" : `${checkout.calls.length - reference.calls.length} extra calls`} · +{difference} ms</span>
          <span hidden>{retry
            ? `${checkout.calls[0].duration} ms − ${baselineCall.duration} ms`
            : `${checkout.calls.length - reference.calls.length} × ${baselineCall.duration} ms`} = {difference} ms</span>
        </div>
      </div>
      <div hidden className="comparison-tools flex flex-wrap items-center justify-between gap-x-2 border-t border-rule text-base font-medium max-sm:text-sm">
        <button type="button" className="flex min-h-11 items-center gap-2 aria-pressed:text-teal focus-visible:-outline-offset-2" aria-pressed="false">
          <svg width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1 2h8v4H1zM1 10h18v4H1z" />
          </svg>
          Show difference
        </button>
        <a data-lookup="" className="inline-flex min-h-11 items-center gap-1"
          href={`/storage/?trace=${checkout.id}#lookup`}>Find in storage <span aria-hidden="true">→</span></a>
        <span role="status" hidden className="basis-full pb-3 font-normal text-muted">
          The stripes show the {baselineCall.duration} ms baseline.
          {retry ? " The rest of the bar shows how much longer the query took." : " The next eleven calls ran one after another."}
        </span>
      </div>
      <details>
        <summary className="flex items-center short:py-3 max-sm:grid max-sm:grid-cols-[auto_1fr] max-sm:py-3">
          {retry ? "Inspect the retry" : `Inspect all ${checkout.calls.length} calls`}
          <span className="ml-auto text-base font-normal text-muted max-sm:col-start-2 max-sm:ml-0 max-sm:text-caption" role="status">{retry
            ? `Retry at ${retry.time} ms`
            : `SELECT order · ${checkout.calls[0].duration} ms each`}</span>
        </summary>
        {retry
          ? <p>The CLI shows a retry {retry.time - checkout.calls[0].start} ms into the database call.
              The call began {checkout.calls[0].start} ms after checkout started, so the event falls at {retry.time} ms.
              The event gives the reason, but it doesn’t say how long the app waited.</p>
          : <p>Each span records one call to <code>SELECT order</code>. The calls ran one after another.</p>}
        <table className="mb-6 w-full text-left max-md:text-base max-sm:block">
          <thead className="max-sm:absolute max-sm:[clip-path:inset(50%)]"><tr><th>Call</th><th>Start</th><th>Duration</th><th>Span ID</th></tr></thead>
          <tbody className="max-sm:block">
            {checkout.calls.map((call, index) => (
              <tr key={call.id}>
                <th scope="row">
                  {retry ? "SELECT order" : (
                    <button disabled data-span={call.id}
                      className="min-h-[46px] w-full text-left enabled:text-teal enabled:aria-pressed:no-underline enabled:underline enabled:underline-offset-4 disabled:cursor-text">
                      {index + 1}. SELECT order
                    </button>
                  )}
                </th>
                <td>{call.start} ms</td>
                <td>{call.duration} ms</td>
                <td><code>{call.id}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        {"retry" in checkout ? (
          <pre>{`retry.attempt = ${checkout.retry.attempt}\nretry.reason = ${checkout.retry.reason}`}</pre>
        ) : (
          <>
            <p>In the demo, the app logged this warning on the checkout span <code>{checkout.rootId}</code>.</p>
            <pre>WARN  {checkout.warning}</pre>
          </>
        )}
      </details>
    </figure>
  );
}
