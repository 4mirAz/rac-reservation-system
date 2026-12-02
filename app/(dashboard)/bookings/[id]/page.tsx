"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ms as msLocale, enUS } from "date-fns/locale";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getBookingDetail, cancelBooking, confirmReturn } from "@/actions/bookings";
import { getCached, setCached, invalidateCache } from "@/lib/client-cache";
import { localizeResourceName, localizeResourceLocation } from "@/lib/i18n/localize-resource";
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
  const { profile: currentProfile } = useCurrentUser();
  const dateLocale = locale === "ms" ? msLocale : enUS;
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const initialCached = getCached<any>(`booking:${bookingId}`);
  const [booking, setBooking] = useState<any>(initialCached ?? null);
  const [loading, setLoading] = useState(!initialCached);

  // State pembatalan
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchDetail = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await getBookingDetail(bookingId);
    if (data) setCached(`booking:${bookingId}`, data);
    setBooking(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchDetail(Boolean(initialCached));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="p-8 text-center text-xs text-[#5B6472]">
        <p>{locale === "ms" ? "Tempahan tidak dijumpai atau anda tiada kebenaran untuk melihatnya." : "Reservation not found or access denied."}</p>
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
        setBooking((prev: any) => (prev ? { ...prev, status: "cancelled" } : prev));
      } else {
        setFeedback({ type: "success", message: t("booking.cancelRequestedSuccess") });
        setBooking((prev: any) =>
          prev
            ? { ...prev, cancel_requested_at: new Date().toISOString(), cancel_request_reason: cancelReason }
            : prev
        );
      }
      setIsCancelModalOpen(false);
      invalidateCache("bookings:");
      invalidateCache("calendar:");
      invalidateCache("approvals");
      fetchDetail(true);
    } else {
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setActionLoading(false);
  };

  const handleConfirmReturn = async (itemId: string) => {
    setActionLoading(true);
    setFeedback(null);
    const prevBooking = booking;
    setBooking((prev: any) =>
      prev
        ? {
            ...prev,
            booking_items: prev.booking_items?.map((item: any) =>
              item.id === itemId ? { ...item, returned_at: new Date().toISOString() } : item
            ),
          }
        : prev
    );
    const res = await confirmReturn(itemId);
    if (res.success) {
      setFeedback({ type: "success", message: t("booking.returnConfirmedSuccess") });
      invalidateCache("bookings:");
      fetchDetail(true);
    } else {
      setBooking(prevBooking);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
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
              <span className="font-mono text-sm font-bold text-[#1B3A8C]">
                {booking.reference_code}
              </span>
              <Badge variant={booking.status === "approved" ? "approved" : "pending"} className="text-xs">
                {t(`statuses.${booking.status}`)}
              </Badge>
            </div>
            <h1 className="text-lg font-bold text-[#111827]">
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

      {/* Makluman Permohonan Batal jika wujud */}
      {booking.cancel_requested_at && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
          <p className="font-bold">{t("common.cancelProcessingNotice")}</p>
          <p className="mt-1">
            {t("common.cancelReasonLabel")}: <span className="italic">"{booking.cancel_request_reason}"</span>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Kolum Kiri & Tengah: Maklumat Tarikh, Masa & Sumber */}
        <div className="space-y-6 md:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{t("common.timeAndAgenda")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#1B3A8C]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472]">{t("common.date")}</p>
                    <p className="font-semibold">{format(start, "EEEE, d MMMM yyyy", { locale: dateLocale })}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#1B3A8C]" />
                  <div>
                    <p className="text-[11px] text-[#5B6472]">{t("common.time")}</p>
                    <p className="font-semibold">{format(start, "HH:mm")} - {format(end, "HH:mm")} {t("common.malaysiaTime")}</p>
                  </div>
                </div>
              </div>

              {booking.purpose && (
                <div className="pt-2 border-t border-[#E2E5EC]">
                  <p className="text-[11px] text-[#5B6472] mb-1">{t("booking.purposeLabel")}</p>
                  <p className="text-xs bg-[#F4F5F7] p-2.5 rounded">{booking.purpose}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Senarai Sumber Ditempah */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">{t("common.bookedResources")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {/* Bilik Mesyuarat */}
              {roomItem ? (
                <div className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-[#1B3A8C]/10 text-[#1B3A8C]">
                      <DoorOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-[#111827]">{localizeResourceName(roomItem.resources?.name, locale)}</p>
                      <p className="text-[11px] text-[#5B6472]">
                        {t("common.capacity")}: {roomItem.resources?.capacity} {t("common.people")} • {localizeResourceLocation(roomItem.resources?.location, locale)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    1 {t("resource.meetingRooms")}
                  </Badge>
                </div>
              ) : (
                <p className="text-[11px] text-[#5B6472] italic">{t("booking.noRoom")}</p>
              )}

              {/* Peralatan IT */}
              {equipmentItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E2E5EC]">
                  <p className="font-semibold text-[#111827]">{t("resource.equipments")}:</p>
                  {equipmentItems.map((item: any) => {
                    const isReturned = !!item.returned_at;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-[#E2E5EC] p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <Laptop className="h-4 w-4 text-[#1B3A8C]" />
                          <div>
                            <p className="font-medium text-[#111827]">{localizeResourceName(item.resources?.name, locale)}</p>
                            <p className="text-[10px] text-[#5B6472]">
                              {t("common.quantity")}: {item.quantity} {t("common.units")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isReturned ? (
                            <Badge variant="approved" className="text-[10px]">
                              {format(new Date(item.returned_at), "d/M HH:mm")} {locale === "ms" ? "Disahkan Pulang" : "Return Confirmed"}
                            </Badge>
                          ) : (
                            <Badge variant="pending" className="text-[10px]">
                              {locale === "ms" ? "Belum Pulang" : "Not Returned"}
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
                              {actionLoading ? (
                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                              ) : null}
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
                <ShieldCheck className="h-4 w-4 text-[#1B3A8C]" />
                {locale === "ms" ? "Status Kelulusan Selari" : "Parallel Approval Status"}
              </CardTitle>
              <CardDescription className="text-[11px]">
                {t("booking.dualApprovalNotice")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {/* Bahagian Kelulusan Bilik (Admin RAC) */}
              {roomApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827]">
                      {t("booking.roomPart")}
                    </span>
                    {getDecisionBadge(roomApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472]">
                    {t("booking.approver")}: {t("roles.admin")}
                  </p>
                  {roomApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {roomApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Bahagian Kelulusan Peralatan IT (IT Admin RAC) */}
              {equipmentApproval && (
                <div className="rounded-md border border-[#E2E5EC] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#111827]">
                      {t("booking.equipmentPart")}
                    </span>
                    {getDecisionBadge(equipmentApproval.decision)}
                  </div>
                  <p className="text-[11px] text-[#5B6472]">
                    {t("booking.approver")}: {t("roles.it_admin")}
                  </p>
                  {equipmentApproval.note && (
                    <div className="text-[11px] bg-red-50 text-red-900 p-2 rounded border border-red-200">
                      <span className="font-semibold">{t("booking.rejectReason")}:</span> {equipmentApproval.note}
                    </div>
                  )}
                </div>
              )}

              {/* Info Pemohon */}
              <div className="pt-2 border-t border-[#E2E5EC] text-[11px] text-[#5B6472]">
                <p><span className="font-semibold">{t("common.applicant")}:</span> {booking.profiles?.full_name}</p>
                <p><span className="font-semibold">{t("adminUsers.email")}:</span> {booking.profiles?.email}</p>
                <p><span className="font-semibold">{t("adminUsers.dept")}:</span> {booking.profiles?.department || "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Dialog Pembatalan Tempahan */}
      {isCancelModalOpen && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <h3 className="text-sm font-bold text-[#111827]">
              {hoursBeforeStart > 2 ? t("booking.cancelBooking") : t("booking.cancelRequestTitle")}
            </h3>
            <p className="text-xs text-[#5B6472] mt-1">
              {hoursBeforeStart > 2
                ? t("booking.cancelConfirm")
                : t("booking.cancelRequestDesc")}
            </p>

            <div className="mt-4 space-y-2 text-xs">
              <Label htmlFor="cancel-reason">
                {t("common.reason")} {hoursBeforeStart <= 2 ? `(${t("common.required")})` : `(${t("common.optional")})`}
              </Label>
              <textarea
                id="cancel-reason"
                rows={3}
                placeholder={locale === "ms" ? "Nyatakan sebab pembatalan..." : "State the reason for cancellation..."}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs focus:ring-1 focus:ring-[#1B3A8C]"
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
