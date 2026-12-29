import type { AppProps } from "next/app";
import "@fontsource-variable/ibm-plex-sans/wght.css";
import "@fontsource/ibm-plex-serif/latin-500.css";
import "@fontsource/ibm-plex-serif/latin-500-italic.css";
import "../site.css";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
