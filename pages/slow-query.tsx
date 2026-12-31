import type { PageConfig } from "next";
import Checkout from "../checkout";
import sample from "../slow-query.json";

export const config: PageConfig = { unstable_runtimeJS: false };

export default function SlowQuery() {
  return <Checkout sample={sample} />;
}
