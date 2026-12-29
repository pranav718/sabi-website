import sample from "./checkout.json";

function Commands({ children }: { children: string }) {
  return (
    <div className="commands">
      <pre tabIndex={0}>{children}</pre>
      <button hidden>Copy</button>
      <span role="status" />
    </div>
  );
}

export default function Demo() {
  return (
    <>
      <section id="demo" className="guide">
        <h2>Run the checkout demo</h2>
        <div>
          <p>On macOS or Linux, open a terminal with Git and Go 1.27.4 or later.
            Build Sabi and the demo, then leave the server running.</p>
          <Commands>{`git clone \\
  https://github.com/pranav718/sabi
cd sabi
CGO_ENABLED=0 go build -o ./bin/ \\
  ./cmd/sabi \\
  ./examples/checkout-demo
./bin/sabi serve`}</Commands>
          <p>Open a second terminal in the same <code>sabi</code> directory.
            Send ten synthetic checkouts to the server. The demo runs without a database.</p>
          <Commands>{`export PATH="$PWD/bin:$PATH"
checkout-demo --otlp-http \\
  http://127.0.0.1:4318`}</Commands>
          <p>Run the first <code>sabi explain</code> command the demo prints.
            It contains a fresh trace ID. Look for the jump in the call count
            on the <code>db / SELECT order</code> row.</p>
        </div>
      </section>
      <section className="guide">
        <h2>Catch extra calls in CI</h2>
        <div>
          <p>In the second terminal, capture both versions of checkout.
            Each <code>sabi run</code> starts its own receiver, so you can stop the server.</p>
          <Commands>{`sabi run --out bin/before.json \\
  --workload checkout \\
  --protocol http/json -- \\
  checkout-demo --mode=baseline

sabi run --out bin/after.json \\
  --workload checkout \\
  --protocol http/json -- \\
  checkout-demo --mode=nplus1`}</Commands>
          <p>Expect the next command to fail with <strong>exit code 2</strong>.
            It checks whether the app made extra calls, regardless of how long they took.</p>
          <Commands>{`sabi check bin/before.json \\
  bin/after.json \\
  --fail-on extra-calls`}</Commands>
          <samp>{sample.check}</samp>
        </div>
      </section>
    </>
  );
}
