"use client";

import React, { useState, useEffect } from "react";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  addDays,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  isSameDay,
  isToday,
} from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { getCalendarWeek } from "@/actions/resources";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";

interface CalendarViewProps {
  resources: any[];
  userRole?: string;
  refreshKey?: number;
  onSlotClick: (date: Date, hour: number, minute: number, resourceId?: string) => void;
  onBusyClick?: (booking: any) => void;
}

export function CalendarView({
  resources,
  userRole = "staff",
  refreshKey = 0,
  onSlotClick,
  onBusyClick,
}: CalendarViewProps) {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  // View state: 'week' | 'day' | 'month' (Mobile auto default to 'day')
  const [view, setView] = useState<"week" | "day" | "month">("week");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedResource, setSelectedResource] = useState<string>("all");
  const [events, setEvents] = useState<any[]>(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return getCached<any[]>(`calendar:${start.toISOString()}_${end.toISOString()}_all`) ?? [];
  });
  const [loading, setLoading] = useState(false);

  // Auto switch to Day view on mobile screen width
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setView("day");
    }
  }, []);

  // Clear cache when a booking is created/updated externally
  useEffect(() => {
    if (refreshKey > 0) {
      invalidateCache("calendar:");
    }
  }, [refreshKey]);

  // Fetch calendar events whenever date, view, or resource filter changes
  useEffect(() => {
    let active = true;
    async function fetchCalendar() {
      let start: Date;
      let end: Date;

      if (view === "month") {
        start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
        end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
      } else {
        start = startOfWeek(currentDate, { weekStartsOn: 1 });
        end = endOfWeek(currentDate, { weekStartsOn: 1 });
      }

      const cacheKey = `calendar:${start.toISOString()}_${end.toISOString()}_${selectedResource}`;
      const cached = getCached<any[]>(cacheKey);
      if (cached && refreshKey === 0) {
        setEvents(cached);
        // Segar semula secara senyap di latar belakang supaya data sentiasa terkini
        getCalendarWeek(start.toISOString(), end.toISOString(), selectedResource).then((fresh) => {
          if (active) {
            setCached(cacheKey, fresh);
            setEvents(fresh);
          }
        });
        return;
      }

      setLoading(true);
      const data = await getCalendarWeek(
        start.toISOString(),
        end.toISOString(),
        selectedResource
      );
      if (!active) return;
      setCached(cacheKey, data);
      setEvents(data);
      setLoading(false);
    }
    fetchCalendar();
    return () => {
      active = false;
    };
  }, [currentDate, selectedResource, view, refreshKey]);

  // Navigation handlers
  const handlePrev = () => {
    if (view === "month") setCurrentDate((d) => subMonths(d, 1));
    else if (view === "week") setCurrentDate((d) => subWeeks(d, 1));
    else setCurrentDate((d) => addDays(d, -1));
  };

  const handleNext = () => {
    if (view === "month") setCurrentDate((d) => addMonths(d, 1));
    else if (view === "week") setCurrentDate((d) => addWeeks(d, 1));
    else setCurrentDate((d) => addDays(d, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 08:00 hingga 18:00 (10 jam operasi RAC)
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)); // Isnin - Jumaat

  // Hari dalam bulan untuk paparan Month View
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthCalendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const monthCalendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const monthDays = eachDayOfInterval({ start: monthCalendarStart, end: monthCalendarEnd });

  // Dapatkan ringkasan event untuk hari tertentu dalam Month View
  const getEventsForDay = (day: Date) => {
    return events.filter((ev) => {
      const start = new Date(ev.startAt);
      return isSameDay(start, day);
    });
  };

  // Semak sama ada slot bertembung dengan sebarang tempahan aktif
  const getEventForSlot = (day: Date, hour: number) => {
    return events.find((ev) => {
      const start = new Date(ev.startAt);
      const end = new Date(ev.endAt);
      if (!isSameDay(start, day)) return false;

      const slotStart = new Date(day);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(day);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      return start < slotEnd && end > slotStart;
    });
  };

  return (
    <div className="space-y-4">
      {/* Bar Kawalan Atas: Navigasi Tarikh, Pilihan View, & Filter Sumber */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        {/* Butang Navigasi Tarikh */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button variant="outline" size="sm" onClick={handleToday} className="h-8 text-xs font-semibold px-2.5">
            {t("calendar.today")}
          </Button>
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={handlePrev} className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNext} className="h-8 w-8">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <span className="text-xs font-bold text-[#111827] ml-1">
            {format(currentDate, "MMMM yyyy", { locale: dateLocale })}
          </span>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B3A8C] ml-2" />}
        </div>

        {/* Pemilihan Sumber & View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedResource}
            onChange={(e) => setSelectedResource(e.target.value)}
            className="h-8 max-w-[220px] truncate rounded-md border border-[#E2E5EC] bg-white px-2 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
          >
            <option value="all">
              {userRole === "admin"
                ? t("common.allRooms10")
                : userRole === "it_admin"
                ? t("common.allEquipmentsIT")
                : t("calendar.allRooms")}
            </option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {localizeResourceName(r.name, locale)} ({r.type === "meeting_room" ? `${r.capacity} ${t("common.people")}` : `${r.total_quantity} ${t("common.units")}`})
              </option>
            ))}
          </select>

          <div className="flex rounded-md border border-[#E2E5EC] bg-[#F4F5F7] p-0.5">
            <Button
              type="button"
              size="sm"
              variant={view === "week" ? "default" : "ghost"}
              onClick={() => setView("week")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "week" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.weekView")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "day" ? "default" : "ghost"}
              onClick={() => setView("day")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "day" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.dayView")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "month" ? "default" : "ghost"}
              onClick={() => setView("month")}
              className={`h-7 px-2.5 text-xs font-medium ${
                view === "month" ? "bg-[#1B3A8C] text-white shadow-xs" : "text-[#5B6472]"
              }`}
            >
              {t("calendar.monthView")}
            </Button>
          </div>
        </div>
      </div>

      {/* Paparan Kalendar (Mingguan / Harian / Bulanan) */}
      {view === "month" ? (
        <div className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-white shadow-sm">
          <div className="min-w-[700px]">
            {/* Header 7 Hari */}
            <div className="grid grid-cols-7 border-b border-[#E2E5EC] bg-[#F4F5F7] text-center text-xs font-semibold text-[#111827]">
              {[0, 1, 2, 3, 4, 5, 6].map((dayOffset) => (
                <div key={dayOffset} className="p-2.5 border-r border-[#E2E5EC] last:border-r-0">
                  {format(addDays(monthCalendarStart, dayOffset), "EEEE", { locale: dateLocale })}
                </div>
              ))}
            </div>

            {/* Grid Hari dalam Bulan */}
            <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E5EC]">
              {monthDays.map((day, dIdx) => {
                const dayEvents = getEventsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const today = isToday(day);

                return (
                  <div
                    key={dIdx}
                    onClick={() => {
                      setCurrentDate(day);
                      setView("day");
                    }}
                    className={`min-h-[105px] p-2 cursor-pointer transition-colors hover:bg-[#F4F5F7]/80 ${
                      !isCurrentMonth ? "opacity-35 bg-gray-50/50" : ""
                    } ${today ? "bg-blue-50/40" : ""}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-xs font-semibold inline-flex h-6 w-6 items-center justify-center rounded-full ${
                          today
                            ? "bg-[#1B3A8C] text-white"
                            : "text-[#111827]"
                        }`}
                      >
                        {format(day, "d")}
                      </span>
                      {dayEvents.length > 0 && (
                        <Badge
                          variant="secondary"
                          className="text-[9px] px-1 py-0 h-4 font-normal text-[#5B6472]"
                        >
                          {dayEvents.length} {t("common.bookings")}
                        </Badge>
                      )}
                    </div>

                    {/* Ringkasan Dot / Badge untuk Tempahan Hari Ini */}
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((ev, evIdx) => (
                        <div
                          key={evIdx}
                          className={`truncate rounded px-1 py-0.5 text-[10px] ${
                            ev.isOwner
                              ? "bg-blue-100 text-[#1B3A8C] font-semibold border border-[#1B3A8C]/30"
                              : "bg-gray-100 text-[#5B6472] border border-gray-200"
                          }`}
                        >
                          <span className="font-mono text-[9px]">{format(new Date(ev.startAt), "HH:mm")}</span>{" "}
                          <span>
                            {ev.isOwner
                              ? `★ ${ev.title}`
                              : userRole === "admin" || userRole === "it_admin"
                              ? ev.title
                              : t("common.busy")}
                          </span>
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-[#5B6472] pl-1 font-medium">
                          +{dayEvents.length - 2} {t("common.more")}...
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-white shadow-sm">
          <table className={`w-full border-collapse text-xs ${view === "week" ? "min-w-[680px]" : "min-w-full"}`}>
            <thead>
              <tr className="border-b border-[#E2E5EC] bg-[#F4F5F7]">
                <th className="w-16 border-r border-[#E2E5EC] p-2.5 text-center font-semibold text-[#5B6472]">
                  {t("calendar.timeSlot")}
                </th>
                {view === "week"
                  ? weekDays.map((day, idx) => (
                      <th
                        key={idx}
                        className="border-r border-[#E2E5EC] p-2.5 text-center font-semibold text-[#111827]"
                      >
                        <div>{format(day, "EEEE", { locale: dateLocale })}</div>
                        <div className="text-[11px] font-normal text-[#5B6472]">
                          {format(day, "d MMM")}
                        </div>
                      </th>
                    ))
                  : (
                      <th className="p-2.5 text-center font-semibold text-[#111827]">
                        <div>{format(currentDate, "EEEE, d MMMM yyyy", { locale: dateLocale })}</div>
                      </th>
                    )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC]">
              {hours.map((hour) => {
                const timeLabel = `${hour.toString().padStart(2, "0")}:00`;
                return (
                  <tr key={hour} className="h-14">
                    {/* Kolum Label Masa */}
                    <td className="border-r border-[#E2E5EC] p-2 text-center font-mono text-[11px] font-medium text-[#5B6472]">
                      {timeLabel}
                    </td>

                    {/* Kolum Slot Mengikut Hari */}
                    {(view === "week" ? weekDays : [currentDate]).map((day, dIdx) => {
                      const event = getEventForSlot(day, hour);

                      // 1. Slot Terisi / Sibuk
                      if (event) {
                        return (
                          <td
                            key={dIdx}
                            onClick={() => onBusyClick && onBusyClick(event)}
                            className={`border-r border-[#E2E5EC] p-1.5 transition-colors ${
                              onBusyClick ? "cursor-pointer" : ""
                            } ${
                              event.isOwner
                                ? "bg-blue-50/90 hover:bg-blue-100/90"
                                : "bg-[#F4F5F7] hover:bg-gray-200/70"
                            }`}
                          >
                            <div
                              className={`h-full rounded border p-1 text-[11px] shadow-xs ${
                                event.isOwner
                                  ? "border-[#1B3A8C] bg-white text-[#1B3A8C]"
                                  : "border-[#E2E5EC] bg-white text-[#5B6472]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className={`font-bold truncate ${event.isOwner ? "text-[#1B3A8C]" : "text-[#111827]"}`}>
                                  {event.isOwner
                                    ? `★ ${event.title}`
                                    : userRole === "admin" || userRole === "it_admin"
                                    ? event.title
                                    : t("common.busy")}
                                </span>
                                <Badge
                                  variant={event.isOwner ? "rac" : event.status === "approved" ? "approved" : "pending"}
                                  className="text-[9px] py-0 px-1 shrink-0"
                                >
                                  {event.isOwner ? t("common.yourBooking") : t(`statuses.${event.status}`)}
                                </Badge>
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-[#5B6472]">
                                {localizeResourceName(event.resourceName, locale)}
                                {event.bookerName ? ` • ${event.bookerName}` : ""}
                              </div>
                            </div>
                          </td>
                        );
                      }

                      // 2. Slot Kosong: Hanya 'staff' boleh klik untuk tempah, Pentadbir view-only
                      return (
                        <td
                          key={dIdx}
                          onClick={() => {
                            if (userRole === "staff") {
                              onSlotClick(day, hour, 0, selectedResource !== "all" ? selectedResource : undefined);
                            }
                          }}
                          className={`border-r border-[#E2E5EC] p-1 transition-colors ${
                            userRole === "staff"
                              ? "group cursor-pointer hover:bg-blue-50/50"
                              : "cursor-default bg-white"
                          }`}
                        >
                          <div
                            className={`flex h-full items-center justify-center rounded border border-dashed transition-all ${
                              userRole === "staff"
                                ? "border-transparent group-hover:border-[#1B3A8C]/50 group-hover:bg-white"
                                : "border-gray-100"
                            }`}
                          >
                            {userRole === "staff" ? (
                              <span className="hidden text-[10px] text-[#1B3A8C] font-semibold group-hover:flex items-center gap-1">
                                <Plus className="h-3 w-3" />
                                {t("common.free")} ({t("calendar.bookSlot")})
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-300 font-normal select-none">
                                {t("common.free")}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
