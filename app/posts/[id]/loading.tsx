export default function Loading() {
  return (
    <main className="min-h-screen">
      <article className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:w-[69%] animate-pulse">
          <div className="h-10 bg-neutral-200/80 rounded-lg w-3/4 mb-4" />

          <div className="flex items-center mb-10">
            <div className="h-4 bg-neutral-200/70 rounded w-24" />
            <div className="mx-2.5 text-neutral-300">/</div>
            <div className="h-4 bg-neutral-200/70 rounded w-20" />
          </div>

          <div className="space-y-4">
            <div className="h-4 bg-neutral-200/70 rounded w-full" />
            <div className="h-4 bg-neutral-200/70 rounded w-11/12" />
            <div className="h-4 bg-neutral-200/70 rounded w-4/5" />
            <div className="h-4 bg-neutral-200/70 rounded w-full" />
            <div className="h-4 bg-neutral-200/70 rounded w-5/6" />
            <div className="h-4 bg-neutral-200/70 rounded w-2/3" />
          </div>
        </div>
      </article>
    </main>
  );
}
