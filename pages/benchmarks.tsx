import type { PageConfig } from "next";
import Head from "next/head";
import { Guide, Step } from "../guide";
import { Header, Footer, Commands, repo } from "../layout";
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
      <main id="content">
        <section className="intro">
          <h1>Replaying <em>{formatInt(run1.workload.spans)}</em> spans over HTTP</h1>
          <div>
            <p>Across five runs on an {run1.cpu_model}, Sabi accepted {formatInt(rates[0])} to{" "}
              {formatInt(rates[rates.length - 1])} spans per second.
              The median was <strong>{formatInt(median)} spans/s</strong>.</p>
            <a className="action mt-6 gap-5.5 max-md:mt-4.5" href="#reproduce">Run the benchmark <span aria-hidden="true">↓</span></a>
          </div>
        </section>
        <figure className="replay border-b-0 pb-6.5">
          <figcaption>
            <span>OTLP over HTTP · Batched WAL sync</span>
            <span className="legend flex items-center gap-6"><b>Ingest</b><b>Final flush</b></span>
          </figcaption>
          <div className="bench-timeline grid grid-cols-[120px_1fr_168px_160px] items-center max-lg:block">
            <div className="ticks my-2.5 max-lg:hidden" aria-hidden="true">
              {[0, 60, 120, 180, 240].map(ms => <span key={ms}>{ms} ms</span>)}
            </div>
            {runs.map((run, i) => (
              <div className="bench-run col-span-full grid min-h-[66px] grid-cols-subgrid items-center max-lg:grid-cols-[auto_1fr] max-lg:pb-3" key={i}>
                <a className="w-fit py-2.5" href={`/reports/run-${i + 1}.json`}>Run {i + 1} <span className="text-sm text-muted">JSON</span></a>
                <div className="bench-track flex h-full border-r border-rule py-[21px] max-lg:col-span-full max-lg:h-4.5 max-lg:py-0" aria-hidden="true">
                  <span className="ingest bg-teal" style={{ width: barPercent(run.ingest_ns) }} />
                  <span className="flush border-l-2 border-paper" style={{ width: barPercent(run.flush_ns) }} />
                </div>
                <span className="timings grid text-right text-base text-muted
                  max-lg:col-span-full max-lg:mt-1.5 max-lg:flex max-lg:justify-between max-lg:text-caption">
                  <span>{formatMs(run.ingest_ns)} ingest</span>
                  <span>{formatMs(run.flush_ns)} flush</span>
                </span>
                <strong className="text-right text-[17px] max-lg:col-start-2 max-lg:row-start-1 max-lg:text-base">{formatInt(run.spans_per_second)} spans/s</strong>
              </div>
            ))}
          </div>
        </figure>
        <Guide>
          <Step id="method" title="What the clock measures">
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
          </Step>
          <Step id="reproduce" title="Repeat the five runs">
            <p>Use Git and Go {run1.go.slice(2)} on macOS or Linux. Run this in a new directory.
              The benchmark starts its own receiver and creates a fresh store for each run.</p>
            <Commands label="Shell · Replay five runs">{`(
  set -e
  git clone ${repo}
  cd sabi
  git checkout --detach \\
    ${run1.revision}
  CGO_ENABLED=0 go build -buildvcs=true \\
    -o ../bench-replay ./cmd/bench-replay
  cd ..
  for i in 1 2 3 4 5; do
    ./bench-replay -profile small \\
      -protocol http -sync batch \\
      > "run-$i.json"
  done
)`}</Commands>
            <p>Open <code>run-1.json</code> through <code>run-5.json</code>. Check that{" "}
              <code>failures</code> is empty and <code>valid</code> is true. Each run should
              report {formatInt(run1.workload.spans)} accepted spans, zero rejections and
              the same number of verified spans after the store reopens.</p>
            <p>To check the rate, divide <code>accepted</code> by <code>ingest_ns</code> and
              multiply by one billion. Sort the five rates and take the middle value.</p>
          </Step>
        </Guide>
      </main>
      <Footer />
    </>
  );
}
