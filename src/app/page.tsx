import type { Metadata } from "next";
import Hero from "@/components/Home/Hero";
import Focus from "@/components/Home/Focus";
import SelectedWork from "@/components/Home/SelectedWork";
import Approach from "@/components/Home/Approach";
import Stack from "@/components/Home/Stack";
import Experience from "@/components/Home/Experience";
import Foundations from "@/components/Home/Foundations";
import ConnectCta from "@/components/Home/ConnectCta";

export const metadata: Metadata = {
  title: "AI Engineer & Full-Stack Developer",
  description:
    "Ruslan Afanasiev builds AI-assisted products end to end — LLM applications, agents, full-stack engineering, and delivery.",
};

export default function Home() {
  return (
    <>
      <Hero />
      <Focus />
      <SelectedWork />
      <Approach />
      <Stack />
      <Experience />
      <Foundations />
      <ConnectCta />
    </>
  );
}
