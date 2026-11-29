"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { getBaseUrl } from "../lib/url";

interface Post {
  id: string;
  title: string;
  date: string;
}

interface MonthData {
  name: string;
  posts: Post[];
}

interface YearData {
  year: number;
  months: MonthData[];
}

export default function Archive() {
  const [archive, setArchive] = useState<YearData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const baseUrl = await getBaseUrl();
        const response = await fetch(`${baseUrl}/api/posts`);
        if (!response.ok) {
          throw new Error("Failed to fetch posts");
        }
        const posts = await response.json();

        const archiveData: { [year: number]: { [month: string]: Post[] } } = {};

        posts.forEach((post: Post) => {
          const date = new Date(post.date);
          const year = date.getFullYear();
          const month = date.toLocaleString("default", { month: "long" });

          if (!archiveData[year]) {
            archiveData[year] = {};
          }
          if (!archiveData[year][month]) {
            archiveData[year][month] = [];
          }
          archiveData[year][month].push(post);
        });

        const formattedArchive = Object.entries(archiveData)
          .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
          .map(([year, months]) => ({
            year: Number(year),
            months: Object.entries(months)
              .sort(
                ([monthA], [monthB]) =>
                  new Date(`${monthB} 1, ${year}`).getTime() -
                  new Date(`${monthA} 1, ${year}`).getTime(),
              )
              .map(([name, monthPosts]) => ({
                name,
                posts: monthPosts.sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime(),
                ),
              })),
          }));

        setArchive(formattedArchive);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <main className="min-h-screen">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:w-[69%]">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 mb-10">
            Archive
          </h1>

          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-16 rounded-xl bg-white/80" />
              <div className="h-16 rounded-xl bg-white/80" />
              <div className="h-16 rounded-xl bg-white/80" />
            </div>
          ) : error ? (
            <p className="text-red-700">Error: {error}</p>
          ) : (
            <div className="space-y-12">
              {archive.map((yearData) => (
                <section key={yearData.year}>
                  <h2 className="font-ui text-2xl font-bold text-neutral-900 mb-6">
                    {yearData.year}
                  </h2>

                  <div className="space-y-8">
                    {yearData.months.map((month) => (
                      <div key={month.name}>
                        <h3 className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400 mb-4 pb-2 border-b border-black/[0.06]">
                          {month.name}
                        </h3>

                        <ul className="space-y-3">
                          {month.posts.map((post) => (
                            <li key={post.id}>
                              <Link
                                href={`/posts/${post.id}?from=archive`}
                                className="group soft-surface flex items-center justify-between gap-4 rounded-xl px-5 py-4"
                              >
                                <div>
                                  <span className="font-ui text-xs text-neutral-400 block mb-0.5">
                                    {post.date}
                                  </span>
                                  <span className="text-lg font-medium text-neutral-900 group-hover:text-black transition-colors">
                                    {post.title}
                                  </span>
                                </div>
                                <span
                                  aria-hidden="true"
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100/80 text-neutral-700 transition-all duration-300 group-hover:bg-neutral-900 group-hover:text-white"
                                >
                                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
