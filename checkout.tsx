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
        <section className="pt-4 pb-[clamp(36px,4vw,64px)] text-center text-balance short:pb-5.5 max-md:pb-8 max-sm:pt-1.5">
          <nav className="cases mb-5 flex justify-center gap-7.5 short:mb-3 max-sm:gap-5" aria-label="Checkout examples">
            <a href="/" aria-current={single ? undefined : "page"}>Repeated queries</a>
            <a href="/slow-query/" aria-current={single ? "page" : undefined}>Slow query</a>
          </nav>
          <h1 className="text-[clamp(40px,4.9vw,64px)] max-md:mx-auto max-md:text-[clamp(35px,9.6vw,54px)]">
            Why did checkout take <em>{checkout.duration - reference.duration} ms</em> longer?
          </h1>
          <p className="mt-4 text-[clamp(18px,1.75vw,23px)] short:mt-2.5 max-md:mt-3">
            {single
              ? <>One query took {checkout.calls[0].duration} ms instead of {reference.calls[0].duration} ms.</>
              : <>The same {checkout.calls[0].duration} ms query ran {checkout.calls.length} times instead of once.</>}
          </p>
        </section>
        <Comparison sample={sample} />
        <p className="mx-auto max-w-[64ch] py-11 text-xl max-md:py-8 max-md:text-lg">Sabi compares OpenTelemetry traces and stores them alongside logs and metrics.
          The server, CLI and <a href="/storage/">storage engine</a> ship in one Go binary.{" "}
          <a href="/docs/">Connect your app</a>.</p>
        <Demo single={single} />
      </main>
      <Footer demoRevision={sample.revision} />
    </>
  );
}
