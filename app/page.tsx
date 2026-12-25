import { Autopilot } from "@/components/Autopilot";
import { Channels } from "@/components/Channels";
import { ClosingCta } from "@/components/ClosingCta";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { MobileCta } from "@/components/MobileCta";
import { Navbar } from "@/components/Navbar";
import { Pricing } from "@/components/Pricing";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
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
