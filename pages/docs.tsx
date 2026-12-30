import type { PageConfig } from "next";
import Head from "next/head";
import { Commands, Footer, Header, repo } from "../layout";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function Docs() {
  return (
    <>
      <Head>
        <title>Send your first trace | Sabi docs</title>
        <meta name="description" content="Build Sabi from source, send OpenTelemetry traces, logs and metrics over OTLP, verify the server and query with the CLI, JSON API or live tail." />
      </Head>
      <Header current="docs" />
      <main id="content">
        <section className="intro">
          <h1>Send your first <em>trace</em></h1>
          <div>
            <p>Run Sabi on the same machine as your app. You’ll need an OpenTelemetry SDK
              with an OTLP exporter. To try Sabi without your own app, use the <a href="/#demo">checkout demo</a>.</p>
          </div>
        </section>
        <section className="guide" id="install">
          <h2>Start Sabi</h2>
          <div>
            <p>On macOS or Linux, open a terminal with Git and Go 1.27.4 or later.
              Build the CLI and server as one binary.</p>
            <Commands>{`git clone \\
  https://github.com/pranav718/sabi
cd sabi
CGO_ENABLED=0 go build -o ./bin/ \\
  ./cmd/sabi`}</Commands>
            <p>Start the server in the same terminal and leave it running.</p>
            <Commands>{`./bin/sabi serve`}</Commands>
            <p>Sabi stores data in <code>.sabi</code> in the current directory.
              By default, it listens on localhost. Port 4318 accepts OTLP over HTTP,
              4317 accepts OTLP over gRPC and 8080 serves the query API.</p>
          </div>
        </section>
        <section className="guide" id="connect">
          <h2>Connect your app</h2>
          <div>
            <p>Open a second terminal in your app directory. If your SDK reads
              OTLP environment variables, set these before starting the app.</p>
            <Commands>{`export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`}</Commands>
            <p>Start your app in that terminal and send a request to an instrumented route.</p>
            <details>
              <summary>Other exporter settings</summary>
              <p>For gRPC, set <code>OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4317</code> and{" "}
                <code>OTEL_EXPORTER_OTLP_PROTOCOL=grpc</code>. For JSON over HTTP, use
                port 4318 and <code>http/json</code>.</p>
              <p>If your exporter needs a separate HTTP URL for each signal,
                append <code>/v1/traces</code>, <code>/v1/logs</code> or <code>/v1/metrics</code> to{" "}
                <code>http://127.0.0.1:4318</code>.</p>
            </details>
          </div>
        </section>
        <section className="guide" id="verify">
          <h2>Find your service</h2>
          <div>
            <p>In a third terminal, open the <code>sabi</code> directory. Look for{" "}
              <samp>health=ok</samp> and your service name.</p>
            <Commands>{`./bin/sabi status
./bin/sabi services --since 15m`}</Commands>
            <p>If your service is missing, check that the SDK exports traces and that
              its protocol matches the port. A signal-specific endpoint can override the base URL.</p>
            <p>See <a href={repo + "/blob/main/docs/operations.md"}>the operations guide</a> for
              authentication, TLS and deployment options.</p>
          </div>
        </section>
        <section className="guide" id="query">
          <h2>Count spans by service</h2>
          <div>
            <p>In the third terminal, run this SabiQL query. A single request can produce
              several spans, so the count can exceed the number of requests.</p>
            <Commands>{`./bin/sabi query \\
  '| count() by service' --since 15m`}</Commands>
            <p>For a JSON response, send the query to the HTTP API with curl.
              This example omits the 15-minute filter.</p>
            <Commands>{`curl -fsSG http://127.0.0.1:8080/api/search \\
  --data-urlencode 'q=| count() by service'`}</Commands>
            <p>The response lists each service under <code>groups</code>.
              The <code>matched</code> field counts spans across all groups.
              See the <a href={repo + "#queries"}>query examples</a> to filter by duration or join logs.</p>
          </div>
        </section>
        <section className="guide" id="tail">
          <h2>Watch the next span</h2>
          <div>
            <p>Start a live tail in the third terminal, then send another request to your app.
              This command prints the next span as JSON and exits. Press Ctrl+C to stop waiting.</p>
            <Commands>{`./bin/sabi tail --json -n 1`}</Commands>
            <p>For an interactive view, run <code>./bin/sabi tail -i</code>. Press{" "}
              <kbd>/</kbd> to filter, <kbd>Enter</kbd> to open a trace and <kbd>q</kbd> to quit.</p>
            <p>To give a coding agent read-only access, connect the{" "}
              <a href={repo + "#mcp"}>Sabi MCP server</a>. It can search spans and explain
              a trace using the data in your running server.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
