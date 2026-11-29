export default function About() {
  return (
    <main className="min-h-screen">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="lg:grid lg:grid-cols-[minmax(0,69%)_1fr] lg:gap-10 items-start">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 mb-8">
              About
            </h1>

            <div className="space-y-6 text-[1.125rem] leading-[1.82] text-neutral-800">
              <p>
                This blog is written by Jakob Frick and is a work in progress.
                These are just ponderings and thoughts that I felt compelled to
                share.
              </p>
              <p>
                The name references two things: some of the best ideas I have
                read are scribbled in the margins, and my own view of my mental
                faculties.
              </p>
            </div>
          </div>

          <aside
            aria-label="Margin note"
            className="mt-10 lg:mt-16 pl-5 border-l border-black/[0.08]"
          >
            <p className="font-ui text-[0.7rem] uppercase tracking-[0.16em] text-neutral-400 mb-2">
              Margin Note
            </p>
            <p className="text-sm leading-relaxed text-neutral-500">
              writing in the margins, some finished, some work in progress
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
