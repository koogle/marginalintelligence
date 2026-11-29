import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPosts, type Post } from "../lib/posts";

interface MonthData {
  name: string;
  posts: Post[];
}

interface YearData {
  year: number;
  months: MonthData[];
}

function groupPostsByYearAndMonth(posts: Post[]): YearData[] {
  const archiveData: Record<number, Record<string, Post[]>> = {};

  for (const post of posts) {
    const date = new Date(post.date);
    const year = date.getFullYear();
    const month = date.toLocaleString("en-US", { month: "long" });

    if (!archiveData[year]) archiveData[year] = {};
    if (!archiveData[year][month]) archiveData[year][month] = [];
    archiveData[year][month].push(post);
  }

  return Object.entries(archiveData)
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
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          ),
        })),
    }));
}

export default async function Archive() {
  const allPosts = await getAllPosts();
  const archive = groupPostsByYearAndMonth(allPosts);

  return (
    <main className="min-h-screen">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:w-[69%]">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 mb-10">
            Archive
          </h1>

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

                      <ul className="space-y-4">
                        {month.posts.map((post) => (
                          <li key={post.id}>
                            <Link
                              href={`/posts/${post.id}?from=archive`}
                              className="group soft-island flex items-center justify-between gap-4 px-5 py-4"
                            >
                              <div>
                                <span className="font-ui text-xs text-neutral-400 flex items-center gap-2 mb-0.5">
                                  <span>{post.date}</span>
                                  {post.draft && (
                                    <span className="border border-black/15 px-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                                      WIP
                                    </span>
                                  )}
                                </span>
                                <span className="text-lg font-medium text-neutral-900 group-hover:text-black transition-colors">
                                  {post.title}
                                </span>
                              </div>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-4 w-4 shrink-0 text-neutral-400 transition-all duration-300 group-hover:text-black group-hover:translate-x-1"
                              />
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
        </div>
      </div>
    </main>
  );
}
