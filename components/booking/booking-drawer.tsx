"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { format } from "date-fns";
import { useI18n } from "@/components/providers/i18n-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
  localizeResourceFacilities,
} from "@/lib/i18n/localize-resource";
import { createBooking } from "@/actions/bookings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Calendar, Clock, DoorOpen, Laptop, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface BookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resources: any[];
  initialDate?: Date;
  initialHour?: number;
  initialResourceId?: string;
  onSuccess?: (refCode: string) => void;
}

export function BookingDrawer({
  isOpen,
  onClose,
  resources,
  initialDate = new Date(),
  initialHour = 9,
  initialResourceId,
  onSuccess,
}: BookingDrawerProps) {
  const { t, locale } = useI18n();
  const bodyRef = useRef<HTMLDivElement>(null);

  const rooms = resources.filter((r) => r.type === "meeting_room" && r.status === "active");
  const equipments = resources.filter((r) => r.type === "equipment" && r.status === "active");

  const formattedDate = format(initialDate, "yyyy-MM-dd");
  const startHourStr = `${initialHour.toString().padStart(2, "0")}:00`;
  const endHourStr = `${(initialHour + 1).toString().padStart(2, "0")}:00`;

  const [title, setTitle] = useState("");
  const [purpose, setPurpose] = useState("");
  const [date, setDate] = useState(formattedDate);
  const [startTime, setStartTime] = useState(startHourStr);
  const [endTime, setEndTime] = useState(endHourStr);

  // Bilik pilihan (0 atau 1)
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialResourceId && rooms.some((r) => r.id === initialResourceId)
      ? initialResourceId
      : ""
  );

  // Peralatan pilihan (0 atau banyak)
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>(
    initialResourceId && equipments.some((e) => e.id === initialResourceId)
      ? [initialResourceId]
      : []
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  // Selaraskan state setiap kali drawer dibuka atau slot/tarikh/sumber berubah
  useEffect(() => {
    if (isOpen) {
      const formatted = format(initialDate, "yyyy-MM-dd");
      const sHourStr = `${initialHour.toString().padStart(2, "0")}:00`;
      const nextHour = Math.min(initialHour + 1, 18);
      const eHourStr = `${nextHour.toString().padStart(2, "0")}:00`;

      setDate(formatted);
      setStartTime(sHourStr);
      setEndTime(eHourStr);

      if (initialResourceId && rooms.some((r) => r.id === initialResourceId)) {
        setSelectedRoomId(initialResourceId);
        setSelectedEquipments([]);
      } else if (initialResourceId && equipments.some((e) => e.id === initialResourceId)) {
        setSelectedRoomId("");
        setSelectedEquipments([initialResourceId]);
      } else {
        setSelectedRoomId("");
        setSelectedEquipments([]);
      }

      setTitle("");
      setPurpose("");
      setErrorMsg(null);
      setSuccessCode(null);

      // Pastikan posisi scroll sentiasa bermula di paling atas supaya Tajuk & Tarikh tidak tersembunyi
      requestAnimationFrame(() => {
        if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
        }
      });
    }
  }, [isOpen, initialDate, initialHour, initialResourceId]);

  // Tutup modal dengan kekunci Escape dan kunci scroll latar belakang
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const toggleEquipment = (id: string) => {
    setSelectedEquipments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessCode(null);

    if (!selectedRoomId && selectedEquipments.length === 0) {
      setErrorMsg(t("booking.selectAtLeastOne"));
      return;
    }

    const startIso = new Date(`${date}T${startTime}:00`).toISOString();
    const endIso = new Date(`${date}T${endTime}:00`).toISOString();

    setLoading(true);

    try {
      const res = await createBooking({
        title,
        purpose,
        startAt: startIso,
        endAt: endIso,
        roomId: selectedRoomId || null,
        equipments: selectedEquipments.map((eqId) => ({
          resourceId: eqId,
          quantity: 1,
        })),
      });

      if (!res.success) {
        setErrorMsg(res.error || t("errors.general"));
      } else if (res.data) {
        setSuccessCode(res.data.referenceCode);
        if (onSuccess) onSuccess(res.data.referenceCode);
      }
    } catch (err: any) {
      setErrorMsg(t("errors.general"));
    }

    setLoading(false);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative flex w-full max-w-[620px] max-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-xl border border-[#E2E5EC] bg-white shadow-2xl">
        {/* Header Modal */}
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#E2E5EC] bg-white px-5 py-3.5">
          <div>
            <h2 id="booking-modal-title" className="text-base font-bold text-[#111827]">
              {t("booking.newTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6472]">
              {t("booking.newSubtitle")}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={loading}
            aria-label={t("common.close")}
            className="h-8 w-8 shrink-0 rounded-md text-[#5B6472] hover:bg-[#F4F5F7] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Kandungan Borang */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3.5 text-xs">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successCode ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-sm font-bold text-emerald-900">
                {t("booking.successSubmittedTitle")}
              </h3>
              <p className="text-xs text-[#5B6472]">
                {t("booking.refNo")}:
              </p>
              <div className="inline-block rounded-md bg-[#1B3A8C] px-3.5 py-1.5 font-mono text-sm font-bold text-white">
                {successCode}
              </div>
              <p className="text-xs text-[#5B6472] mt-2">
                {t("booking.successSubmittedDesc")}
              </p>
              <Button onClick={onClose} className="w-full mt-4 bg-[#1B3A8C] hover:bg-[#142A66] text-white">
                {t("common.close")}
              </Button>
            </div>
          ) : (
            <form id="booking-modal-form" onSubmit={handleSubmit} className="space-y-3.5">
              {/* Tajuk Mesyuarat */}
              <div className="space-y-1">
                <Label htmlFor="b-title" className="text-xs font-semibold text-[#111827]">
                  {t("booking.titleLabel")} <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="b-title"
                  placeholder={t("booking.titlePlaceholder")}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>

              {/* Tarikh & Masa */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="b-date" className="text-xs font-semibold text-[#111827]">
                    {t("booking.dateLabel")}
                  </Label>
                  <Input
                    id="b-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-start" className="text-xs font-semibold text-[#111827]">
                    {t("booking.startTimeLabel")}
                  </Label>
                  <Input
                    id="b-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-end" className="text-xs font-semibold text-[#111827]">
                    {t("booking.endTimeLabel")}
                  </Label>
                  <Input
                    id="b-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              {/* Pilihan Bilik Mesyuarat (0 atau 1) */}
              <div className="space-y-1.5 pt-2.5 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <DoorOpen className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.roomSelection")}</span>
                </div>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#E2E5EC] bg-white px-3 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]"
                >
                  <option value="">{t("booking.noRoom")}</option>
                  {rooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {localizeResourceName(rm.name, locale)} ({t("common.capacity")}: {rm.capacity} {t("common.people")}) - {localizeResourceLocation(rm.location, locale)}
                    </option>
                  ))}
                </select>
                {selectedRoomId && (() => {
                  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
                  if (!selectedRoom) return null;
                  const roomTitle = localizeResourceName(selectedRoom.name, locale);
                  return (
                    <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7]/60 p-2">
                      <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-white">
                        <Image
                          src={getResourceImage(selectedRoom)}
                          alt={roomTitle}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 text-[11px]">
                        <p className="font-bold text-[#111827] truncate">{roomTitle}</p>
                        <p className="text-[#5B6472] truncate">
                          {selectedRoom.capacity} {t("common.people")} • {localizeResourceLocation(selectedRoom.location, locale)}
                        </p>
                        {selectedRoom.facilities && (
                          <p className="text-[10px] text-[#5B6472] truncate">
                            {localizeResourceFacilities(selectedRoom.facilities, locale)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Pilihan Peralatan IT (0 atau banyak - Grid 2 Kolum supaya padat & kemas) */}
              <div className="space-y-1.5 pt-2.5 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <Laptop className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.equipmentSelection")}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-lg border border-[#E2E5EC] bg-[#F4F5F7]/40 p-2">
                  {equipments.length === 0 ? (
                    <p className="col-span-full py-2 text-center text-xs text-[#5B6472]">
                      {t("booking.noEquipmentsAvailable")}
                    </p>
                  ) : (
                    equipments.map((eq) => {
                      const isChecked = selectedEquipments.includes(eq.id);
                      const eqTitle = localizeResourceName(eq.name, locale);
                      return (
                        <label
                          key={eq.id}
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 transition-colors ${
                            isChecked
                              ? "border-[#1B3A8C]/40 bg-blue-50/70"
                              : "border-transparent bg-white hover:bg-[#F4F5F7]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleEquipment(eq.id)}
                              className="h-3.5 w-3.5 shrink-0 rounded border-gray-300 text-[#1B3A8C] focus:ring-[#1B3A8C]"
                            />
                            <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-[#F4F5F7]">
                              <Image
                                src={getResourceImage(eq)}
                                alt={eqTitle}
                                fill
                                sizes="28px"
                                className="object-cover"
                              />
                            </div>
                            <span className="truncate font-medium text-[#111827]">{eqTitle}</span>
                          </div>
                          <Badge variant="outline" className="shrink-0 bg-white text-[10px] font-medium text-[#5B6472]">
                            {eq.total_quantity} {t("common.units")}
                          </Badge>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Tujuan / Agenda */}
              <div className="space-y-1">
                <Label htmlFor="b-purpose" className="text-xs font-semibold text-[#111827]">
                  {t("booking.purposeLabel")}
                </Label>
                <textarea
                  id="b-purpose"
                  rows={2}
                  placeholder={t("booking.purposePlaceholder")}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer Tetap (Tidak Terpotong) */}
        {!successCode && (
          <div className="shrink-0 flex items-center justify-end gap-2.5 border-t border-[#E2E5EC] bg-white px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="h-9 px-4 text-xs"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              form="booking-modal-form"
              disabled={loading}
              className="h-9 flex-1 sm:flex-none sm:min-w-[200px] bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("booking.checkingOverlap")}
                </>
              ) : (
                t("booking.submitBooking")
              )}
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
