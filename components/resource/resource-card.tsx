"use client";

import React from "react";
import Image from "next/image";
import { useI18n } from "@/components/providers/i18n-provider";
import { getResourceImage } from "@/lib/resource-images";
import {
  localizeResourceName,
  localizeResourceLocation,
  localizeResourceFacilities,
} from "@/lib/i18n/localize-resource";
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
  const { t, locale } = useI18n();
  const isRoom = resource.type === "meeting_room";
  const imageSrc = getResourceImage(resource);
  const displayName = localizeResourceName(resource.name, locale);
  const displayLocation = localizeResourceLocation(resource.location, locale);
  const displayFacilities = localizeResourceFacilities(resource.facilities, locale);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge variant="approved" className="shadow-xs">{t("resource.activeStatus")}</Badge>;
      case "maintenance":
        return <Badge variant="pending" className="shadow-xs">{t("resource.maintenanceStatus")}</Badge>;
      case "damaged":
        return <Badge variant="rejected" className="shadow-xs">{t("resource.damagedStatus")}</Badge>;
      default:
        return <Badge variant="cancelled" className="shadow-xs">{t("resource.inactiveStatus")}</Badge>;
    }
  };

  return (
    <Card className="group flex flex-col justify-between overflow-hidden border-[#E2E5EC] bg-white transition-all hover:border-[#1B3A8C]/40 hover:shadow-md">
      <div>
        {/* Gambar Sumber 16:9 */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4F5F7] border-b border-[#E2E5EC]">
          <Image
            src={imageSrc}
            alt={displayName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute top-2.5 right-2.5">
            {getStatusBadge(resource.status)}
          </div>
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-[#1B3A8C] shadow-xs border border-[#E2E5EC]">
            {isRoom ? <DoorOpen className="h-3 w-3" /> : <Laptop className="h-3 w-3" />}
            <span>{isRoom ? t("resource.meetingRooms") : t("resource.equipments")}</span>
          </div>
        </div>

        <CardHeader className="pb-2.5 pt-3.5">
          <CardTitle className="text-sm font-bold text-[#111827] leading-snug">
            {displayName}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-2 py-0 text-xs text-[#5B6472]">
          {/* Kapasiti atau Kuantiti Unit */}
          {isRoom ? (
            <div className="flex items-center gap-1.5 font-medium text-[#111827]">
              <Users className="h-4 w-4 text-[#1B3A8C]" />
              <span>
                {t("common.capacity")}: <span className="font-bold">{resource.capacity} {t("common.people")}</span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-medium text-[#111827]">
              <Laptop className="h-4 w-4 text-[#1B3A8C]" />
              <span>
                {t("resource.totalUnits")}: <span className="font-bold">{resource.total_quantity} {t("common.units")}</span>
              </span>
            </div>
          )}

          {/* Lokasi */}
          {displayLocation && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5B6472]" />
              <span className="truncate">{displayLocation}</span>
            </div>
          )}

          {/* Kemudahan / Spesifikasi */}
          {displayFacilities && (
            <div className="flex items-start gap-1.5">
              <Wrench className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#5B6472]" />
              <span className="line-clamp-2 text-[11px]">{displayFacilities}</span>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="pt-4">
        {onSelectForBooking && resource.status === "active" && (
          <Button
            size="sm"
            onClick={() => onSelectForBooking(resource.id)}
            className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-8.5"
          >
            <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
            {t("calendar.clickToBook")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
