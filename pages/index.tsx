import type { PageConfig } from "next";
import Head from "next/head";
import sample from "../checkout.json";
import Demo from "../demo";
import Comparison from "../comparison";
import { Footer, Header } from "../layout";

export const config: PageConfig = { unstable_runtimeJS: false };

const { checkout, reference } = sample;

export default function Home() {
  return (
    <>
      <Head>
        <title>Sabi | OpenTelemetry on a single machine</title>
        <meta name="description" content="Compare checkout traces, inspect database calls and catch the same regression in CI with Sabi." />
      </Head>
      <Header />
      <main id="content">
        <section className="lead">
          <h1>Why did checkout take <em>{checkout.duration - reference.duration} ms</em> longer?</h1>
          <p>The same {checkout.calls[0].duration} ms query ran {checkout.calls.length} times instead of once.</p>
        </section>
        <Comparison />
        <p className="product">Sabi compares OpenTelemetry traces and stores them alongside logs and metrics.
          The server, CLI and <a href="/storage/">storage engine</a> ship in one Go binary.{" "}
          <a href="/docs/">Connect your app</a>.</p>
        <Demo />
      </main>
      <Footer demoRevision={sample.revision} />
    </>
  );
}
