import "@/styles/globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import { ChatSessionProvider } from "@/components/Chat/model/ChatSessionProvider";
import ChatWidgetMount from "@/components/Chat/ChatWidgetMount";

export const metadata: Metadata = {
  title: {
    default: "Ruslan Afanasiev — AI Engineer & Full-Stack Developer",
    template: "%s | Ruslan Afanasiev",
  },
  description:
    "AI engineer and full-stack developer building LLM-powered products end to end — from interface and API to agents, evaluation, and deployment.",
  keywords: [
    "portfolio",
    "AI engineer",
    "full-stack developer",
    "LLM applications",
    "AI agents",
    "Next.js",
    "NestJS",
  ],
  metadataBase: new URL("https://ruslan-afanasiev.vercel.app"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Ruslan Afanasiev — AI Engineer & Full-Stack Developer",
    description:
      "I build web products with LLM features and agents end to end — from interface and API to context, tools, evaluation, and deployment.",
    url: "https://ruslan-afanasiev.vercel.app/",
    siteName: "Ruslan Afanasiev",
    locale: "en",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Ruslan Afanasiev — AI Engineer & Full-Stack Developer",
      },
    ],
  },
  icons: {
    icon: [
      { url: "/favicon16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink font-sans text-text antialiased">
        <ChatSessionProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <ChatWidgetMount />
        </ChatSessionProvider>
      </body>
    </html>
  );
}
