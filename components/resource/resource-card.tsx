"use client";

import React from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoorOpen, Laptop, Users, MapPin, Wrench, CalendarPlus } from "lucide-react";

interface ResourceCardProps {
  resource: {
    id: string;
    name: string;
    type: "meeting_room" | "equipment";
    capacity?: number | null;
    location?: string | null;
    facilities?: string | null;
    total_quantity?: number;
    status: string;
  };
  onSelectForBooking?: (resourceId: string) => void;
}

export function ResourceCard({ resource, onSelectForBooking }: ResourceCardProps) {
  const { t } = useI18n();
  const isRoom = resource.type === "meeting_room";

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="approved">{t("resource.activeStatus")}</Badge>;
      case "maintenance":
        return <Badge variant="pending">{t("resource.maintenanceStatus")}</Badge>;
      case "damaged":
        return <Badge variant="rejected">{t("resource.damagedStatus")}</Badge>;
      default:
        return <Badge variant="cancelled">{t("resource.inactiveStatus")}</Badge>;
    }
  };

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#1B3A8C]/10 text-[#1B3A8C] dark:bg-[#3B5BDB]/20 dark:text-[#3B5BDB]">
              {isRoom ? <DoorOpen className="h-5 w-5" /> : <Laptop className="h-5 w-5" />}
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">{resource.name}</CardTitle>
              <span className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                {isRoom ? t("resource.meetingRooms") : t("resource.equipments")}
              </span>
            </div>
          </div>
          {getStatusBadge(resource.status)}
        </div>
      </CardHeader>

      <CardContent className="space-y-2 py-0 text-xs text-[#5B6472] dark:text-[#9AA3B2]">
        {/* Kapasiti atau Kuantiti Unit */}
        {isRoom ? (
          <div className="flex items-center gap-1.5 font-medium text-[#111827] dark:text-[#F2F4F8]">
            <Users className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
            <span>
              {t("common.capacity")}: <span className="font-bold">{resource.capacity} {t("resource.roomCapacity")}</span>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 font-medium text-[#111827] dark:text-[#F2F4F8]">
            <Laptop className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
            <span>
              {t("resource.totalUnits")}: <span className="font-bold">{resource.total_quantity} unit</span>
            </span>
          </div>
        )}

        {/* Lokasi */}
        {resource.location && (
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{resource.location}</span>
          </div>
        )}

        {/* Kemudahan / Spesifikasi */}
        {resource.facilities && (
          <div className="flex items-start gap-1.5">
            <Wrench className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span className="line-clamp-2 text-[11px]">{resource.facilities}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-4">
        {onSelectForBooking && resource.status === "active" && (
          <Button
            size="sm"
            onClick={() => onSelectForBooking(resource.id)}
            className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-8"
          >
            <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
            {t("calendar.clickToBook")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
