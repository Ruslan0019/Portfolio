"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WeatherWidget from "@/components/WeatherWidget/WeatherWidget";

const NAV_ITEMS = [
  { href: "/contact", label: "Contact" },
  { href: "/comments", label: "comments" },
  { href: "/wishes", label: "Wishes" },
  { href: "/chat", label: "AI Chat" },
] as const;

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
    <header className="sticky top-0 z-50 bg-darkGray shadow-2xl pt-2 pb-3 border-b-2 border-border md:pt-3 md:pb-6">
      <div className="px-2 min-[360px]:px-3 lg:px-8 xl:px-165">
        <nav className="flex items-center justify-between gap-x-1 min-[360px]:gap-x-1.5 min-[600px]:gap-x-2 lg:gap-x-4">
          <Link
            href="/"
            title="Home"
            className="shrink-0 text-[#F5F5F0] text-3xl md:text-45px font-bold font-MAZIUS-Italic italic transform transition-transform duration-300 hover:scale-105 will-change-transform antialiased"
          >
            Afanasiev Ruslan
          </Link>
          <div className="flex min-w-0 flex-1 justify-center px-0.5">
            <WeatherWidget />
          </div>
          <div className="hidden shrink-0 flex-nowrap items-center justify-end gap-x-1 text-xs min-[500px]:flex min-[600px]:gap-x-2 min-[600px]:text-sm lg:gap-x-4 lg:text-base">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className="whitespace-nowrap text-[#F5F5F0] hover:opacity-80 transition-opacity"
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-text transition-colors hover:bg-white/5 min-[360px]:h-9 min-[360px]:w-9 min-[500px]:hidden"
          >
            <BurgerIcon open={isMenuOpen} />
          </button>
        </nav>

        {isMenuOpen && (
          <div id="mobile-nav" className="min-[500px]:hidden">
            <ul className="mt-3 flex flex-col gap-1 border-t border-border pt-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={item.label}
                    onClick={() => setIsMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-[#F5F5F0] transition-colors hover:bg-white/5"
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
