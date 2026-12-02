"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getMyWaitingList, claimWaitingList, leaveWaitingList } from "@/actions/waiting-list";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, DoorOpen, Laptop, CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";

export default function WaitingListPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const router = useRouter();
  const dateLocale = locale === "ms" ? msLocale : enUS;

  const initialCached = getCached<any[]>("waiting-list");
  const [waitingItems, setWaitingItems] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [actionItemId, setActionItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchWaiting = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await getMyWaitingList();
    setCached("waiting-list", data);
    setWaitingItems(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    if (profile && (profile.role === "admin" || profile.role === "it_admin")) {
      router.replace("/admin/approvals");
      return;
    }
    fetchWaiting(Boolean(initialCached));
  }, [profile?.role]);

  const handleClaim = async (id: string) => {
    setActionItemId(id);
    setFeedback(null);
    const prev = [...waitingItems];
    const updated = waitingItems.map((item) =>
      item.id === id ? { ...item, status: "claimed" } : item
    );
    setWaitingItems(updated);
    setCached("waiting-list", updated);
    const res = await claimWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: t("waitingList.claimedSuccess") });
      invalidateCache("bookings:");
      invalidateCache("calendar:");
      fetchWaiting(true);
    } else {
      setWaitingItems(prev);
      setCached("waiting-list", prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionItemId(null);
  };

  const handleLeave = async (id: string) => {
    setActionItemId(id);
    setFeedback(null);
    const prev = [...waitingItems];
    const updated = waitingItems.filter((item) => item.id !== id);
    setWaitingItems(updated);
    setCached("waiting-list", updated);
    const res = await leaveWaitingList(id);
    if (res.success) {
      setFeedback({ type: "success", message: locale === "ms" ? "Anda telah keluar dari senarai menunggu." : "You have left the waiting list." });
    } else {
      setWaitingItems(prev);
      setCached("waiting-list", prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionItemId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#1B3A8C]" />
          {t("waitingList.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("waitingList.subtitle")}
        </p>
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

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("common.myQueue")}</CardTitle>
          <CardDescription className="text-xs">
            {t("common.myQueueDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : waitingItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {t("common.noWaitingItems")}
            </div>
          ) : (
            <div className="space-y-3">
              {waitingItems.map((item) => {
                const isNotified = item.status === "notified";
                const start = new Date(item.desired_start);
                const end = new Date(item.desired_end);
                const isProcessing = actionItemId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      isNotified
                        ? "border-amber-400 bg-amber-50/60"
                        : "border-[#E2E5EC] bg-white"
                    }`}
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#111827]">
                          {localizeResourceName(item.resources?.name, locale)}
                        </span>
                        <Badge variant={isNotified ? "pending" : "outline"} className="text-[10px]">
                          {t(`statuses.${item.status}`)}
                        </Badge>
                      </div>

                      <p className="text-[11px] text-[#5B6472]">
                        {locale === "ms" ? "Slot Dihasratkan" : "Desired Slot"}: {format(start, "d MMM yyyy, HH:mm", { locale: dateLocale })} - {format(end, "HH:mm")}
                      </p>

                      {isNotified && item.expires_at && (
                        <p className="text-xs font-semibold text-amber-900">
                          {locale === "ms" ? "Tamat Tuntutan 2 Jam" : "2-Hour Claim Window Closes"}: {format(new Date(item.expires_at), "HH:mm")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isNotified && (
                        <Button
                          size="sm"
                          onClick={() => handleClaim(item.id)}
                          disabled={isProcessing}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                        >
                          {isProcessing ? (
                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          ) : null}
                          {t("waitingList.claimBtn")}
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleLeave(item.id)}
                        disabled={isProcessing}
                        className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {isProcessing ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : null}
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
