"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useI18n } from "@/components/providers/i18n-provider";
import { useCurrentUser } from "@/components/providers/user-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
} from "@/lib/i18n/localize-resource";
import { listResources, createResource, updateResource, deleteResource, type ResourceInput } from "@/actions/resources";
import { getCached, setCached } from "@/lib/client-cache";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Settings2, Plus, Edit2, Trash2, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";

export default function AdminResourcesPage() {
  const { t, locale } = useI18n();
  const { profile } = useCurrentUser();
  const userRole = profile?.role || "staff";

  const initialCached = getCached<any[]>("resources");
  const [resources, setResources] = useState<any[]>(initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);

  // Modal dialog states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [type, setType] = useState<"meeting_room" | "equipment">(
    userRole === "it_admin" ? "equipment" : "meeting_room"
  );
  const [capacity, setCapacity] = useState<number>(10);
  const [totalQuantity, setTotalQuantity] = useState<number>(1);
  const [location, setLocation] = useState("");
  const [facilities, setFacilities] = useState("");
  const [status, setStatus] = useState<"active" | "maintenance" | "damaged" | "inactive">("active");

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchResources = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await listResources();
    setCached("resources", data);
    setResources(data);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    if (userRole === "it_admin") setType("equipment");
    fetchResources(Boolean(initialCached));
  }, [userRole]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName("");
    setType(userRole === "it_admin" ? "equipment" : "meeting_room");
    setCapacity(10);
    setTotalQuantity(1);
    setLocation("");
    setFacilities("");
    setStatus("active");
    setIsModalOpen(true);
    setFeedback(null);
  };

  const handleOpenEdit = (r: any) => {
    setEditingId(r.id);
    setName(r.name);
    setType(r.type);
    setCapacity(r.capacity || 1);
    setTotalQuantity(r.total_quantity || 1);
    setLocation(r.location || "");
    setFacilities(r.facilities || "");
    setStatus(r.status || "active");
    setIsModalOpen(true);
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload: ResourceInput = {
      name,
      type,
      capacity: type === "meeting_room" ? Number(capacity) : null,
      total_quantity: type === "equipment" ? Number(totalQuantity) : 1,
      location,
      facilities,
      status,
    };

    let res;
    if (editingId) {
      res = await updateResource(editingId, payload);
    } else {
      res = await createResource(payload);
    }

    if (res.success) {
      setFeedback({ type: "success", message: editingId ? t("profile.updateSuccess") : t("common.success") });
      if (editingId) {
        setResources((prev) =>
          prev.map((r) => (r.id === editingId ? { ...r, ...payload } : r))
        );
      }
      setIsModalOpen(false);
      fetchResources(true);
    } else {
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("resource.deleteConfirm"))) return;
    setFeedback(null);
    const prev = [...resources];
    setResources((list) =>
      list.map((r) => (r.id === id ? { ...r, status: "inactive" } : r))
    );
    const res = await deleteResource(id);
    if (res.success) {
      setFeedback({ type: "success", message: t("common.success") });
      fetchResources(true);
    } else {
      setResources(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
  };

  // Tapis senarai sumber mengikut hak peranan:
  // Admin RAC urus bilik mesyuarat, IT Admin urus peralatan IT
  const displayedResources = resources.filter((r) => {
    if (userRole === "admin") return r.type === "meeting_room";
    if (userRole === "it_admin") return r.type === "equipment";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-[#1B3A8C]" />
            {t("nav.adminResources")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {userRole === "admin"
              ? (locale === "ms" ? "Pengurusan 10 Bilik Mesyuarat RAC (Kapasiti, Aras, Kemudahan)" : "Management of 10 RAC Meeting Rooms (Capacity, Level, Facilities)")
              : (locale === "ms" ? "Pengurusan Peralatan IT RAC (Kuantiti, Status, Penyelenggaraan)" : "Management of RAC IT Equipment (Quantity, Status, Maintenance)")}
          </p>
        </div>

        <Button onClick={handleOpenAdd} className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
          <Plus className="mr-1.5 h-4 w-4" />
          {userRole === "admin" ? t("resource.addRoom") : t("resource.addEquipment")}
        </Button>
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

      {/* Jadual Pengurusan Sumber (Table, bukan grid kad - selaras DESIGN_SYSTEM.md) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {locale === "ms" ? "Senarai Sumber" : "Resource List"} ({userRole === "admin" ? t("resource.meetingRooms") : t("resource.equipments")})
          </CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah rekod" : "Total records"}: {displayedResources.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
            </div>
          ) : displayedResources.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#5B6472]">
              {locale === "ms" ? "Tiada sumber didaftarkan." : "No resources registered."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-[#E2E5EC] bg-[#F4F5F7] font-semibold text-[#5B6472]">
                  <tr>
                    <th className="px-4 py-3">{t("common.details")}</th>
                    <th className="px-4 py-3">{t("resource.filterByType")}</th>
                    <th className="px-4 py-3">{t("common.capacity")} / {t("common.quantity")}</th>
                    <th className="px-4 py-3">{t("common.location")}</th>
                    <th className="px-4 py-3">{t("common.status")}</th>
                    <th className="px-4 py-3 text-right">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EC]">
                  {displayedResources.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F4F5F7]/50">
                      <td className="px-4 py-3 font-semibold text-[#111827]">
                        <div className="flex items-center gap-2.5">
                          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded border border-[#E2E5EC] bg-[#F4F5F7]">
                            <Image
                              src={getResourceImage(r)}
                              alt={localizeResourceName(r.name, locale)}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <span>{localizeResourceName(r.name, locale)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#5B6472]">
                        {r.type === "meeting_room" ? t("resource.meetingRooms") : t("resource.equipments")}
                      </td>
                      <td className="px-4 py-3 text-[#111827]">
                        {r.type === "meeting_room" ? `${r.capacity} ${t("common.people")}` : `${r.total_quantity} ${t("common.units")}`}
                      </td>
                      <td className="px-4 py-3 text-[#5B6472]">
                        {localizeResourceLocation(r.location, locale) || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            r.status === "active"
                              ? "approved"
                              : r.status === "maintenance"
                              ? "pending"
                              : "rejected"
                          }
                          className="text-[10px]"
                        >
                          {r.status === "active"
                            ? t("resource.activeStatus")
                            : r.status === "maintenance"
                            ? t("resource.maintenanceStatus")
                            : t("resource.damagedStatus")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(r)}
                            className="h-7 w-7 text-[#1B3A8C]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(r.id)}
                            className="h-7 w-7 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Borang Tambah / Edit Sumber */}
      {isModalOpen && (
        <div className="!mt-0 fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E5EC] bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EC]">
              <h3 className="text-sm font-bold text-[#111827]">
                {editingId ? t("resource.editResource") : userRole === "admin" ? t("resource.addRoom") : t("resource.addEquipment")}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="h-7 w-7">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-4 text-xs">
              <div className="space-y-1">
                <Label htmlFor="res-name" className="text-xs">
                  {type === "meeting_room" ? t("resource.roomName") : t("resource.equipmentName")} *
                </Label>
                <Input
                  id="res-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              {type === "meeting_room" ? (
                <div className="space-y-1">
                  <Label htmlFor="res-cap" className="text-xs">
                    {t("resource.roomCapacity")} (Orang) *
                  </Label>
                  <Input
                    id="res-cap"
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    required
                    className="text-xs"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label htmlFor="res-qty" className="text-xs">
                    {t("resource.totalUnits")} *
                  </Label>
                  <Input
                    id="res-qty"
                    type="number"
                    min={1}
                    value={totalQuantity}
                    onChange={(e) => setTotalQuantity(Number(e.target.value))}
                    required
                    className="text-xs"
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="res-loc" className="text-xs">
                  {t("common.location")}
                </Label>
                <Input
                  id="res-loc"
                  placeholder={locale === "ms" ? "Contoh: Aras 2, Sayap Barat" : "Example: Level 2, West Wing"}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="res-fac" className="text-xs">
                  {t("common.facilities")}
                </Label>
                <Input
                  id="res-fac"
                  placeholder={locale === "ms" ? "Contoh: Whiteboard, Smart TV, Polycom" : "Example: Whiteboard, Smart TV, Polycom"}
                  value={facilities}
                  onChange={(e) => setFacilities(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">{t("common.status")}</Label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="w-full rounded-md border border-[#E2E5EC] bg-white p-2 text-xs text-[#111827]"
                >
                  <option value="active">{t("resource.activeStatus")}</option>
                  <option value="maintenance">{t("resource.maintenanceStatus")}</option>
                  <option value="damaged">{t("resource.damagedStatus")}</option>
                  <option value="inactive">{t("resource.inactiveStatus")}</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E5EC]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-[#1B3A8C] hover:bg-[#142A66] text-white"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("common.save")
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
