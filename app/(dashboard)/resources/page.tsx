"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { listResources } from "@/actions/resources";
import { ResourceFilter } from "@/components/resource/resource-filter";
import { ResourceCard } from "@/components/resource/resource-card";
import { BookingDrawer } from "@/components/booking/booking-drawer";
import { Layers, Loader2 } from "lucide-react";

export default function ResourcesPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterType, setFilterType] = useState<"all" | "meeting_room" | "equipment">("all");
  const [search, setSearch] = useState("");

  // Drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await listResources();
      setResources(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = resources.filter((r) => {
    if (filterType !== "all" && r.type !== filterType) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleBookResource = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F2F4F8] flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#1B3A8C] dark:text-[#3B5BDB]" />
          {t("resource.title")}
        </h1>
        <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">
          {t("resource.subtitle")}
        </p>
      </div>

      {/* Filter Komponen */}
      <ResourceFilter
        type={filterType}
        setType={setFilterType}
        search={search}
        setSearch={setSearch}
      />

      {/* Grid Kad Sumber */}
      {loading ? (
        <div className="flex h-56 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C] dark:text-[#3B5BDB]" />
          <span className="ml-2 text-sm text-[#5B6472] dark:text-[#9AA3B2]">{t("common.loading")}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E2E5EC] bg-white p-12 text-center text-xs text-[#5B6472] dark:border-[#2A2F45] dark:bg-[#1A1E2E] dark:text-[#9AA3B2]">
          Tiada sumber dijumpai padan dengan carian.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              onSelectForBooking={handleBookResource}
            />
          ))}
        </div>
      )}

      {/* Drawer Tempahan */}
      <BookingDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        resources={resources}
        initialResourceId={selectedResourceId}
        onSuccess={() => {
          router.push("/bookings");
        }}
      />
    </div>
  );
}
