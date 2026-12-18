"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
export default function Back() {
  const params = useSearchParams();
  return (
    <Link
      className="block mt-6 underline underline-offset-4"
      href={`/collection${params.size ? "?" + params : ""}`}
    >
      Back to collection
    </Link>
  );
}
