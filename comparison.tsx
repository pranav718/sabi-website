import sample from "./checkout.json";

const { checkout, reference } = sample;
const extra = checkout.calls.slice(reference.calls.length);
const last = extra[extra.length - 1];
const percent = (ms: number) => (100 * ms / checkout.duration) + "%";

export default function Comparison() {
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
        <div className="ticks" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(i => <span key={i}>{i * checkout.duration / 4} ms</span>)}
        </div>
        {[reference, checkout].map(trace => (
          <div className="request" key={trace.duration}>
            <div className="label">
              <strong>{trace === reference ? "Baseline" : "Regression"}</strong>
              <span>{trace.calls.length} {trace.calls.length === 1 ? "call" : "calls"}</span>
              <b>{trace.duration} ms</b>
            </div>
            <div className="plot" aria-hidden={trace === reference || undefined}>
              <div className="root" style={{ width: percent(trace.duration) }} />
              {trace.calls.map((call, index) => (
                <div key={call.id} className="call"
                  style={{ left: percent(call.start), width: percent(call.duration) }}>
                  <span aria-hidden="true">{index + 1}</span>
                  {trace === checkout && (
                    <input type="radio" name="query" hidden value={call.id}
                      aria-label={`Call ${index + 1}, SELECT order, ${call.start} to ${call.start + call.duration} ms`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="bracket" style={{
          marginLeft: percent(extra[0].start),
          width: percent(last.start + last.duration - extra[0].start),
        }}>
          {extra.length} extra calls · +{checkout.duration - reference.duration} ms
        </div>
      </div>
      <details>
        <summary>
          Inspect all {checkout.calls.length} calls
          <span role="status">SELECT order · {checkout.calls[0].duration} ms each</span>
        </summary>
        <p>Each span records one call to <code>SELECT order</code>. The calls ran one after another.</p>
        <table>
          <thead><tr><th>Call</th><th>Start</th><th>Duration</th><th>Span ID</th></tr></thead>
          <tbody>
            {checkout.calls.map((call, index) => (
              <tr key={call.id}>
                <th scope="row">
                  <button disabled data-span={call.id}>
                    {index + 1}. SELECT order
                  </button>
                </th>
                <td>{call.start} ms</td>
                <td>{call.duration} ms</td>
                <td><code>{call.id}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>In the demo, the app logged this warning on the checkout span <code>{sample.rootId}</code>.</p>
        <pre>WARN  {sample.warning}</pre>
      </details>
    </figure>
  );
}
