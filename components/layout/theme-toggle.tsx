"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className="h-8 w-8 rounded-md border-[#E2E5EC] bg-white text-[#5B6472] hover:text-[#111827] dark:border-[#2A2F45] dark:bg-[#1A1E2E] dark:text-[#9AA3B2] dark:hover:text-[#F2F4F8]"
      aria-label="Tukar tema"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-[#FFC531]" />
      ) : (
        <Moon className="h-4 w-4 text-[#1B3A8C]" />
      )}
    </Button>
  );
}
