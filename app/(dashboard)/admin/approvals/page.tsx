"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getPendingApprovals, approveBookingPart } from "@/actions/bookings";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { CheckSquare, Check, X, Calendar, Clock, DoorOpen, Laptop, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react";

export default function AdminApprovalsPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const dateLocale = locale === "ms" ? msLocale : enUS;
  const userRole = profile?.role || "staff";

  const initialCached = getCached<any[]>("approvals");
  const [approvals, setApprovals] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  // Modal Penolakan (Sebab Wajib)
  const [rejectModal, setRejectModal] = useState<{
    bookingId: string;
    part: "room" | "equipment";
  } | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [approvingKey, setApprovingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      const data = await getPendingApprovals();
      if (!active) return;
      setCached("approvals", data);
      setApprovals(data);
      setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleApprove = async (bookingId: string, part: "room" | "equipment") => {
    const key = `${bookingId}-${part}`;
    setApprovingKey(key);
    setFeedback(null);

    // Optimistic removal for instant UI response (0ms delay)
    const prevApprovals = [...approvals];
    const updated = approvals.filter((a) => !(a.booking_id === bookingId && a.part === part));
    setApprovals(updated);
    setCached("approvals", updated);

    const res = await approveBookingPart({
      bookingId,
      part,
      decision: "approved",
    });

    if (res.success) {
      setFeedback({ type: "success", message: t("approvals.approvedSuccess") });
      invalidateCache("calendar:");
      invalidateCache("bookings:");
      getPendingApprovals().then((fresh) => {
        setCached("approvals", fresh);
        setApprovals(fresh);
      });
    } else {
      setApprovals(prevApprovals);
      setCached("approvals", prevApprovals);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setApprovingKey(null);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModal) return;

    if (!rejectNote.trim()) {
      setFeedback({ type: "error", message: t("approvals.rejectNoteLabel") });
      return;
    }

    const { bookingId, part } = rejectModal;
    const key = `${bookingId}-${part}`;
    setApprovingKey(key);
    setSubmitting(true);
    setFeedback(null);

    // Optimistic removal
    const prevApprovals = [...approvals];
    const updated = approvals.filter((a) => !(a.booking_id === bookingId && a.part === part));
    setApprovals(updated);
    setCached("approvals", updated);
    setRejectModal(null);

    const res = await approveBookingPart({
      bookingId,
      part,
      decision: "rejected",
      note: rejectNote.trim(),
    });

    if (res.success) {
      setFeedback({ type: "success", message: t("approvals.rejectedSuccess") });
      setRejectNote("");
      invalidateCache("calendar:");
      invalidateCache("bookings:");
      getPendingApprovals().then((fresh) => {
        setCached("approvals", fresh);
        setApprovals(fresh);
      });
    } else {
      setApprovals(prevApprovals);
      setCached("approvals", prevApprovals);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setSubmitting(false);
    setApprovingKey(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-[#1B3A8C]" />
          {t("approvals.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {userRole === "admin"
            ? t("common.adminBoxRoom")
            : t("common.adminBoxEquipment")}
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

      {/* Senarai Permohonan Menunggu Kelulusan */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {userRole === "admin" ? t("approvals.pendingRooms") : t("approvals.pendingEquipments")}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("common.totalPendingAction")}: {approvals.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : approvals.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5B6472]">
              {t("common.noPendingApprovals")}
            </div>
          ) : (
            <div className="space-y-4">
              {approvals.map((app) => {
                const b = app.bookings;
                if (!b) return null;

                const start = new Date(b.start_at);
                const end = new Date(b.end_at);
                const itemKey = `${b.id}-${app.part}`;
                const isCurrentItemProcessing = approvingKey === itemKey;

                return (
                  <div
                    key={app.id}
                    className="flex flex-col gap-4 rounded-lg border border-[#E2E5EC] p-4 transition-all hover:border-[#1B3A8C]/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B3A8C]">
                          {b.reference_code}
                        </span>
                        <Badge variant="pending" className="text-[10px]">
                          {app.part === "room" ? t("common.roomSection") : t("common.equipmentSection")}
                        </Badge>
                      </div>

                      <h3 className="text-sm font-bold text-[#111827]">
                        {b.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-[#5B6472]">
                        <span className="font-medium text-[#111827]">
                          {t("common.applicant")}: {b.profiles?.full_name} ({b.profiles?.department || "RAC"})
                        </span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#1B3A8C]" />
                          <span>{format(start, "d MMM yyyy", { locale: dateLocale })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{format(start, "HH:mm")} - {format(end, "HH:mm")}</span>
                        </div>
                      </div>

                      {/* Sumber berkaitan */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {b.booking_items?.map((item: any) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded bg-[#F4F5F7] px-2 py-0.5 text-[10px] text-[#111827]"
                          >
                            {item.resources?.type === "meeting_room" ? (
                              <DoorOpen className="h-3 w-3 text-[#1B3A8C]" />
                            ) : (
                              <Laptop className="h-3 w-3 text-[#1B3A8C]" />
                            )}
                            <span>{localizeResourceName(item.resources?.name, locale)}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Butang Tindakan Kelulusan Selari */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/bookings/${b.id}`}>
                        <Button variant="outline" size="sm" className="h-8 text-xs">
                          {t("common.view")}
                        </Button>
                      </Link>

                      <Button
                        size="sm"
                        onClick={() => handleApprove(b.id, app.part)}
                        disabled={submitting || isCurrentItemProcessing}
                        className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3"
                      >
                        {isCurrentItemProcessing ? (
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="mr-1 h-3.5 w-3.5" />
                        )}
                        {t("approvals.approveBtn")}
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setRejectModal({ bookingId: b.id, part: app.part })}
                        disabled={submitting || isCurrentItemProcessing}
                        className="h-8 text-xs px-3"
                      >
                        <X className="mr-1 h-3.5 w-3.5" />
                        {t("approvals.rejectBtn")}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Dialog Penolakan Permohonan (Sebab Wajib Diisi - PRD FR4.2) */}
      {rejectModal && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-red-600">
              {t("approvals.rejectModalTitle")} ({rejectModal.part === "room" ? t("common.roomSection") : t("common.equipmentSection")})
            </h3>
            <p className="text-xs text-[#5B6472] mt-1">
              {t("approvals.rejectNotePlaceholder")}
            </p>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-3 text-xs">
              <div className="space-y-1">
                <Label htmlFor="rej-note">
                  {t("approvals.rejectNoteLabel")} *
                </Label>
                <textarea
                  id="rej-note"
                  rows={3}
                  required
                  placeholder={t("approvals.rejectNotePlaceholder")}
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs focus:ring-1 focus:ring-red-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRejectModal(null)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="destructive"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("approvals.rejectBtn")
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
