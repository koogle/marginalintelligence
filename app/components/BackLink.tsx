"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function BackLink() {
  const searchParams = useSearchParams();
  const fromArchive = searchParams.get("from") === "archive";

  return fromArchive ? (
    <Link
      href="/archive"
      className="font-ui text-sm font-medium text-neutral-600 hover:text-black transition-colors underline-offset-4 hover:underline"
    >
      &larr; Back to archive
    </Link>
  ) : (
    <Link
      href="/"
      className="font-ui text-sm font-medium text-neutral-600 hover:text-black transition-colors underline-offset-4 hover:underline"
    >
      &larr; Back to home
    </Link>
  );
}
