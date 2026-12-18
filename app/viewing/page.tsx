import { Suspense } from "react";
import RequestForm from "./request-form";
export const metadata = { title: "Private viewing" };
export default function Viewing() {
  return (
    <Suspense fallback={<p className="wrap content">Loading viewing form…</p>}>
      <RequestForm />
    </Suspense>
  );
}
