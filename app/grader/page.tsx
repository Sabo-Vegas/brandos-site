import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WebsiteGrader } from "@/components/WebsiteGrader";

export const metadata: Metadata = {
  title: "Free Website Grader — BrandOS",
  description:
    "Scan any website live for speed, SEO, broken links, and conversion tracking. Get a letter grade first, then we email the specific issues and Fix-It Action Plan.",
  alternates: {
    canonical: "/grader/",
  },
};

export default function GraderPage() {
  return (
    <>
      <Navbar />
      <main>
        <WebsiteGrader />
      </main>
      <Footer />
    </>
  );
}
