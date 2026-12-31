import type { PageConfig } from "next";
import Checkout from "../checkout";
import sample from "../checkout.json";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function Home() {
  return <Checkout sample={sample} />;
}
