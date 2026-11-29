import Link from "next/link";
import { notFound } from "next/navigation";
import { getBaseUrl } from "../../lib/url";
import type { MarginNote } from "../../lib/posts";

interface PostData {
  id: string;
  title: string;
  content: string;
  date: string;
  readTime: string;
  marginNotes?: MarginNote[];
}

export default async function Post({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/posts/${resolvedParams.id}`);

  if (!response.ok) {
    if (response.status === 404) {
      notFound();
    }

    throw new Error(`Failed to fetch post ${resolvedParams.id}`);
  }

  const post: PostData = await response.json();
  const frontmatterNotes = post.marginNotes ?? [];

  return (
    <main className="min-h-screen">
      <article className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:w-[69%]">
          <header className="mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-[2.5rem] font-bold tracking-tight leading-[1.18] text-neutral-950 mb-4">
              {post.title}
            </h1>

            <div className="font-ui flex items-center text-sm text-neutral-500">
              <span>{post.date}</span>
              <span className="mx-2.5 text-neutral-300">/</span>
              <span>{post.readTime}</span>
            </div>
          </header>

          {frontmatterNotes.length > 0 && (
            <aside
              aria-label="Article margin notes"
              className="mb-8 space-y-4 lg:mb-0 lg:float-right lg:clear-right lg:w-[39%] lg:-mr-[44.5%]"
            >
              {frontmatterNotes.map((note) => (
                <div
                  key={note.id}
                  className="border-l border-black/[0.12] pl-4 text-sm leading-relaxed text-neutral-600"
                >
                  {note.label && (
                    <span className="font-ui block text-[0.7rem] uppercase tracking-[0.14em] text-neutral-400 mb-1">
                      {note.label}
                    </span>
                  )}
                  <span
                    className="margin-note-body"
                    dangerouslySetInnerHTML={{ __html: note.html }}
                  />
                </div>
              ))}
            </aside>
          )}

          <div
            className="prose prose-lg max-w-none reading-prose"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="clear-both mt-16 pt-8 border-t border-black/[0.08]">
            {resolvedSearchParams.from === "archive" ? (
              <Link
                href="/archive"
                className="font-ui text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors underline-offset-4 hover:underline"
              >
                &larr; Back to archive
              </Link>
            ) : (
              <Link
                href="/"
                className="font-ui text-sm font-medium text-neutral-600 hover:text-neutral-950 transition-colors underline-offset-4 hover:underline"
              >
                &larr; Back to home
              </Link>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}
