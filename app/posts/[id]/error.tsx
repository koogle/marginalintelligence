"use client";

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:w-[69%] soft-island p-8">
          <h2 className="text-2xl font-bold mb-3 text-neutral-950">
            Something went wrong
          </h2>
          <p className="text-red-700 mb-6">{error.message}</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              onClick={reset}
              className="font-ui border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-900 transition-colors hover:border-black hover:bg-black hover:text-white"
            >
              Try again
            </button>
            <Link
              href="/"
              className="font-ui text-sm font-medium text-neutral-600 hover:text-black transition-colors underline-offset-4 hover:underline"
            >
              &larr; Back to all posts
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
