import React from "react";
import { getDashboardShellData } from "@/actions/auth";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { UserProvider } from "@/components/providers/user-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, unreadCount } = await getDashboardShellData();

  return (
    <UserProvider initialProfile={profile}>
      <div className="flex min-h-screen flex-col bg-[#F4F5F7]">
        {/* Header Utama RAC */}
        <Header user={profile} unreadCount={unreadCount} />

        <div className="flex flex-1">
          {/* Sidebar Kiri */}
          <Sidebar
            userRole={profile?.role || "staff"}
            accountStatus={profile?.status || "pending"}
          />

          {/* Kawasan Kandungan Halaman (Maksimum 1200px mengikut DESIGN_SYSTEM.md) */}
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="mx-auto max-w-[1200px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </UserProvider>
  );
}
