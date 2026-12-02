"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { listResources } from "@/actions/resources";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { CalendarView } from "@/components/calendar/calendar-view";
import { BookingDrawer } from "@/components/booking/booking-drawer";
import { Button } from "@/components/ui/button";
import { Plus, CalendarDays, Loader2 } from "lucide-react";

export default function CalendarPage() {
  const { t } = useI18n();
  const { profile } = useCurrentUser();

  const initialAllResources = getCached<any[]>("resources");
  const filterByRole = (list: any[]) => {
    if (profile?.role === "admin") return list.filter((r) => r.type === "meeting_room");
    if (profile?.role === "it_admin") return list.filter((r) => r.type === "equipment");
    return list;
  };

  const [resources, setResources] = useState<any[]>(
    initialAllResources ? filterByRole(initialAllResources) : []
  );
  const [loading, setLoading] = useState(!initialAllResources);

  // State untuk Modal Tempahan (hanya untuk staf)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerDate, setDrawerDate] = useState<Date>(new Date());
  const [drawerHour, setDrawerHour] = useState<number>(9);
  const [drawerResourceId, setDrawerResourceId] = useState<string | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadData() {
      const res = await listResources();
      if (!active) return;
      setCached("resources", res);
      setResources(filterByRole(res));
      setLoading(false);
    }
    loadData();
    return () => {
      active = false;
    };
  }, [profile?.role]);

  const handleSlotClick = (date: Date, hour: number, _minute: number, resourceId?: string) => {
    if (profile?.role === "staff") {
      setDrawerDate(date);
      setDrawerHour(hour);
      setDrawerResourceId(resourceId);
      setIsDrawerOpen(true);
    }
  };

  const handleOpenNewBooking = () => {
    if (profile?.role === "staff") {
      setDrawerDate(new Date());
      setDrawerHour(9);
      setDrawerResourceId(undefined);
      setIsDrawerOpen(true);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  const isStaff = profile?.role === "staff";

  return (
    <div className="space-y-5">
      {/* Header Halaman Kalendar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#1B3A8C]" />
            {profile?.role === "admin"
              ? t("calendar.monitorRoomsTitle")
              : profile?.role === "it_admin"
              ? t("calendar.monitorEquipmentTitle")
              : t("calendar.title")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {profile?.role === "admin"
              ? t("calendar.monitorRoomsSubtitle")
              : profile?.role === "it_admin"
              ? t("calendar.monitorEquipmentSubtitle")
              : t("calendar.subtitle")}
          </p>
        </div>

        {/* Butang tempah HANYA dipaparkan untuk Staf RAC */}
        {isStaff && (
          <Button
            onClick={handleOpenNewBooking}
            className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9 shadow-sm"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t("calendar.clickToBook")}
          </Button>
        )}
      </div>

      {/* Komponen Kalendar Interaktif */}
      <CalendarView
        resources={resources}
        userRole={profile?.role || "staff"}
        refreshKey={refreshKey}
        onSlotClick={handleSlotClick}
      />

      {/* Modal Tempahan Baharu (Hanya untuk Staf) */}
      {isStaff && (
        <BookingDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          resources={resources}
          initialDate={drawerDate}
          initialHour={drawerHour}
          initialResourceId={drawerResourceId}
          onSuccess={() => {
            invalidateCache("calendar:");
            invalidateCache("bookings:");
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
