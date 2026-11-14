"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { getBookingDetail, cancelBooking, confirmReturn, approveBookingPart } from "@/actions/bookings";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DoorOpen,
  Laptop,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
  Loader2,
  MapPin,
  FileText
} from "lucide-react";

export default function BookingDetailPage() {
  const { t, locale } = useI18n();
  const dateLocale = locale === "ms" ? msLocale : enUS;
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // State pembatalan
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchDetail = async () => {
    setLoading(true);
    const data = await getBookingDetail(bookingId);
    setBooking(data);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      setCurrentProfile(p);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDetail();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C] dark:text-[#3B5BDB]" />
        <span className="ml-2 text-sm text-[#5B6472] dark:text-[#9AA3B2]">{t("common.loading")}</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-8 text-center text-xs text-[#5B6472]">
        <p>Tempahan tidak dijumpai atau anda tiada kebenaran untuk melihatnya.</p>
        <Link href="/bookings">
          <Button size="sm" variant="outline" className="mt-3 text-xs">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            {t("common.back")}
          </Button>
        </Link>
      </div>
    );
  }

  const start = new Date(booking.start_at);
  const end = new Date(booking.end_at);
  const now = Date.now();
  const hoursBeforeStart = (start.getTime() - now) / (1000 * 60 * 60);

  const isOwner = currentProfile?.id === booking.user_id;
  const isAdmin = currentProfile?.role === "admin";
  const isItAdmin = currentProfile?.role === "it_admin";

  const roomItem = booking.booking_items?.find((i: any) => i.resources?.type === "meeting_room");
  const equipmentItems = booking.booking_items?.filter((i: any) => i.resources?.type === "equipment") || [];

  const roomApproval = booking.approvals?.find((a: any) => a.part === "room");
  const equipmentApproval = booking.approvals?.find((a: any) => a.part === "equipment");

  const handleCancel = async () => {
    setActionLoading(true);
    setFeedback(null);

    const res = await cancelBooking(bookingId, cancelReason);
    if (res.success) {
      if (res.data?.direct) {
        setFeedback({ type: "success", message: t("booking.cancelDirectSuccess") });
      } else {
        setFeedback({ type: "success", message: t("booking.cancelRequestedSuccess") });
      }
      setIsCancelModalOpen(false);
      await fetchDetail();
    } else {
      setFeedback({ type: "error", message: res.error || "Gagal membatalkan tempahan" });
    }
    setActionLoading(false);
  };

  const handleConfirmReturn = async (itemId: string) => {
    setActionLoading(true);
    setFeedback(null);
    const res = await confirmReturn(itemId);
    if (res.success) {
      setFeedback({ type: "success", message: t("booking.returnConfirmedSuccess") });
      await fetchDetail();
    } else {
      setFeedback({ type: "error", message: res.error || "Ralat mengesahkan pemulangan" });
    }
    setActionLoading(false);
  };

  const getDecisionBadge = (decision: string) => {
    switch (decision) {
      case "approved":
        return <Badge variant="approved">{t("statuses.approved")}</Badge>;
      case "rejected":
        return <Badge variant="rejected">{t("statuses.rejected")}</Badge>;
      default:
        return <Badge variant="pending">{t("statuses.pending")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Bar Atas: Butang Kembali & Status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/bookings">
            <Button variant="outline" size="sm" className="h-8 text-xs">
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              {t("common.back")}
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#1B3A8C] dark:text-[#3B5BDB]">
                {booking.reference_code}
              </span>
              <Badge variant={booking.status === "approved" ? "approved" : "pending"} className="text-xs">
                {t(`statuses.${booking.status}`)}
              </Badge>
            </div>
            <h1 className="text-lg font-bold text-[#111827] dark:text-[#F2F4F8]">
              {booking.title}
            </h1>
          </div>
        </div>

        {/* Butang Batal Mengikut Peraturan 2 Jam PRD FR5 */}
        {isOwner && booking.status !== "cancelled" && booking.status !== "completed" && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsCancelModalOpen(true)}
            className="text-xs h-8"
          >
            {hoursBeforeStart > 2 ? t("booking.cancelBooking") : t("booking.cancelRequestTitle")}
          </Button>
        )}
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

      {/* Makluman Permohonan Batal jika wujud */}
      {booking.cancel_requested_at && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <p className="font-bold">Permohonan Pembatalan Sedang Diproses Pentadbir</p>
          <p className="mt-1">
            Sebab pembatalan: <span className="italic">"{booking.cancel_request_reason}"</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Kolum Kiri & Tengah: Maklumat Tarikh, Masa & Sumber */}
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Maklumat Masa & Agenda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">{t("common.date")}</p>
                    <p className="font-semibold">{format(start, "EEEE, d MMMM yyyy", { locale: dateLocale })}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">{t("common.time")}</p>
                    <p className="font-semibold">{format(start, "HH:mm")} - {format(end, "HH:mm")} (Waktu Malaysia)</p>
                  </div>
                </div>
              </div>

              {booking.purpose && (
                <div className="pt-2 border-t border-[#E2E5EC] dark:border-[#2A2F45]">
                  <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2] mb-1">{t("booking.purposeLabel")}</p>
                  <p className="text-xs bg-[#F4F5F7] p-2.5 rounded dark:bg-[#24293D]">{booking.purpose}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Senarai Sumber Ditempah */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Sumber Yang Ditempah</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {/* Bilik Mesyuarat */}
              {roomItem ? (
                <div className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-3 dark:border-[#2A2F45]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-[#1B3A8C]/10 text-[#1B3A8C] dark:bg-[#3B5BDB]/20 dark:text-[#3B5BDB]">
                      <DoorOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-[#111827] dark:text-[#F2F4F8]">{roomItem.resources?.name}</p>
                      <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                        Kapasiti: {roomItem.resources?.capacity} orang • {roomItem.resources?.location}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    1 Bilik
                  </Badge>
                </div>
              ) : (
                <p className="text-[11px] text-[#5B6472] italic">Tiada bilik ditempah (Peralatan sahaja).</p>
              )}

              {/* Peralatan IT */}
              {equipmentItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E2E5EC] dark:border-[#2A2F45]">
                  <p className="font-semibold text-[#111827] dark:text-[#F2F4F8]">Peralatan IT:</p>
                  {equipmentItems.map((item: any) => {
                    const isReturned = !!item.returned_at;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-2.5 dark:border-[#2A2F45]"
                      >
                        <div className="flex items-center gap-2">
                          <Laptop className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
                          <div>
                            <p className="font-medium text-[#111827] dark:text-[#F2F4F8]">{item.resources?.name}</p>
                            <p className="text-[10px] text-[#5B6472] dark:text-[#9AA3B2]">
                              Kuantiti: {item.quantity} unit
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isReturned ? (
                            <Badge variant="approved" className="text-[10px]">
                              {format(new Date(item.returned_at), "d/M HH:mm")} Disahkan Pulang
                            </Badge>
                          ) : (
                            <Badge variant="pending" className="text-[10px]">
                              Belum Pulang
                            </Badge>
                          )}

                          {/* Hanya IT Admin boleh sahkan pemulangan alatan (PRD FR6) */}
                          {isItAdmin && !isReturned && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleConfirmReturn(item.id)}
                              disabled={actionLoading}
                              className="h-6 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white px-2"
                            >
                              {t("booking.confirmReturn")}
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

        {/* Kolum Kanan: Panel Dual Approval Selari (PRD FR4) */}
        <div className="space-y-6 md:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
                Status Kelulusan Selari
              </CardTitle>
              <CardDescription className="text-[11px]">
                {t("booking.dualApprovalNotice")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {/* Bahagian Kelulusan Bilik (Admin RAC) */}
              {roomApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5 dark:border-[#2A2F45]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827] dark:text-[#F2F4F8]">
                      {t("booking.roomPart")}
                    </span>
                    {getDecisionBadge(roomApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                    Pelulus: Admin RAC
                  </p>
                  {roomApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {roomApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Bahagian Kelulusan Peralatan IT (IT Admin RAC) */}
              {equipmentApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5 dark:border-[#2A2F45]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827] dark:text-[#F2F4F8]">
                      {t("booking.equipmentPart")}
                    </span>
                    {getDecisionBadge(equipmentApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                    Pelulus: IT Admin RAC
                  </p>
                  {equipmentApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {equipmentApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Info Pemohon */}
              <div className="pt-2 border-t border-[#E2E5EC] text-[11px] text-[#5B6472] dark:border-[#2A2F45] dark:text-[#9AA3B2]">
                <p><span className="font-semibold">Pemohon:</span> {booking.profiles?.full_name}</p>
                <p><span className="font-semibold">Emel:</span> {booking.profiles?.email}</p>
                <p><span className="font-semibold">Jabatan:</span> {booking.profiles?.department || "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Dialog Pembatalan Tempahan */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl dark:border-[#2A2F45] dark:bg-[#1A1E2E]">
            <h3 className="text-sm font-bold text-[#111827] dark:text-[#F2F4F8]">
              {hoursBeforeStart > 2 ? t("booking.cancelBooking") : t("booking.cancelRequestTitle")}
            </h3>
            <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2] mt-1">
              {hoursBeforeStart > 2
                ? t("booking.cancelConfirm")
                : t("booking.cancelRequestDesc")}
            </p>

            <div className="mt-4 space-y-2 text-xs">
              <Label htmlFor="cancel-reason">
                {t("booking.reason")} {hoursBeforeStart <= 2 ? `(${t("common.required")})` : `(${t("common.optional")})`}
              </Label>
              <textarea
                id="cancel-reason"
                rows={3}
                placeholder="Nyatakan sebab pembatalan..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs focus:ring-1 focus:ring-[#1B3A8C] dark:border-[#2A2F45] dark:bg-[#24293D]"
              />
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCancelModalOpen(false)}
                disabled={actionLoading}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleCancel}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    {t("common.loading")}
                  </>
                ) : (
                  t("common.confirm")
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
