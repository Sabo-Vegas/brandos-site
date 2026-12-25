import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WebsiteGrader } from "@/components/WebsiteGrader";

export const metadata: Metadata = {
  title: "Free Website Grader — BrandOS",
  description:
    "Enter your name, phone, and email, then scan any website live for speed, SEO, broken links, and conversion tracking. Get the full letter grade and Fix-It Action Plan instantly.",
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
