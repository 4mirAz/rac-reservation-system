"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { listNotifications, markNotificationRead, markAllNotificationsRead } from "@/actions/notifications";
import { getCached, setCached } from "@/lib/client-cache";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCheck, Clock, ArrowRight, Loader2 } from "lucide-react";

export default function NotificationsPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const initialCached = getCached<any[]>("notifications");
  const [notifs, setNotifs] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  const fetchNotifs = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await listNotifications();
    setCached("notifications", data);
    setNotifs(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchNotifs(Boolean(initialCached));
  }, []);

  const handleMarkAll = async () => {
    const prev = [...notifs];
    const updated = notifs.map((n) => ({ ...n, is_read: true }));
    setNotifs(updated);
    setCached("notifications", updated);
    const res = await markAllNotificationsRead();
    if (!res?.success) {
      setNotifs(prev);
      setCached("notifications", prev);
    }
  };

  const handleMarkOne = async (id: string) => {
    const prev = [...notifs];
    const updated = notifs.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    setNotifs(updated);
    setCached("notifications", updated);
    const res = await markNotificationRead(id);
    if (!res?.success) {
      setNotifs(prev);
      setCached("notifications", prev);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.notifications")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {locale === "ms" ? "Makluman status permohonan, kelulusan, dan pelepasan slot sumber RAC." : "Alerts for application status, approvals, and RAC slot availability."}
          </p>
        </div>

        {notifs.some((n) => !n.is_read) && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAll}
            className="text-xs h-8"
          >
            <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
            {locale === "ms" ? "Tandakan Semua Dibaca" : "Mark All as Read"}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{locale === "ms" ? "Peti Pemberitahuan" : "Notification Inbox"}</CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah notifikasi" : "Total notifications"}: {notifs.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : notifs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {locale === "ms" ? "Tiada notifikasi baharu." : "No new notifications."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {notifs.map((n) => {
                const date = new Date(n.created_at);
                return (
                  <div
                    key={n.id}
                    className={`flex flex-col gap-2 rounded-lg border p-3.5 text-xs transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      !n.is_read
                        ? "border-[#1B3A8C]/30 bg-blue-50/50"
                        : "border-[#E2E5EC] bg-white"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#111827]">
                          {n.title}
                        </span>
                        {!n.is_read && (
                          <span className="h-2 w-2 rounded-full bg-[#F5A800]" />
                        )}
                      </div>
                      <p className="text-[#5B6472]">
                        {n.body}
                      </p>
                      <p className="text-[10px] text-[#5B6472]">
                        {format(date, "d MMM yyyy, HH:mm", { locale: dateLocale })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {n.booking_id && (
                        <Link href={`/bookings/${n.booking_id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkOne(n.id)}
                            className="h-7 text-xs text-[#1B3A8C]"
                          >
                            {t("common.view")}
                            <ArrowRight className="ml-1 h-3 w-3" />
                          </Button>
                        </Link>
                      )}
                      {!n.is_read && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkOne(n.id)}
                          className="h-7 text-[11px]"
                        >
                          {locale === "ms" ? "Tanda Dibaca" : "Mark as Read"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
