import React from "react";
import Link from "next/link";
import { getCurrentProfile } from "@/actions/auth";
import { listResources } from "@/actions/resources";
import { getMyBookings, getPendingApprovals } from "@/actions/bookings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, BookmarkCheck, Clock, Layers, ArrowRight, ShieldCheck } from "lucide-react";

export default async function DashboardHomePage() {
  const profile = await getCurrentProfile();
  const resources = await listResources();
  const myBookings = await getMyBookings();
  const pendingApprovals = (profile?.role === "admin" || profile?.role === "it_admin")
    ? await getPendingApprovals()
    : [];

  const roomsCount = resources.filter((r) => r.type === "meeting_room" && r.status === "active").length;
  const equipmentUnitsCount = resources
    .filter((r) => r.type === "equipment" && r.status === "active")
    .reduce((acc, curr) => acc + (curr.total_quantity || 1), 0);

  const pendingCount = myBookings.filter((b) => b.status === "pending" || b.status === "partially_approved").length;

  return (
    <div className="space-y-6">
      {/* Header Dashboard */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F2F4F8]">
          Papan Pemuka RAC
        </h1>
        <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">
          Selamat kembali, <span className="font-semibold text-[#111827] dark:text-[#F2F4F8]">{profile?.full_name || "Staf RAC"}</span>.
        </p>
      </div>

      {/* Grid Kad Metrik (PRD 4 kad nombor ringkas atas) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9AA3B2]">
            <span>Tempahan Saya</span>
            <BookmarkCheck className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827] dark:text-[#F2F4F8]">
            {myBookings.length}
          </p>
          <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2] mt-0.5">Jumlah rekod peribadi</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9AA3B2]">
            <span>Menunggu Kelulusan</span>
            <Clock className="h-4 w-4 text-[#F5A800]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827] dark:text-[#F2F4F8]">
            {(profile?.role === "admin" || profile?.role === "it_admin") ? pendingApprovals.length : pendingCount}
          </p>
          <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2] mt-0.5">
            {(profile?.role === "admin" || profile?.role === "it_admin") ? "Tindakan pegawai" : "Permohonan anda"}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9AA3B2]">
            <span>Bilik Mesyuarat Aktif</span>
            <CalendarDays className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827] dark:text-[#F2F4F8]">
            {roomsCount}
          </p>
          <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2] mt-0.5">BM-01 hingga BM-10</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-[#5B6472] dark:text-[#9AA3B2]">
            <span>Peralatan IT Tersedia</span>
            <Layers className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827] dark:text-[#F2F4F8]">
            {equipmentUnitsCount}
          </p>
          <p className="text-[11px] text-[#5B6472] dark:text-[#9AA3B2] mt-0.5">Unit peralatan didaftar</p>
        </Card>
      </div>

      {/* Akses Pantas ke Kalendar & Queue Pentadbir */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Kad Utama: Kalendar Week */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">
                Ketersediaan Kalendar Sumber
              </CardTitle>
              <CardDescription className="text-xs">
                Halaman utama tempahan: Semak slot Free / Busy secara langsung.
              </CardDescription>
            </div>
            <Link href="/calendar">
              <Button size="sm" variant="outline" className="text-xs h-8">
                Buka Kalendar
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-[#E2E5EC] bg-white p-6 text-center dark:border-[#2A2F45] dark:bg-[#1A1E2E]">
              <CalendarDays className="mx-auto h-8 w-8 text-[#1B3A8C] dark:text-[#3B5BDB] mb-2" />
              <p className="text-sm font-semibold text-[#111827] dark:text-[#F2F4F8]">
                Tempah Tanpa WhatsApp & Logbook Kertas
              </p>
              <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2] mt-1 max-w-md mx-auto">
                Pilih tarikh dan masa yang dikehendaki untuk bilik mesyuarat bersama peralatan IT (Projector, Laptop, Media) dalam satu borang.
              </p>
              <div className="mt-4">
                <Link href="/calendar">
                  <Button className="bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs">
                    Tinjau Slot Kosong Sekarang
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Kad Kanan: Tempahan Terkini / Queue Kelulusan */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              {(profile?.role === "admin" || profile?.role === "it_admin")
                ? "Tindakan Kelulusan Segera"
                : "Tempahan Terkini Saya"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {(profile?.role === "admin" || profile?.role === "it_admin") ? (
              pendingApprovals.length === 0 ? (
                <p className="p-4 text-center text-[#5B6472]">Tiada permohonan menunggu kelulusan.</p>
              ) : (
                <div className="space-y-2.5">
                  {pendingApprovals.slice(0, 3).map((app: any) => (
                    <div key={app.id} className="rounded border border-[#E2E5EC] p-2.5 dark:border-[#2A2F45]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#1B3A8C] dark:text-[#3B5BDB]">
                          {app.bookings?.reference_code}
                        </span>
                        <Badge variant="pending" className="text-[9px]">Menunggu</Badge>
                      </div>
                      <p className="font-medium text-[#111827] truncate mt-1 dark:text-[#F2F4F8]">
                        {app.bookings?.title}
                      </p>
                      <p className="text-[10px] text-[#5B6472] dark:text-[#9AA3B2]">
                        {app.bookings?.profiles?.full_name}
                      </p>
                    </div>
                  ))}
                  <Link href="/admin/approvals">
                    <Button variant="ghost" size="sm" className="w-full text-xs text-[#1B3A8C] dark:text-[#3B5BDB] mt-2">
                      Lihat Semua Queue Kelulusan
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              )
            ) : myBookings.length === 0 ? (
              <p className="p-4 text-center text-[#5B6472]">Tiada tempahan aktif buat masa ini.</p>
            ) : (
              <div className="space-y-2.5">
                {myBookings.slice(0, 3).map((b) => (
                  <div key={b.id} className="rounded border border-[#E2E5EC] p-2.5 dark:border-[#2A2F45]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#1B3A8C] dark:text-[#3B5BDB]">
                        {b.reference_code}
                      </span>
                      <Badge variant={b.status === "approved" ? "approved" : "pending"} className="text-[9px]">
                        {b.status}
                      </Badge>
                    </div>
                    <p className="font-medium text-[#111827] truncate mt-1 dark:text-[#F2F4F8]">
                      {b.title}
                    </p>
                  </div>
                ))}
                <Link href="/bookings">
                  <Button variant="ghost" size="sm" className="w-full text-xs text-[#1B3A8C] dark:text-[#3B5BDB] mt-2">
                    Lihat Semua Tempahan
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
