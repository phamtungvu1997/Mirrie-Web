import React, { Suspense } from "react";
import type { Metadata } from "next";
import { QuizFunnel } from "@/components/QuizFunnel";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Build Your Routine · ${BRAND_NAME}`,
  description: "45-second personalized skincare, hair wash-day, and nail routine builder in Peach Glaze 3D.",
};

export default function StartPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0D0709] text-[#FAD4C8] font-tabular text-sm">
          Loading Mirrie Studio…
        </div>
      }
    >
      <QuizFunnel />
    </Suspense>
  );
}
