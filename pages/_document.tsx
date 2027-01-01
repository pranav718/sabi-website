import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/icon.svg" />
      </Head>
      <body className="mx-auto w-[min(89%,1120px)] text-lg max-md:w-[calc(100%-40px)] max-xs:w-[calc(100%-32px)]">
        <Main />
        <NextScript />
        <script defer src="/demo.js" />
      </body>
    </Html>
  );
}
