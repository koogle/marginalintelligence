import { getBaseUrl } from "./lib/url";
import { RisingPostCard, type PostSummary } from "./components/RisingPostCard";

export default async function Home() {
  let posts: PostSummary[] = [];
  let error: string | null = null;

  const baseUrl = await getBaseUrl();

  try {
    const response = await fetch(`${baseUrl}/api/posts`);
    if (!response.ok) {
      throw new Error("Failed to fetch posts");
    }
    posts = await response.json();
  } catch (err) {
    error = err instanceof Error ? err.message : "An error occurred";
  }

  return (
    <main className="min-h-screen">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8 py-8 sm:py-12">
        <div className="lg:grid lg:grid-cols-[minmax(0,69%)_1fr] lg:gap-10 items-start">
          <section aria-labelledby="latest-posts-heading">
            <div className="flex items-baseline justify-between mb-8">
              <h1
                id="latest-posts-heading"
                className="font-ui text-sm font-semibold uppercase tracking-[0.16em] text-neutral-500"
              >
                Latest Posts
              </h1>
              {posts.length > 0 && (
                <span className="font-ui text-xs text-neutral-400">
                  {posts.length} {posts.length === 1 ? "essay" : "essays"}
                </span>
              )}
            </div>

            {error ? (
              <div className="rounded-2xl bg-white p-6 text-red-700 shadow-sm">
                Error: {error}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-neutral-500">No posts available.</div>
            ) : (
              <div className="space-y-8">
                {posts.map((post, index) => (
                  <RisingPostCard key={post.id} post={post} index={index} />
                ))}
              </div>
            )}
          </section>

          <aside
            aria-label="Marginalia"
            className="hidden lg:block sticky top-12 pt-11 pl-6 border-l border-black/[0.06]"
          >
            <p className="font-ui text-[0.7rem] uppercase tracking-[0.16em] text-neutral-400 mb-3">
              Marginalia
            </p>
            <p className="text-sm leading-relaxed text-neutral-500 mb-4">
              Sketches, essays, and notes scribbled in the margins — published
              as works in progress and revised over time.
            </p>
            <p className="text-xs italic leading-relaxed text-neutral-400">
              Open any essay to read side-by-side with its margin notes.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
