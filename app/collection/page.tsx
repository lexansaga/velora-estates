import { Suspense } from "react";
import Portfolio from "./portfolio";
import { Invitation } from "../chapters";
export const metadata = { title: "The collection" };
export default function Collection() {
  return (
    <>
      <Suspense>
        <Portfolio />
      </Suspense>
      <Invitation />
    </>
  );
}
