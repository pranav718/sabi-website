import type { PageConfig } from "next";
import Checkout from "../checkout";
import { slowSample } from "../recording";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function SlowQuery() {
  return <Checkout sample={slowSample} />;
}
