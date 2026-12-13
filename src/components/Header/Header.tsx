import Link from "next/link";

const NAV_ITEMS = [
  { href: "/contact", label: "Contact" },
  { href: "/comments", label: "comments" },
  { href: "/wishes", label: "Wishes" },
  { href: "/chat", label: "AI Chat" },
] as const;

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-darkGray shadow-2xl pt-2 pb-3 border-b-2 border-border md:pt-3 md:pb-6">
      <div className="px-6 lg:px-8 xl:px-165">
        <nav className="flex justify-between items-center">
          <Link
            href="/"
            title="Home"
            className="text-[#F5F5F0] text-3xl md:text-45px font-bold font-MAZIUS-Italic italic transform transition-transform duration-300 hover:scale-105 will-change-transform antialiased"
          >
            Afanasiev Ruslan
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-3 text-sm md:gap-4 md:text-base">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className="text-[#F5F5F0] hover:opacity-80 transition-opacity"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
