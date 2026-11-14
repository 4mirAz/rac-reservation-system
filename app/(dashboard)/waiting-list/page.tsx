"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { getMyWaitingList, claimWaitingList, leaveWaitingList } from "@/actions/waiting-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DoorOpen, Laptop, CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";

export default function WaitingListPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const [waitingItems, setWaitingItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchWaiting = async () => {
    setLoading(true);
    const data = await getMyWaitingList();
    setWaitingItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchWaiting();
  }, []);

  const handleClaim = async (id: string) => {
    setActionLoading(true);
    setFeedback(null);
    const res = await claimWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: t("waitingList.claimedSuccess") });
      await fetchWaiting();
    } else {
      setFeedback({ type: "error", message: res.error || "Gagal menebus slot" });
    }
    setActionLoading(false);
  };

  const handleLeave = async (id: string) => {
    setActionLoading(true);
    setFeedback(null);
    const res = await leaveWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: "Anda telah keluar dari senarai menunggu." });
      await fetchWaiting();
    } else {
      setFeedback({ type: "error", message: res.error || "Ralat keluar dari barisan" });
    }
    setActionLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F2F4F8] flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#1B3A8C] dark:text-[#3B5BDB]" />
          {t("waitingList.title")}
        </h1>
        <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">
          {t("waitingList.subtitle")}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Barisan Giliran Saya (FIFO)</CardTitle>
          <CardDescription className="text-xs">
            Bila ada pembatalan, orang pertama dalam barisan akan diberi notifikasi dan tempoh 2 jam untuk menuntut slot.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C] dark:text-[#3B5BDB]" />
              <span className="ml-2 text-sm text-[#5B6472] dark:text-[#9AA3B2]">{t("common.loading")}</span>
            </div>
          ) : waitingItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472] dark:text-[#9AA3B2]">
              Tiada permohonan senarai menunggu aktif pada masa ini.
            </div>
          ) : (
            <div className="space-y-3">
              {waitingItems.map((item) => {
                const isNotified = item.status === "notified";
                const start = new Date(item.desired_start);
                const end = new Date(item.desired_end);

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      isNotified
                        ? "border-amber-400 bg-amber-50/60 dark:border-amber-700 dark:bg-amber-950/40"
                        : "border-[#E2E5EC] bg-white dark:border-[#2A2F45] dark:bg-[#1A1E2E]"
                    }`}
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#111827] dark:text-[#F2F4F8]">
                          {item.resources?.name}
                        </span>
                        <Badge variant={isNotified ? "pending" : "outline"} className="text-[10px]">
                          {t(`statuses.${item.status}`)}
                        </Badge>
                      </div>

                      <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                        Slot Dihasratkan: {format(start, "d MMM yyyy, HH:mm", { locale: dateLocale })} - {format(end, "HH:mm")}
                      </p>

                      {isNotified && item.expires_at && (
                        <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                          Tamat Tuntutan 2 Jam: {format(new Date(item.expires_at), "HH:mm")} (Sila tuntut sebelum tamat!)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isNotified && (
                        <Button
                          size="sm"
                          onClick={() => handleClaim(item.id)}
                          disabled={actionLoading}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                        >
                          {t("waitingList.claimBtn")}
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleLeave(item.id)}
                        disabled={actionLoading}
                        className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {t("waitingList.leaveBtn")}
                      </Button>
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
