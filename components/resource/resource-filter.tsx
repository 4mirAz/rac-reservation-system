"use client";

import React from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Layers, DoorOpen, Laptop } from "lucide-react";

interface ResourceFilterProps {
  type: "all" | "meeting_room" | "equipment";
  setType: (type: "all" | "meeting_room" | "equipment") => void;
  search: string;
  setSearch: (search: string) => void;
  minCapacity?: number;
  setMinCapacity?: (cap: number) => void;
}

export function ResourceFilter({
  type,
  setType,
  search,
  setSearch,
  minCapacity = 0,
  setMinCapacity,
}: ResourceFilterProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3.5 dark:border-[#2A2F45] dark:bg-[#1A1E2E] sm:flex-row sm:items-center sm:justify-between">
      {/* Carian Nama */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472] dark:text-[#9AA3B2]" />
        <Input
          placeholder={t("resource.searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 text-xs"
        />
      </div>

      {/* Pilihan Jenis Sumber */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={type === "all" ? "default" : "outline"}
          onClick={() => setType("all")}
          className="h-8 text-xs px-2.5"
        >
          <Layers className="mr-1.5 h-3.5 w-3.5" />
          {t("common.all")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={type === "meeting_room" ? "default" : "outline"}
          onClick={() => setType("meeting_room")}
          className="h-8 text-xs px-2.5"
        >
          <DoorOpen className="mr-1.5 h-3.5 w-3.5" />
          {t("resource.meetingRooms")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={type === "equipment" ? "default" : "outline"}
          onClick={() => setType("equipment")}
          className="h-8 text-xs px-2.5"
        >
          <Laptop className="mr-1.5 h-3.5 w-3.5" />
          {t("resource.equipments")}
        </Button>
      </div>
    </div>
  );
}
