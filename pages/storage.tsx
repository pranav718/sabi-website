import type { PageConfig } from "next";
import Head from "next/head";
import { Guide, Step } from "../guide";
import { BrowserScript, Commands, Footer, Header, repo } from "../layout";
import StorageDiagram from "../storage-diagram";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function Storage() {
  return (
    <>
      <Head>
        <title>Find a checkout with the server off | Sabi</title>
        <meta name="description" content="Find a recorded checkout in memory, on disk and in a local archive. See how to read the same trace after stopping Sabi." />
      </Head>
      <Header current="storage" />
      <main id="content">
        <section className="intro py-[clamp(30px,4vw,54px)]">
          <h1 className="text-[clamp(38px,4.5vw,60px)] text-balance">Find the same checkout with the <em>server off</em></h1>
          <div>
            <p>We recorded ten checkouts and looked up each one before and after stopping Sabi.
              The <a href="#archive">local archive</a> returned the same spans and logs.</p>
          </div>
        </section>
        <StorageDiagram />
        <BrowserScript src="/storage.js" />
        <Guide>
          <Step id="recovery" title="What survives a restart?">
            <p>The checkout demo sends spans to <code>/v1/traces</code> and the warning
              to <code>/v1/logs</code> over HTTP. Sabi writes each batch to the write-ahead log
              before adding it to memory. After a successful write, live tail subscribers receive the new spans.</p>
            <p>On restart, Sabi reads the list of saved segments in <code>MANIFEST</code> and
              replays newer records from the log.</p>
            <details>
              <summary>When does Sabi sync the log to disk?</summary>
              <p>By default, <code>--wal-sync batch</code> targets a sync every 10 ms.
                A slow disk can stretch that interval. A crash can lose acknowledged writes
                since the last completed sync.</p>
              <p>Use <code>--wal-sync always</code> to wait for the sync before Sabi acknowledges
                a batch. With <code>--wal-sync off</code>, Sabi syncs only when it rotates the log or shuts down cleanly.</p>
            </details>
          </Step>
          <Step id="segments" title="How segments change">
            <p>By default, Sabi flushes the in-memory table at 16 MiB or every 30 seconds.
              It groups up to 4,096 rows at a time and compresses each column with Zstandard.
              A query for checkout durations can skip the span attributes.</p>
            <p>In the background, compaction merges small segments into larger ones.
              With archiving enabled, Sabi moves a whole segment only after its newest record
              passes the age you set with <code>--cold-tier-after</code>.</p>
            <p>By default, Sabi keeps data locally without an age or size limit.
              See <a href={repo + "/blob/main/docs/operations.md"}>retention and recovery</a> before
              setting a limit.</p>
          </Step>
          <Step id="archive" title="Read the trace with the server stopped">
            <p>Build both binaries in the <a href="/#demo">checkout demo</a>, then stop the server
              with Ctrl+C. Open two terminals in the same <code>sabi</code> directory.
              Use fresh directories for the live data and archive so earlier runs don’t affect the count.</p>
            <p>In the first terminal, start Sabi with a local archive. These short intervals
              let you watch a segment move during the demo.</p>
            <Commands label="Terminal 1 · Start the archive">{`./bin/sabi serve \\
  --data-dir ./data/live \\
  --cold-store-dir ./data/archive \\
  --cold-tier-after 5s \\
  --flush-interval 1s \\
  --maintenance-interval 1s`}</Commands>
            <p>In the second terminal, send ten checkouts. Each has one root span from
              the <code>web</code> service. Count those spans through the running server.</p>
            <Commands label="Terminal 2 · Count live spans">{`./bin/checkout-demo --otlp-http \\
  http://127.0.0.1:4318
./bin/sabi query 'service=web | count()'`}</Commands>
            <p>Run <code>./bin/sabi status</code> until <code>cold</code> is at least 1
              and <code>local</code> is 0. The demo uses timestamps in the past, so the segment
              can move on the first maintenance pass.</p>
            <p>Stop the server in the first terminal with Ctrl+C.
              Repeat the count against the archive in the second terminal.</p>
            <Commands label="Terminal 2 · Read the archive">{`./bin/sabi query 'service=web | count()' \\
  --archive ./data/archive`}</Commands>
            <p>Both queries should report <samp>matched=10</samp>. To inspect the slow checkout,
              add <code>--archive ./data/archive</code> to the <code>sabi trace</code> command
              with <code>--logs</code> from your demo output. Use <code>./bin/sabi</code> if
              the binary isn’t on your path.</p>
          </Step>
        </Guide>
      </main>
      <Footer />
    </>
  );
}
