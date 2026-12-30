import sample from "./checkout.json";

export default function StorageDiagram() {
  return (
    <figure className="storage">
      <figcaption>
        <code>POST /checkout</code>
        <span>{sample.checkout.calls.length + 1} spans · 1 warning · {sample.checkout.duration} ms</span>
      </figcaption>
      <ol className="write-path">
        <li>
          <svg viewBox="0 0 96 54" aria-hidden="true">
            <path d="M0 7h96v10H0zM8 23h6v12H8z" />
            <path d="M16 23h72v12H16z" fill="var(--rust)" />
            <path d="M22 23v12m7-12v12m6-12v12m7-12v12m6-12v12m7-12v12m6-12v12m7-12v12m6-12v12m7-12v12" stroke="var(--paper)" strokeWidth="2" />
          </svg>
          <strong>OTLP receiver</strong>
          The app sends the spans and log to Sabi.
        </li>
        <li>
          <svg viewBox="0 0 96 54" aria-hidden="true">
            <path d="M0 5h68v6H0zm0 11h81v6H0zm0 11h57v6H0z" fill="var(--rule)" />
            <path d="M0 38h74v6H0zm80-2h3v10h-3z" />
          </svg>
          <strong>Write-ahead log</strong>
          Sabi appends each batch to the log on disk.
        </li>
        <li>
          <svg viewBox="0 0 96 54" aria-hidden="true">
            <path d="M0 4h76v8H0zm0 12h76v8H0zm0 12h76v8H0zm0 12h76v8H0z" />
            <path d="M16 4v44M50 4v44" stroke="var(--paper)" strokeWidth="3" />
          </svg>
          <strong>Active memory</strong>
          You can now look up the trace by ID.
        </li>
        <li>
          <svg viewBox="0 0 96 54" aria-hidden="true">
            <path d="M0 4h12v44H0zm16 0h26v44H16zm30 0h15v44H46zm19 0h12v44H65z" />
            <path d="M0 14h12m-12 9h12m-12 9h12m-12 9h12M16 20h26m-26 15h26M46 31h15M65 12h12m-12 9h12m-12 9h12m-12 9h12" stroke="var(--paper)" strokeWidth="2" />
          </svg>
          <strong>Local segments</strong>
          Sabi flushes rows to disk in compressed columns.
        </li>
        <li>
          <svg viewBox="0 0 96 54" aria-hidden="true">
            <path d="M20 1h63v34H20zM11 9h63v34H11zM2 17h63v34H2z" stroke="var(--rust)" fill="var(--paper)" strokeWidth="2" />
            <path d="M23 26h21v4H23z" fill="var(--rust)" />
          </svg>
          <strong>Optional archive</strong>
          Older segments move to a directory or an S3 bucket.
        </li>
      </ol>
      <dl className="read-paths">
        <div>
          <dt>Through the server</dt>
          <dd>Memory, local segments and any configured archive</dd>
        </div>
        <div>
          <dt>With <code>--archive</code></dt>
          <dd>Archived segments only, even when the server is offline</dd>
        </div>
      </dl>
    </figure>
  );
}
