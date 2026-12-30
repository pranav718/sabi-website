import type { PageConfig } from "next";
import Head from "next/head";
import { Footer, Header, repo } from "../layout";
import StorageDiagram from "../storage-diagram";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function Storage() {
  return (
    <>
      <Head>
        <title>How Sabi stores a trace</title>
        <meta name="description" content="Follow a checkout trace through Sabi’s write-ahead log, memory and local segments. Learn when you can query it and how to read an archive." />
      </Head>
      <Header current="storage" />
      <main>
        <section className="intro">
          <h1>How Sabi stores a <em>trace</em></h1>
          <div>
            <p>You can find the <a href="/">slow checkout</a> before Sabi writes its first segment.
              The server searches memory alongside the files on disk.</p>
          </div>
        </section>
        <StorageDiagram />
        <section className="guide">
          <h2>What survives a restart?</h2>
          <div>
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
          </div>
        </section>
        <section className="guide">
          <h2>How segments change</h2>
          <div>
            <p>By default, Sabi flushes the in-memory table at 16 MiB or every 30 seconds.
              It groups up to 4,096 rows at a time and compresses each column with Zstandard.
              A query for checkout durations can skip the span attributes.</p>
            <p>In the background, compaction merges small segments into larger ones.
              With archiving enabled, Sabi moves a whole segment only after its newest record
              passes the age you set with <code>--cold-tier-after</code>.</p>
            <p>By default, Sabi keeps data locally without an age or size limit.
              See <a href={repo + "/blob/main/docs/operations.md"}>retention and recovery</a> before
              setting a limit.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
