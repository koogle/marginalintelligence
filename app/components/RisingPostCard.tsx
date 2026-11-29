"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface PostSummary {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  draft?: boolean;
}

interface RisingPostCardProps {
  post: PostSummary;
  index: number;
}

export function RisingPostCard({ post, index }: RisingPostCardProps) {
  const isAboveFold = index < 3;
  const cardRef = useRef<HTMLElement | null>(null);
  const [hasRisen, setHasRisen] = useState(isAboveFold);
  const [settled, setSettled] = useState(isAboveFold);

  useEffect(() => {
    if (isAboveFold) return;

    const el = cardRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setHasRisen(true);
      setSettled(true);
      return;
    }

    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const reveal = () => {
      setHasRisen(true);
      settleTimer = setTimeout(() => setSettled(true), 720);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -20px 0px",
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [isAboveFold]);

  const cardClass = isAboveFold
    ? "group feather-island--immediate relative bg-white px-7 py-8 sm:px-9 sm:py-9"
    : `group feather-island relative bg-white px-7 py-8 sm:px-9 sm:py-9 ${
        hasRisen ? "feather-island--risen" : "feather-island--flat"
      } ${settled ? "feather-island--settled" : ""}`;

  return (
    <article
      ref={cardRef}
      className={cardClass}
      style={
        isAboveFold ? { animationDelay: `${index * 65}ms` } : undefined
      }
    >
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
          <Link
            href={`/posts/${post.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </h3>
        {post.draft && (
          <span className="font-ui shrink-0 border border-black/15 px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-neutral-500">
            WIP
          </span>
        )}
      </div>

      <p className="text-[1.0625rem] leading-[1.8] text-neutral-700 mb-6">
        {post.excerpt}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="font-ui text-sm text-neutral-500 flex items-center">
          <span>{post.date}</span>
          <span className="mx-2.5 text-neutral-300">/</span>
          <span>{post.readTime}</span>
        </div>

        <span
          aria-hidden="true"
          className="font-ui inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition-colors duration-300 group-hover:text-black"
        >
          Read
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
            />
          </svg>
        </span>
      </div>
    </article>
  );
}
