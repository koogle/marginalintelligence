"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface PostSummary {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
}

interface RisingPostCardProps {
  post: PostSummary;
  index: number;
}

export function RisingPostCard({ post, index }: RisingPostCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [hasRisen, setHasRisen] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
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

    let timer: ReturnType<typeof setTimeout> | undefined;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const reveal = () => {
      setHasRisen(true);
      settleTimer = setTimeout(() => setSettled(true), 860);
    };

    const rect = el.getBoundingClientRect();
    const initiallyVisible = rect.top < window.innerHeight * 0.96;

    if (initiallyVisible) {
      const stagger = Math.min(index, 3) * 85;
      const raf = requestAnimationFrame(() => {
        if (stagger === 0) {
          reveal();
        } else {
          timer = setTimeout(reveal, stagger);
        }
      });
      return () => {
        cancelAnimationFrame(raf);
        if (timer) clearTimeout(timer);
        if (settleTimer) clearTimeout(settleTimer);
      };
    }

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
        threshold: 0.08,
        rootMargin: "0px 0px -24px 0px",
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [index]);

  return (
    <article
      ref={cardRef}
      className={`group feather-island relative bg-white px-7 py-8 sm:px-9 sm:py-9 ${
        hasRisen ? "feather-island--risen" : "feather-island--flat"
      } ${settled ? "feather-island--settled" : ""}`}
    >
      <div className="mb-3">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950">
          <Link
            href={`/posts/${post.id}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </h3>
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
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
