import recording from "./recording.json";
import { Guide, Step } from "./guide";
import { Commands } from "./layout";

export default function Demo({ single }: { single: boolean }) {
  return (
    <Guide>
      <Step id="demo" title="Run the checkout demo">
        <p>On macOS or Linux, open a terminal with Git and Go 1.27.4 or later.
          Build Sabi and the demo, then leave the server running.</p>
        <Commands label="Terminal 1 · Start Sabi">{`git clone \\
  https://github.com/pranav718/sabi
cd sabi
CGO_ENABLED=0 go build -o ./bin/ \\
  ./cmd/sabi \\
  ./examples/checkout-demo
./bin/sabi serve`}</Commands>
        <p>Open a second terminal in the same <code>sabi</code> directory.
          Send ten synthetic checkouts to the server. The demo runs without a database.</p>
        <Commands label="Terminal 2 · Send checkouts">{`export PATH="$PWD/bin:$PATH"
checkout-demo --otlp-http \\
  http://127.0.0.1:4318`}</Commands>
        {single ? (
          <p>Run the second <code>sabi explain</code> command. The call count stays at one.
            Run the <code>sabi trace</code> command for the same ID to find the retry.
            To check for extra calls in CI, switch to the <a href="/#ci">repeated queries example</a>.</p>
        ) : (
          <p>Run the first <code>sabi explain</code> command the demo prints.
            It contains a fresh trace ID. Look for the jump in the call count
            on the <code>db / SELECT order</code> row.</p>
        )}
      </Step>
      {!single && (
        <Step id="ci" title="Catch extra calls in CI">
          <p>In the second terminal, capture both versions of checkout.
            Each <code>sabi run</code> starts its own receiver, so you can stop the server.</p>
          <Commands label="Terminal 2 · Capture traces">{`sabi run --out bin/before.json \\
  --workload checkout \\
  --protocol http/json -- \\
  checkout-demo --mode=baseline

sabi run --out bin/after.json \\
  --workload checkout \\
  --protocol http/json -- \\
  checkout-demo --mode=nplus1`}</Commands>
          <p>Expect the next command to fail with <strong>exit code 2</strong>.
            It checks whether the app made extra calls, regardless of how long they took.</p>
          <Commands label="Terminal 2 · Compare calls">{`sabi check bin/before.json \\
  bin/after.json \\
  --fail-on extra-calls`}</Commands>
          <samp>{recording.check}</samp>
        </Step>
      )}
    </Guide>
  );
}
