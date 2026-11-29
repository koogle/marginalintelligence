import type React from "react";
import "./globals.css";
import type { Metadata } from "next";
import { Inconsolata } from "next/font/google";
import Link from "next/link";

const inconsolata = Inconsolata({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-inconsolata",
});

export const metadata: Metadata = {
  title: "Marginal Intelligence",
  description: "A blog by Jakob Frick",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inconsolata.variable}>
      <body className="min-h-screen antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="pt-8 pb-4 sm:pt-12 sm:pb-6">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,69%)_1fr] lg:gap-10 items-baseline">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <Link
              href="/"
              className="group inline-flex items-baseline gap-2.5 text-neutral-900"
            >
              <span
                aria-hidden="true"
                className="font-ui text-base text-neutral-400 transition-colors duration-300 group-hover:text-neutral-900"
              >
                &#167;
              </span>
              <span className="font-ui font-bold text-lg sm:text-xl tracking-[0.08em] uppercase">
                Marginal Intelligence
              </span>
            </Link>

            <nav aria-label="Primary">
              <ul className="font-ui flex items-center space-x-6 text-[0.95rem] text-neutral-600">
                <li>
                  <Link
                    href="/"
                    className="transition-colors duration-200 hover:text-neutral-950 underline-offset-4 hover:underline"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="transition-colors duration-200 hover:text-neutral-950 underline-offset-4 hover:underline"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="/archive"
                    className="transition-colors duration-200 hover:text-neutral-950 underline-offset-4 hover:underline"
                  >
                    Archive
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="hidden lg:block pl-5 border-l border-black/[0.06]">
            <p className="text-xs italic text-neutral-400 leading-relaxed">
              notes &amp; essays from the margins
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 pb-12">
      <div className="max-w-[68rem] mx-auto px-6 sm:px-8">
        <div className="pt-8 border-t border-black/[0.07] flex flex-wrap justify-between items-center gap-4 font-ui text-sm text-neutral-500">
          <p>&copy; {new Date().getFullYear()} Jakob Frick</p>
          <ul className="flex space-x-5">
            <li>
              <a
                href="https://x.com/frick_jakob"
                className="transition-colors duration-200 hover:text-neutral-950 underline-offset-4 hover:underline"
              >
                X
              </a>
            </li>
            <li>
              <a
                href="https://github.com/koogle"
                className="transition-colors duration-200 hover:text-neutral-950 underline-offset-4 hover:underline"
              >
                GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
