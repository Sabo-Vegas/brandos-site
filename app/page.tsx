import type { Metadata } from "next";
import { Autopilot } from "@/components/Autopilot";
import { BotTeam } from "@/components/BotTeam";
import { Channels } from "@/components/Channels";
import { ClosingCta } from "@/components/ClosingCta";
import { CreatesGallery } from "@/components/CreatesGallery";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { GraderCallout } from "@/components/GraderCallout";
import { GrowthEngine } from "@/components/GrowthEngine";
import { Hero, HeroProof } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { MobileCta } from "@/components/MobileCta";
import { Navbar } from "@/components/Navbar";
import { NightlifeCallout } from "@/components/NightlifeCallout";
import { Pricing } from "@/components/Pricing";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <GrowthEngine />
        <HeroProof />
        <Reveal>
          <GraderCallout />
        </Reveal>
        <Reveal delay={80}>
          <NightlifeCallout />
        </Reveal>
        <Reveal>
          <HowItWorks />
        </Reveal>
        <Reveal>
          <BotTeam />
        </Reveal>
        <Reveal>
          <CreatesGallery />
        </Reveal>
        <Reveal>
          <Channels />
        </Reveal>
        <Reveal>
          <Autopilot />
        </Reveal>
        <Reveal>
          <Pricing />
        </Reveal>
        <Reveal>
          <Faq />
        </Reveal>
        <Reveal>
          <ClosingCta />
        </Reveal>
      </main>
      <Footer />
      <MobileCta />
    </>
  );
}
