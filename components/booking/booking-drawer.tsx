"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { useI18n } from "@/components/providers/i18n-provider";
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
  const { t } = useI18n();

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
    }
  }, [isOpen, initialDate, initialHour, initialResourceId]);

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
        setErrorMsg(res.error || "Gagal membuat tempahan");
      } else if (res.data) {
        setSuccessCode(res.data.referenceCode);
        if (onSuccess) onSuccess(res.data.referenceCode);
      }
    } catch (err: any) {
      setErrorMsg(t("errors.general"));
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-none transition-opacity">
      <div className="relative flex h-full w-full max-w-[460px] flex-col border-l border-[#E2E5EC] bg-white shadow-xl">
        {/* Header Drawer */}
        <div className="flex items-center justify-between border-b border-[#E2E5EC] p-4">
          <div>
            <h2 className="text-base font-bold text-[#111827]">
              {t("booking.newTitle")}
            </h2>
            <p className="text-[11px] text-[#5B6472]">
              {t("booking.newSubtitle")}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Kandungan Borang */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successCode ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="text-sm font-bold text-emerald-900">
                Tempahan Berjaya Dihantar!
              </h3>
              <p className="text-xs text-[#5B6472]">
                Nombor Rujukan Tempahan Anda:
              </p>
              <div className="inline-block rounded-md bg-[#1B3A8C] px-3 py-1.5 font-mono text-sm font-bold text-white">
                {successCode}
              </div>
              <p className="text-[11px] text-[#5B6472] mt-2">
                Permohonan telah dihantar kepada Pentadbir RAC untuk disemak dan diluluskan.
              </p>
              <Button onClick={onClose} className="w-full mt-4 bg-[#1B3A8C] hover:bg-[#142A66] text-white">
                {t("common.close")}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Tajuk Mesyuarat */}
              <div className="space-y-1.5">
                <Label htmlFor="b-title" className="text-xs font-semibold">
                  {t("booking.titleLabel")} *
                </Label>
                <Input
                  id="b-title"
                  placeholder={t("booking.titlePlaceholder")}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              {/* Tarikh & Masa */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="b-date" className="text-xs">
                    {t("booking.dateLabel")}
                  </Label>
                  <Input
                    id="b-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-start" className="text-xs">
                    {t("booking.startTimeLabel")}
                  </Label>
                  <Input
                    id="b-start"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="b-end" className="text-xs">
                    {t("booking.endTimeLabel")}
                  </Label>
                  <Input
                    id="b-end"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Pilihan Bilik Mesyuarat (0 atau 1) */}
              <div className="space-y-1.5 pt-2 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <DoorOpen className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.roomSelection")}</span>
                </div>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] bg-white p-2 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
                >
                  <option value="">{t("booking.noRoom")}</option>
                  {rooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.name} (Kapasiti: {rm.capacity} pax) - {rm.location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pilihan Peralatan IT (0 atau banyak) */}
              <div className="space-y-1.5 pt-2 border-t border-[#E2E5EC]">
                <div className="flex items-center gap-1.5 font-semibold text-[#111827]">
                  <Laptop className="h-4 w-4 text-[#1B3A8C]" />
                  <span>{t("booking.equipmentSelection")}</span>
                </div>
                <div className="space-y-2 rounded-md border border-[#E2E5EC] p-2.5">
                  {equipments.map((eq) => {
                    const isChecked = selectedEquipments.includes(eq.id);
                    return (
                      <label
                        key={eq.id}
                        className="flex cursor-pointer items-center justify-between rounded p-1.5 hover:bg-[#F4F5F7]"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleEquipment(eq.id)}
                            className="rounded border-gray-300 text-[#1B3A8C] focus:ring-[#1B3A8C]"
                          />
                          <span className="font-medium">{eq.name}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px]">
                          {eq.total_quantity} unit total
                        </Badge>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Tujuan / Agenda */}
              <div className="space-y-1.5">
                <Label htmlFor="b-purpose" className="text-xs">
                  {t("booking.purposeLabel")}
                </Label>
                <textarea
                  id="b-purpose"
                  rows={2}
                  placeholder={t("booking.purposePlaceholder")}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] p-2 text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#1B3A8C]"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white"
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
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
