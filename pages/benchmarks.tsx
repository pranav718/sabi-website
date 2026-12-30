import type { PageConfig } from "next";
import Head from "next/head";
import { Header, Footer, repo } from "../layout";
import run1 from "../public/reports/run-1.json";
import run2 from "../public/reports/run-2.json";
import run3 from "../public/reports/run-3.json";
import run4 from "../public/reports/run-4.json";
import run5 from "../public/reports/run-5.json";

export const config: PageConfig = { unstable_runtimeJS: false };

const reports = [run1, run2, run3, run4, run5];
const runs = reports.map(report => report.runs[0]);
const rates = runs.map(run => run.spans_per_second).sort((a, b) => a - b);
const median = rates[Math.floor(rates.length / 2)];
const formatInt = (n: number) => Math.round(n).toLocaleString("en-US");
const formatMs = (ns: number) => (ns / 1e6).toFixed(2) + " ms";
const barPercent = (ns: number) => (100 * ns / 240e6) + "%";

export default function Benchmarks() {
  return (
    <>
      <Head>
        <title>OTLP replay benchmarks | Sabi</title>
        <meta name="description" content="Five local OTLP over HTTP runs with batched WAL sync. Compare ingestion and final flush times and download the raw reports." />
      </Head>
      <Header current="benchmarks" />
      <main>
        <section className="intro">
          <h1>Replaying <em>{formatInt(run1.workload.spans)}</em> spans over HTTP</h1>
          <div>
            <p>Across five runs on an {run1.cpu_model}, Sabi accepted {formatInt(rates[0])} to{" "}
              {formatInt(rates[rates.length - 1])} spans per second.
              The median was <strong>{formatInt(median)} spans/s</strong>.</p>
          </div>
        </section>
        <figure className="replay">
          <figcaption>
            <span>OTLP over HTTP · Batched WAL sync</span>
            <span className="legend"><b>Ingest</b><b>Final flush</b></span>
          </figcaption>
          <div className="bench-timeline">
            <div className="ticks" aria-hidden="true">
              {[0, 60, 120, 180, 240].map(ms => <span key={ms}>{ms} ms</span>)}
            </div>
            {runs.map((run, i) => (
              <div className="bench-run" key={i}>
                <a href={`/reports/run-${i + 1}.json`}>Run {i + 1} <span>JSON</span></a>
                <div className="bench-track" aria-hidden="true">
                  <span className="ingest" style={{ width: barPercent(run.ingest_ns) }} />
                  <span className="flush" style={{ width: barPercent(run.flush_ns) }} />
                </div>
                <span className="timings">
                  <span>{formatMs(run.ingest_ns)} ingest</span>
                  <span>{formatMs(run.flush_ns)} flush</span>
                </span>
                <strong>{formatInt(run.spans_per_second)} spans/s</strong>
              </div>
            ))}
          </div>
        </figure>
        <section className="guide">
          <h2>What the clock measures</h2>
          <div>
            <p>One client sent {formatInt(run1.batch_size)} spans per request over loopback.
              The client and server shared a Go process. Each synthetic checkout had a root span
              and three children.</p>
            <p>Ingest time starts when the client generates the first batch and ends when it
              receives the last acknowledgement. The rate uses only that interval. Sabi then
              flushes the remaining data to local segments.</p>
            <p>Each run finished ingesting before compaction started.
              These short runs don’t measure sustained capacity.
              The <a href="/storage/">storage guide</a> explains how the log and segments work.</p>
            <p>Recorded on {run1.started_utc.slice(0, 10)} with {run1.cpu_model}, {run1.logical_cpus} logical CPUs,
              8 GB of memory, macOS 26.6.2 and Go {run1.go.slice(2)}.
              See the <a href={repo + "/blob/" + run1.revision + "/internal/bench/REPLAY.md"}>replay method</a> at{" "}
              <code>{run1.revision.slice(0, 7)}</code>.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
