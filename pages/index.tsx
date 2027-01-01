import type { PageConfig } from "next";
import Checkout from "../checkout";
import { repeatedSample } from "../recording";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function Home() {
  return <Checkout sample={repeatedSample} />;
}
