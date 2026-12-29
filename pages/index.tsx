import type { PageConfig } from "next";
import Head from "next/head";
import sample from "../checkout.json";
import Demo from "../demo";
import Comparison from "../comparison";

export const config: PageConfig = { unstable_runtimeJS: false };

const repo = "https://github.com/pranav718/sabi";
const benchmarks = repo + "/blob/main/docs/benchmarks.md";
const { checkout, reference } = sample;

export default function Home() {
  return (
    <>
      <Head>
        <title>Sabi | OpenTelemetry on a single machine</title>
        <meta name="description" content="Compare checkout traces, inspect database calls and catch the same regression in CI with Sabi." />
      </Head>
      <header>
        <a className="brand" href="/">Sabi</a>
        <nav>
          <a href={repo + "#quickstart"}>Docs</a>
          <a className="benchmarks" href={benchmarks}>Benchmarks</a>
          <a href={repo}>GitHub <span aria-hidden="true">↗</span></a>
        </nav>
      </header>
      <main>
        <section className="intro">
          <h1>Why did checkout take <em>{checkout.duration - reference.duration} ms</em> longer?</h1>
          <div>
            <p>The same {checkout.calls[0].duration} ms query ran {checkout.calls.length} times instead of once.
              Sabi compares OpenTelemetry traces and shows you each call.</p>
            <a className="action" href="#demo">Run the checkout demo <span aria-hidden="true">↓</span></a>
          </div>
        </section>
        <Comparison />
        <p className="product">Sabi stores traces, logs and metrics on your laptop or a single server.
          The CLI, server and storage engine ship in one Go binary.</p>
        <Demo />
      </main>
      <footer>
        <a href={repo + "/blob/" + sample.revision + "/examples/checkout-demo/main.go"}>Demo source</a>
        <a href={benchmarks}>Benchmarks</a>
        <a href={repo + "#limits"}>Limits</a>
      </footer>
    </>
  );
}
