import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, posts } from "../../lib/posts";
import { BackLink } from "../../components/BackLink";

export function generateStaticParams() {
  return Object.keys(posts).map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = posts[id];
  if (!post) return {};

  return {
    title: `${post.title} — Marginal Intelligence`,
    ...(post.draft ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function Post({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) {
    notFound();
  }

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
              {post.draft && (
                <>
                  <span className="mx-2.5 text-neutral-300">/</span>
                  <span className="border border-black/15 px-1.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                    WIP
                  </span>
                </>
              )}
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
            <Suspense
              fallback={
                <Link
                  href="/"
                  className="font-ui text-sm font-medium text-neutral-600 hover:text-black transition-colors underline-offset-4 hover:underline"
                >
                  &larr; Back to home
                </Link>
              }
            >
              <BackLink />
            </Suspense>
          </div>
        </div>
      </article>
    </main>
  );
}
