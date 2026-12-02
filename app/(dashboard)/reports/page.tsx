"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { getReport, exportReportCSV, type ReportData } from "@/actions/reports";
import { getCached, setCached } from "@/lib/client-cache";
import { localizeResourceName } from "@/lib/i18n/localize-resource";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileBarChart2, Download, ShieldAlert, CheckCircle2, Clock, XCircle, TrendingUp, Loader2 } from "lucide-react";

export default function ReportsPage() {
  const { t, locale } = useI18n();

  const initialCached = getCached<ReportData>("reports");
  const [data, setData] = useState<ReportData | null>(initialCached ?? null);
  const [loading, setLoading] = useState(!initialCached);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await getReport();
      if (!active) return;
      setCached("reports", res);
      setData(res);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const csvContent = await exportReportCSV();
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Laporan_Tempahan_RAC_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error("Gagal eksport CSV:", e);
    }
    setExporting(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
        <span className="ml-2 text-sm text-[#5B6472]">{t("common.loading")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
            <FileBarChart2 className="h-5 w-5 text-[#1B3A8C]" />
            {t("reports.title")}
          </h1>
          <p className="text-xs text-[#5B6472]">
            {t("reports.subtitle")}
          </p>
        </div>

        <Button
          onClick={handleExport}
          disabled={exporting}
          className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9"
        >
          {exporting ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="mr-1.5 h-3.5 w-3.5" />
          )}
          {t("reports.exportCSV")}
        </Button>
      </div>

      {/* 4 Kad Metrik Utama (PRD Seksyen 11) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Jumlah Tempahan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.totalBookings")}</span>
            <TrendingUp className="h-4 w-4 text-[#1B3A8C]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.totalBookings || 0}
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.overallBookings")}</p>
        </Card>

        {/* Kadar Double-Booking (Patut 0% selepas sistem dibina) */}
        <Card className="p-4 border-emerald-300">
          <div className="flex items-center justify-between text-xs text-emerald-800">
            <span>{t("reports.doubleBookingRate")}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {data?.doubleBookingCount || 0}%
          </p>
          <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">
            {t("reports.targetZero")}
          </p>
        </Card>

        {/* Purata Masa Kelulusan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.avgApprovalTime")}</span>
            <Clock className="h-4 w-4 text-[#F5A800]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.avgApprovalHours || 0} <span className="text-sm font-normal text-[#5B6472]">{t("common.hours")}</span>
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.fromRequestToDecision")}</p>
        </Card>

        {/* Kadar Pembatalan */}
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472]">
            <span>{t("reports.cancellationRate")}</span>
            <XCircle className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {data?.cancelRate || 0}%
          </p>
          <p className="text-[11px] text-[#5B6472] mt-0.5">{t("common.cancelAndRequestCancel")}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Sumber Paling Kerap Digunakan */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("reports.mostUsedTitle")}</CardTitle>
            <CardDescription className="text-xs">
              {t("reports.mostUsedDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(!data?.mostUsedResources || data.mostUsedResources.length === 0) ? (
              <p className="p-6 text-center text-xs text-[#5B6472]">{t("reports.noUsageData")}</p>
            ) : (
              <div className="space-y-3 text-xs">
                {data.mostUsedResources.map((res, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#E2E5EC] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B3A8C] text-[10px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-[#111827]">{localizeResourceName(res.resourceName, locale)}</span>
                    </div>
                    <Badge variant="outline">{res.count} {t("common.bookings")}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ringkasan Bulanan */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t("reports.monthlyTrend")}</CardTitle>
            <CardDescription className="text-xs">
              {t("reports.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {(!data?.bookingsByMonth || data.bookingsByMonth.length === 0) ? (
              <p className="p-6 text-center text-xs text-[#5B6472]">{t("reports.noUsageData")}</p>
            ) : (
              <div className="space-y-3 text-xs">
                {data.bookingsByMonth.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-[#E2E5EC] pb-2">
                    <span className="font-mono font-medium">{m.month}</span>
                    <span className="font-bold text-[#1B3A8C]">{m.count} {t("common.bookings")}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
