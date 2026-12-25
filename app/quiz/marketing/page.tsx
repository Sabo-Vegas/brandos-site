import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizFunnel } from "@/components/QuizFunnel";

export const metadata: Metadata = {
  title: "BrandOS quiz — Your custom 30-day growth plan",
  description: "Answer six questions and get a draft Brand DNA, a recommended BrandOS tier, and sample posts and ads for your business.",
  alternates: {
    canonical: "/quiz/marketing/",
  },
};

export default function MarketingQuizPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-4 text-slate">Loading the quiz…</main>
      }
    >
      <QuizFunnel />
    </Suspense>
  );
}
