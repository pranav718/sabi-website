import Head from "next/head";
import type repeated from "./checkout.json";
import type slow from "./slow-query.json";
import Demo from "./demo";
import Comparison from "./comparison";
import { Footer, Header } from "./layout";

export type Sample = typeof repeated | typeof slow;

export default function Checkout({ sample }: { sample: Sample }) {
  const { checkout, reference } = sample;
  const single = "retry" in sample;
  return (
    <>
      <Head>
        <title>{single ? "A slow database query | Sabi" : "Sabi | OpenTelemetry on one machine"}</title>
        <meta name="description" content={single
          ? "Compare a slow SELECT order span with its baseline and inspect the retry event in Sabi."
          : "Compare checkout traces, inspect database calls and catch the same regression in CI with Sabi."} />
      </Head>
      <Header />
      <main id="content">
        <section className="lead">
          <nav className="cases" aria-label="Checkout examples">
            <a href="/" aria-current={single ? undefined : "page"}>Repeated queries</a>
            <a href="/slow-query/" aria-current={single ? "page" : undefined}>Slow query</a>
          </nav>
          <h1>Why did checkout take <em>{checkout.duration - reference.duration} ms</em> longer?</h1>
          {single
            ? <p>One query took {checkout.calls[0].duration} ms instead of {reference.calls[0].duration} ms.</p>
            : <p>The same {checkout.calls[0].duration} ms query ran {checkout.calls.length} times instead of once.</p>}
        </section>
        <Comparison sample={sample} />
        <p className="product">Sabi compares OpenTelemetry traces and stores them alongside logs and metrics.
          The server, CLI and <a href="/storage/">storage engine</a> ship in one Go binary.{" "}
          <a href="/docs/">Connect your app</a>.</p>
        <Demo single={single} />
      </main>
      <Footer demoRevision={sample.revision} />
    </>
  );
}
