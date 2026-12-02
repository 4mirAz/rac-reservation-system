"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { getMyBookings, cancelBooking } from "@/actions/bookings";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookmarkCheck, Search, Calendar, Clock, DoorOpen, Laptop, ArrowRight, XCircle, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function BookingsPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const roleCheckedRef = React.useRef(false);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchBookings = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    const data = await getMyBookings({
      status: statusFilter,
      search: search || undefined,
    });
    setBookings(data);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    async function init() {
      if (!roleCheckedRef.current) {
        const supabase = createClient();
        const [{ data: { user } }, data] = await Promise.all([
          supabase.auth.getUser(),
          getMyBookings({
            status: statusFilter,
            search: search || undefined,
          }),
        ]);
        if (user) {
          const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
          if (profile?.role === "admin" || profile?.role === "it_admin") {
            router.replace("/admin/approvals");
            return;
          }
        }
        roleCheckedRef.current = true;
        setBookings(data);
        setLoading(false);
      } else {
        fetchBookings(true);
      }
    }
    init();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings(bookings.length > 0);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="approved">{t("statuses.approved")}</Badge>;
      case "partially_approved":
        return <Badge variant="partially_approved">{t("statuses.partially_approved")}</Badge>;
      case "rejected":
        return <Badge variant="rejected">{t("statuses.rejected")}</Badge>;
      case "cancelled":
        return <Badge variant="cancelled">{t("statuses.cancelled")}</Badge>;
      case "completed":
        return <Badge variant="approved">{t("statuses.completed")}</Badge>;
      case "overdue_return":
        return <Badge variant="overdue_return">{t("statuses.overdue_return")}</Badge>;
      default:
        return <Badge variant="pending">{t("statuses.pending")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.myBookings")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {t("booking.newSubtitle")}
          </p>
        </div>

        <Link href="/calendar">
          <Button className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
            {t("calendar.clickToBook")}
          </Button>
        </Link>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filter & Carian */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E5EC] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
          <Input
            placeholder={t("common.searchBookingPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </form>

        <div className="flex items-center gap-2">
          {refreshing && <Loader2 className="h-4 w-4 animate-spin text-[#1B3A8C]" />}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-[#E2E5EC] bg-white px-2.5 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
          >
            <option value="all">{t("common.allStatus")}</option>
            <option value="pending">{t("statuses.pending")}</option>
            <option value="partially_approved">{t("statuses.partially_approved")}</option>
            <option value="approved">{t("statuses.approved")}</option>
            <option value="rejected">{t("statuses.rejected")}</option>
            <option value="cancelled">{t("statuses.cancelled")}</option>
            <option value="completed">{t("statuses.completed")}</option>
          </select>
        </div>
      </div>

      {/* Senarai Tempahan Saya */}
      {loading ? (
        <div className="flex h-56 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
          <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="flex h-56 flex-col items-center justify-center text-center p-8">
            <BookmarkCheck className="h-10 w-10 text-[#5B6472] mb-2" />
            <p className="font-semibold text-sm text-[#111827]">
              {t("common.noBookingsRecord")}
            </p>
            <p className="text-xs text-[#5B6472] mt-1 max-w-sm">
              {t("common.noBookingsDesc")}
            </p>
            <Link href="/calendar" className="mt-4">
              <Button size="sm" className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs">
                {t("common.bookNow")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className={`space-y-3 transition-opacity ${refreshing ? "opacity-60" : "opacity-100"}`}>
          {bookings.map((b) => {
            const start = new Date(b.start_at);
            const end = new Date(b.end_at);

            return (
              <Card key={b.id} className="transition-all hover:border-[#1B3A8C]/50">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {/* Maklumat Utama */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B3A8C]">
                          {b.reference_code}
                        </span>
                        {getStatusBadge(b.status)}
                      </div>

                      <h3 className="text-sm font-bold text-[#111827]">
                        {b.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B6472]">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#1B3A8C]" />
                          <span>{format(start, "EEEE, d MMMM yyyy", { locale: dateLocale })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {format(start, "HH:mm")} - {format(end, "HH:mm")}
                          </span>
                        </div>
                      </div>

                      {/* Tag Sumber (Bilik & Peralatan) */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {b.booking_items?.map((item: any) => {
                          const isRoom = item.resources?.type === "meeting_room";
                          return (
                            <span
                              key={item.id}
                              className="inline-flex items-center gap-1 rounded bg-[#F4F5F7] px-2 py-0.5 text-[11px] font-medium text-[#111827]"
                            >
                              {isRoom ? (
                                <DoorOpen className="h-3 w-3 text-[#1B3A8C]" />
                              ) : (
                                <Laptop className="h-3 w-3 text-[#1B3A8C]" />
                              )}
                              <span>{item.resources?.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tindakan */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/bookings/${b.id}`}>
                        <Button variant="outline" size="sm" className="text-xs h-8">
                          {t("common.details")}
                          <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
