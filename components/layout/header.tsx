"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  User,
  LogOut,
  Menu,
  X,
  CalendarDays,
  BookmarkCheck,
  Layers,
  Clock,
  Settings2,
  CheckSquare,
  Users,
  FileBarChart2,
  Loader2,
  ArrowRightLeft
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "./language-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutStaff, signInDemoRole } from "@/actions/auth";

interface HeaderProps {
  user?: {
    id: string;
    email: string;
    full_name: string;
    role: "staff" | "admin" | "it_admin";
    status: "pending" | "active" | "suspended";
    department?: string | null;
  } | null;
  unreadCount?: number;
}

export function Header({ user, unreadCount = 0 }: HeaderProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState<"staff" | "admin" | "it_admin" | null>(null);
  const userRole = user?.role || "staff";

  const handleSignOut = async () => {
    await signOutStaff();
  };

  const handleSwitchDemoRole = async (targetRole: "staff" | "admin" | "it_admin") => {
    if (switchingRole || targetRole === userRole) return;
    setSwitchingRole(targetRole);
    try {
      const res = await signInDemoRole(targetRole);
      if (res.success) {
        window.location.assign(targetRole === "staff" ? "/calendar" : "/admin/approvals");
        return;
      }
    } catch {
      // ignore and clear loading state
    }
    setSwitchingRole(null);
  };

  // Menu staf vs pentadbir (Pemisahan Peranan)
  const navItems = [
    { title: t("nav.calendar"), href: "/calendar", icon: CalendarDays, roles: ["staff", "admin", "it_admin"] },
    { title: t("nav.myBookings"), href: "/bookings", icon: BookmarkCheck, roles: ["staff"] },
    { title: t("nav.resources"), href: "/resources", icon: Layers, roles: ["staff"] },
    { title: t("nav.waitingList"), href: "/waiting-list", icon: Clock, roles: ["staff"] },
    { title: t("nav.notifications"), href: "/notifications", icon: Bell, roles: ["staff", "admin", "it_admin"] },
  ];

  const adminItems = [
    { title: t("nav.adminApprovals"), href: "/admin/approvals", icon: CheckSquare, roles: ["admin", "it_admin"] },
    { title: t("nav.adminResources"), href: "/admin/resources", icon: Settings2, roles: ["admin", "it_admin"] },
    { title: t("nav.adminUsers"), href: "/admin/users", icon: Users, roles: ["admin"] },
    { title: t("nav.reports"), href: "/reports", icon: FileBarChart2, roles: ["admin", "it_admin"] },
  ];

  const filteredNav = navItems.filter((i) => i.roles.includes(userRole));
  const filteredAdmin = adminItems.filter((i) => i.roles.includes(userRole));

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-[#E2E5EC] bg-white px-3 sm:px-6 shadow-sm">
        {/* Bahagian Kiri: Hamburger Mobile & Logo RAC */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 md:hidden text-[#111827]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <Link href={userRole === "staff" ? "/calendar" : "/admin/approvals"} className="flex items-center gap-2">
            <div className="flex h-10 w-32 sm:w-36 items-center justify-center rounded bg-white px-1">
              <Image
                src="/rac-logo.svg"
                alt="Logo RAC"
                width={140}
                height={36}
                priority
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>
          </Link>
          <span className="hidden text-xs font-semibold text-[#5B6472] lg:inline">
            | {t("common.appName")}
          </span>
        </div>

        {/* Bahagian Kanan: Penukar Demo, Utiliti & Profil */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <div className="hidden lg:flex items-center gap-1 rounded-md border border-[#E2E5EC] bg-[#F4F5F7] p-0.5">
              <span className="px-1.5 text-[10px] font-bold tracking-wide text-[#92400E] bg-[#F5A800]/25 rounded py-0.5">
                DEMO
              </span>
              {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                const isCurrent = userRole === roleKey;
                const isSwitchingThis = switchingRole === roleKey;
                const label =
                  roleKey === "staff"
                    ? t("demo.shortStaff")
                    : roleKey === "admin"
                    ? t("demo.shortAdmin")
                    : t("demo.shortItAdmin");
                return (
                  <button
                    key={roleKey}
                    type="button"
                    disabled={switchingRole !== null}
                    onClick={() => handleSwitchDemoRole(roleKey)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                      isCurrent
                        ? "bg-[#1B3A8C] text-white shadow-xs"
                        : "text-[#5B6472] hover:bg-white hover:text-[#111827]"
                    }`}
                  >
                    {isSwitchingThis && <Loader2 className="h-3 w-3 animate-spin" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <LanguageToggle />

          <Link href="/notifications">
            <Button
              variant="outline"
              size="icon"
              className="relative h-8 w-8 rounded-md border-[#E2E5EC] bg-white text-[#5B6472] hover:text-[#111827] hover:border-[#CBD5E1]"
              aria-label={t("nav.notifications")}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm animate-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full border border-[#E2E5EC] bg-white p-1 pr-2.5 text-left transition hover:bg-[#F4F5F7] focus:outline-none focus:ring-2 focus:ring-[#1B3A8C]/30"
                  aria-label="Profil Pengguna"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B3A8C] text-xs font-bold text-white">
                    {user.full_name?.charAt(0).toUpperCase() || "S"}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-[#111827] leading-none truncate max-w-[120px]">
                      {user.full_name || t("roles.staff")}
                    </p>
                    <p className="text-[10px] text-[#5B6472] leading-none mt-0.5 capitalize">
                      {t(`roles.${user.role || "staff"}`)}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 text-xs bg-white border border-[#E2E5EC] shadow-md">
                <div className="p-2">
                  <p className="font-semibold text-xs text-[#111827]">{user.full_name}</p>
                  <p className="text-[11px] text-[#5B6472] truncate">{user.email}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge variant="rac" className="text-[9px] uppercase px-1 py-0">
                      {user.role === "admin" ? t("common.roomAdminBadge") : user.role === "it_admin" ? t("common.itAdminBadge") : t("common.staffBadge")}
                    </Badge>
                    <Badge
                      variant={user.status === "active" ? "approved" : "pending"}
                      className="text-[9px] px-1 py-0"
                    >
                      {user.status === "active" ? t("auth.activeBadge") : t("auth.pendingBadge")}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 cursor-pointer text-xs">
                    <User className="h-4 w-4 text-[#5B6472]" />
                    <span>{t("nav.profile")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5">
                  <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#5B6472]">
                    <ArrowRightLeft className="h-3 w-3 text-[#1B3A8C]" />
                    {t("demo.switchRole")}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                      const isCurrent = userRole === roleKey;
                      const label =
                        roleKey === "staff"
                          ? t("demo.shortStaff")
                          : roleKey === "admin"
                          ? t("demo.shortAdmin")
                          : t("demo.shortItAdmin");
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          disabled={switchingRole !== null}
                          onClick={() => handleSwitchDemoRole(roleKey)}
                          className={`rounded px-1.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                            isCurrent
                              ? "bg-[#1B3A8C] text-white"
                              : "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC]"
                          }`}
                        >
                          {switchingRole === roleKey ? "..." : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-red-600 focus:text-red-700 cursor-pointer text-xs"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t("nav.logout")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm" className="h-8 text-xs bg-[#1B3A8C] hover:bg-[#142A66] text-white">
                {t("auth.loginButton")}
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* Drawer Menu Navigasi Mudah Alih (Mobile Drawer) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/40">
          <div className="fixed inset-y-0 left-0 w-64 bg-white p-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EC]">
                <span className="font-bold text-xs uppercase text-[#1B3A8C]">
                  {t("common.racMenuTitle")}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="h-7 w-7">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <nav className="space-y-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold ${
                        isActive
                          ? "bg-[#1B3A8C] text-white"
                          : "text-[#111827] hover:bg-[#F4F5F7]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>

              {filteredAdmin.length > 0 && (
                <div className="pt-2 border-t border-[#E2E5EC]">
                  <p className="px-3 mb-1 text-[10px] font-bold uppercase text-[#5B6472]">{t("nav.admin")}</p>
                  <nav className="space-y-1">
                    {filteredAdmin.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold ${
                            isActive
                              ? "bg-[#1B3A8C] text-white"
                              : "text-[#111827] hover:bg-[#F4F5F7]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E2E5EC]">
              {user && (
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase text-[#5B6472]">
                    <ArrowRightLeft className="h-3 w-3 text-[#1B3A8C]" />
                    {t("demo.switchRole")}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(["staff", "admin", "it_admin"] as const).map((roleKey) => {
                      const isCurrent = userRole === roleKey;
                      const label =
                        roleKey === "staff"
                          ? t("demo.shortStaff")
                          : roleKey === "admin"
                          ? t("demo.shortAdmin")
                          : t("demo.shortItAdmin");
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          disabled={switchingRole !== null}
                          onClick={() => handleSwitchDemoRole(roleKey)}
                          className={`rounded px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                            isCurrent
                              ? "bg-[#1B3A8C] text-white"
                              : "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC]"
                          }`}
                        >
                          {switchingRole === roleKey ? "..." : label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="w-full text-xs text-red-600 justify-start"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t("nav.logout")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
