"use client";

import React from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="flex items-center rounded-md border border-[#E2E5EC] bg-white p-0.5">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocale("ms")}
        className={`h-7 px-2 text-xs font-semibold transition-all ${
          locale === "ms"
            ? "bg-[#1B3A8C] text-white shadow-sm hover:bg-[#1B3A8C] hover:text-white"
            : "text-[#5B6472] hover:text-[#111827]"
        }`}
      >
        BM
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocale("en")}
        className={`h-7 px-2 text-xs font-semibold transition-all ${
          locale === "en"
            ? "bg-[#1B3A8C] text-white shadow-sm hover:bg-[#1B3A8C] hover:text-white"
            : "text-[#5B6472] hover:text-[#111827]"
        }`}
      >
        EN
      </Button>
    </div>
  );
}
