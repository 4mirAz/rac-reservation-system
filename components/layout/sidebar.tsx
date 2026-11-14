"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  BookmarkCheck,
  Layers,
  Clock,
  Bell,
  FileBarChart2,
  Users,
  Settings2,
  CheckSquare,
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  userRole?: "staff" | "admin" | "it_admin";
  accountStatus?: "pending" | "active" | "suspended";
}

export function Sidebar({ userRole = "staff", accountStatus = "active" }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useI18n();

  const mainNav = [
    {
      title: t("nav.calendar"),
      href: "/calendar",
      icon: CalendarDays,
    },
    {
      title: t("nav.myBookings"),
      href: "/bookings",
      icon: BookmarkCheck,
    },
    {
      title: t("nav.resources"),
      href: "/resources",
      icon: Layers,
    },
    {
      title: t("nav.waitingList"),
      href: "/waiting-list",
      icon: Clock,
    },
    {
      title: t("nav.notifications"),
      href: "/notifications",
      icon: Bell,
    },
  ];

  const adminNav = [
    {
      title: t("nav.adminApprovals"),
      href: "/admin/approvals",
      icon: CheckSquare,
      roles: ["admin", "it_admin"],
    },
    {
      title: t("nav.adminResources"),
      href: "/admin/resources",
      icon: Settings2,
      roles: ["admin", "it_admin"],
    },
    {
      title: t("nav.adminUsers"),
      href: "/admin/users",
      icon: Users,
      roles: ["admin"],
    },
    {
      title: t("nav.reports"),
      href: "/reports",
      icon: FileBarChart2,
      roles: ["admin", "it_admin"],
    },
  ];

  const filteredAdminNav = adminNav.filter((item) => item.roles.includes(userRole));

  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 flex-col border-r border-[#E2E5EC] bg-[#F4F5F7] dark:border-[#2A2F45] dark:bg-[#1A1E2E]">
      <div className="flex-1 space-y-5 px-3 py-4">
        {/* Notis status pending jika akaun belum aktif */}
        {accountStatus === "pending" && (
          <div className="rounded-md border border-amber-300 bg-[#FEF3C7] p-2.5 text-xs text-[#92400E] dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <p className="font-semibold">{t("auth.pendingBadge")}</p>
            <p className="mt-1 text-[11px] leading-relaxed">
              {t("auth.pendingNotice")}
            </p>
          </div>
        )}

        {/* Menu Utama */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[#5B6472] dark:text-[#9AA3B2]">
            Menu Utama
          </p>
          <nav className="space-y-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[#1B3A8C] text-white dark:bg-[#3B5BDB]"
                      : "text-[#111827] hover:bg-[#E2E5EC] dark:text-[#F2F4F8] dark:hover:bg-[#24293D]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Menu Pentadbiran RAC */}
        {filteredAdminNav.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between px-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6472] dark:text-[#9AA3B2]">
                {t("nav.admin")}
              </span>
              <Badge variant="rac" className="text-[9px] uppercase px-1 py-0">
                {userRole === "admin" ? "Admin" : "IT Admin"}
              </Badge>
            </div>
            <nav className="space-y-1">
              {filteredAdminNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#1B3A8C] text-white dark:bg-[#3B5BDB]"
                        : "text-[#111827] hover:bg-[#E2E5EC] dark:text-[#F2F4F8] dark:hover:bg-[#24293D]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Footer Info Sidebar */}
      <div className="border-t border-[#E2E5EC] p-3 text-center text-xs text-[#5B6472] dark:border-[#2A2F45] dark:text-[#9AA3B2]">
        <p className="font-semibold text-[#111827] dark:text-[#F2F4F8]">
          Railway Assets Corp.
        </p>
        <p className="text-[10px] text-[#5B6472] dark:text-[#9AA3B2]">
          Shared Resource System
        </p>
      </div>
    </aside>
  );
}
