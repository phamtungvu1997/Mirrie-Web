import React, { Suspense } from "react";
import type { Metadata } from "next";
import { QuizFunnel } from "@/components/QuizFunnel";

export const metadata: Metadata = {
  title: "Build Your Routine",
  description: "45-second personalized skincare, hair wash-day, and nail routine builder.",
};

export default function StartPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F7FA] text-[#6E6E7C] font-tabular text-sm">
          Preparing your routine…
        </div>
      }
    >
      <QuizFunnel />
    </Suspense>
  );
}
