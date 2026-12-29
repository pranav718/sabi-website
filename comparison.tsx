import sample from "./checkout.json";

const { checkout, reference } = sample;
const extra = checkout.calls.slice(reference.calls.length);
const last = extra[extra.length - 1];
const percent = (ms: number) => (100 * ms / checkout.duration) + "%";

export default function Comparison() {
  return (
    <figure>
      <figcaption>
        <code>POST /checkout</code>
        <span>Demo · {sample.samples} healthy requests · {sample.windowMinutes} min baseline</span>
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
            <div className="plot" aria-hidden="true">
              <div className="root" style={{ width: percent(trace.duration) }}>
                <b>{trace.duration} ms</b>
              </div>
              {trace.calls.map(call => (
                <div key={call.id} className="call" data-span={call.id}
                  style={{ left: percent(call.start), width: percent(call.duration) }} />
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
    </figure>
  );
}
