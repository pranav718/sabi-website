import type { PageConfig } from "next";
import Head from "next/head";
import { Footer, Header } from "../layout";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found | Sabi</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Header />
      <main id="content">
        <section className="intro">
          <h1>Page not found</h1>
          <div>
            <p>Try the <a href="/">checkout demo</a> or follow the{" "}
              <a href="/docs/">setup guide</a> to send your first trace.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
