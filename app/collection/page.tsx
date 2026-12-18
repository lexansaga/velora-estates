import { Suspense } from "react";
import Portfolio from "./portfolio";
export const metadata = { title: "The collection" };
export default function Collection() {
  return (
    <Suspense>
      <Portfolio />
    </Suspense>
  );
}
