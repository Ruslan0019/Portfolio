"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WeatherWidget from "@/components/WeatherWidget/WeatherWidget";

const NAV_ITEMS = [
  { href: "/#work", label: "Work" },
  { href: "/#focus", label: "Focus" },
  { href: "/#stack", label: "Stack" },
  { href: "/wishes", label: "Wishes" },
  { href: "/chat", label: "AI Chat" },
  { href: "/ai-analytics", label: "Analytics" },
  { href: "/knowledge", label: "Knowledge Base" },
] as const;

// Longer nav items are only shown on wide screens so the header stays compact.
const isLongNavItem = (href: string) =>
  href === "/ai-analytics" || href === "/knowledge";

function BurgerIcon({ open }: { open: boolean }) {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 500px)");
    const onChange = () => {
      if (media.matches) setIsMenuOpen(false);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/90 backdrop-blur-xl">
      <div className="mx-auto max-w-[1200px] px-4 py-3 md:px-8 md:py-4">
        <nav className="flex items-center justify-between gap-x-2 min-[600px]:gap-x-4">
          <Link
            href="/"
            title="Home"
            className="shrink-0 font-display text-xl italic text-text transition-opacity hover:opacity-80 md:text-2xl"
          >
            Ruslan Afanasiev
          </Link>

          <div className="flex min-w-0 flex-1 justify-center px-0.5">
            <WeatherWidget />
          </div>

          <div className="hidden shrink-0 flex-nowrap items-center justify-end gap-x-5 text-sm min-[500px]:flex lg:gap-x-7">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`${
                  isLongNavItem(item.href) ? "hidden lg:inline " : ""
                }whitespace-nowrap text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-text transition-colors hover:bg-white/5 min-[500px]:hidden"
          >
            <BurgerIcon open={isMenuOpen} />
          </button>
        </nav>

        {isMenuOpen && (
          <div id="mobile-nav" className="min-[500px]:hidden">
            <ul className="mt-3 flex flex-col gap-1 border-t border-line pt-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={item.label}
                    onClick={() => setIsMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-text transition-colors hover:bg-white/5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
