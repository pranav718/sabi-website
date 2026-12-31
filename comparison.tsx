import type { Sample } from "./checkout";

export default function Comparison({ sample }: { sample: Sample }) {
  const { checkout, reference } = sample;
  const retry = "retry" in sample ? sample.retry : null;
  const baselineCall = reference.calls[0];
  const sharedEnd = baselineCall.start + baselineCall.duration;
  const difference = checkout.duration - reference.duration;
  const percent = (ms: number) => (100 * ms / checkout.duration) + "%";

  return (
    <figure className="comparison">
      <figcaption>
        <div>
          <code>POST /checkout</code>
          <span>{sample.samples} requests · {sample.windowMinutes} min baseline</span>
        </div>
        <a className="action" href="#demo">Run the demo <span aria-hidden="true">↓</span></a>
      </figcaption>
      <div className="timeline">
        <div className="playback" hidden>
          <button type="button">Replay</button>
          <input type="range" min="0" max={checkout.duration} defaultValue={checkout.duration}
            aria-label="Elapsed checkout time" />
          <span aria-hidden="true">{checkout.duration} ms</span>
        </div>
        <div className="ticks" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(i => <span key={i}>{i * checkout.duration / 4} ms</span>)}
        </div>
        {[reference, checkout].map(trace => (
          <div className="request" key={trace.duration} data-duration={trace.duration}>
            <div className="label">
              <strong>{trace === reference ? "Baseline" : "Regression"}</strong>
              <span>{trace.calls.length} {trace.calls.length === 1 ? "call" : "calls"}</span>
              <b>{trace.duration} ms</b>
            </div>
            <div className="plot" aria-hidden={trace === reference || undefined}>
              <div className="root" style={{ width: percent(trace.duration) }} />
              {trace.calls.map((call, index) => (
                <div key={call.id} data-start={call.start} data-end={call.start + call.duration}
                  className={trace === checkout && retry ? "call slow" : "call"}
                  style={{ left: percent(call.start), width: percent(call.duration) }}>
                  {!retry && <span aria-hidden="true">{index + 1}</span>}
                  {trace === checkout && !retry && (
                    <input type="radio" name="query" hidden value={call.id}
                      aria-label={`Call ${index + 1}, SELECT order, ${call.start} to ${call.start + call.duration} ms`} />
                  )}
                </div>
              ))}
              {retry && trace === checkout && (
                <span className="retry" aria-hidden="true" style={{ left: percent(retry.time) }} />
              )}
            </div>
          </div>
        ))}
        <div className="bracket" style={{
          marginLeft: percent(sharedEnd),
          width: percent(difference),
        }}>
          {retry ? "Longer query" : `${checkout.calls.length - reference.calls.length} extra calls`} · +{difference} ms
        </div>
      </div>
      <details>
        <summary>
          {retry ? "Inspect the retry" : `Inspect all ${checkout.calls.length} calls`}
          <span role="status">{retry
            ? `Retry at ${retry.time} ms`
            : `SELECT order · ${checkout.calls[0].duration} ms each`}</span>
        </summary>
        {retry
          ? <p>The CLI shows a retry {retry.time - checkout.calls[0].start} ms into the database call.
              The call began {checkout.calls[0].start} ms after checkout started, so the event falls at {retry.time} ms.
              The event gives the reason, but it doesn’t say how long the app waited.</p>
          : <p>Each span records one call to <code>SELECT order</code>. The calls ran one after another.</p>}
        <table>
          <thead><tr><th>Call</th><th>Start</th><th>Duration</th><th>Span ID</th></tr></thead>
          <tbody>
            {checkout.calls.map((call, index) => (
              <tr key={call.id}>
                <th scope="row">
                  {retry ? "SELECT order" : (
                    <button disabled data-span={call.id}>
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
        {"retry" in sample ? (
          <pre>{`retry.attempt = ${sample.retry.attempt}\nretry.reason = ${sample.retry.reason}`}</pre>
        ) : (
          <>
            <p>In the demo, the app logged this warning on the checkout span <code>{sample.rootId}</code>.</p>
            <pre>WARN  {sample.warning}</pre>
          </>
        )}
      </details>
    </figure>
  );
}
