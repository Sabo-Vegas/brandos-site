import type { Metadata } from "next";
import { Autopilot } from "@/components/Autopilot";
import { Channels } from "@/components/Channels";
import { ClosingCta } from "@/components/ClosingCta";
import { CreatesGallery } from "@/components/CreatesGallery";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { GraderCallout } from "@/components/GraderCallout";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { MobileCta } from "@/components/MobileCta";
import { Navbar } from "@/components/Navbar";
import { NightlifeCallout } from "@/components/NightlifeCallout";
import { Pricing } from "@/components/Pricing";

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
        <GraderCallout />
        <NightlifeCallout />
        <HowItWorks />
        <CreatesGallery />
        <Channels />
        <Autopilot />
        <Pricing />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
      <MobileCta />
    </>
  );
}
