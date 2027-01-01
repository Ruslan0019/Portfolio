import Link from "next/link";
import Image from "next/image";
import githubWhite from "../../../public/assets/svg/githubWhite.svg";
import telegramWhite from "../../../public/assets/svg/telegramWhite.svg";
import linkedinWhite from "../../../public/assets/svg/linkedinWhite.svg";

const FOOTER_LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#focus", label: "Focus" },
  { href: "/#stack", label: "Stack" },
  { href: "/wishes", label: "Wishes" },
  { href: "/chat", label: "AI Chat" },
  { href: "/ai-analytics", label: "AI Analytics" },
  { href: "/knowledge", label: "Knowledge Base" },
] as const;

const SOCIALS = [
  {
    href: "https://t.me/const_YourName",
    title: "Telegram",
    icon: telegramWhite,
    alt: "Telegram",
  },
  {
    href: "https://github.com/Ruslan0019",
    title: "GitHub",
    icon: githubWhite,
    alt: "GitHub",
  },
  {
    href: "https://www.linkedin.com/in/ruslan-afanasiev-6ab32a279/",
    title: "LinkedIn",
    icon: linkedinWhite,
    alt: "LinkedIn",
  },
] as const;

export default function Footer() {
  return (
    <footer className="border-t border-line/70 bg-ink py-10 md:py-12">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div>
            <p className="font-display text-2xl italic text-text">
              Ruslan Afanasiev
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              AI applications &amp; full-stack products, built end to end.
            </p>
            <ul className="mt-5 flex items-center gap-4">
              {SOCIALS.map((social) => (
                <li key={social.title}>
                  <a
                    href={social.href}
                    title={social.title}
                    target="_blank"
                    rel="noreferrer"
                    className="block opacity-80 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    <Image
                      src={social.icon}
                      title={social.alt}
                      alt={social.alt}
                      width={22}
                      height={22}
                      className="h-auto"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3 md:grid-cols-2">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted transition-colors hover:text-text"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-9 flex flex-col gap-2 border-t border-line/70 pt-5 text-xs text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Ruslan Afanasiev. All rights reserved.</p>
          <p>Next.js · NestJS · PostgreSQL · Gemini</p>
        </div>
      </div>
    </footer>
  );
}
