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
  FileBarChart2
} from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "./language-toggle";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutStaff } from "@/actions/auth";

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

  const handleSignOut = async () => {
    await signOutStaff();
  };

  const navItems = [
    { title: t("nav.calendar"), href: "/calendar", icon: CalendarDays },
    { title: t("nav.myBookings"), href: "/bookings", icon: BookmarkCheck },
    { title: t("nav.resources"), href: "/resources", icon: Layers },
    { title: t("nav.waitingList"), href: "/waiting-list", icon: Clock },
    { title: t("nav.notifications"), href: "/notifications", icon: Bell },
  ];

  const adminItems = [
    { title: t("nav.adminApprovals"), href: "/admin/approvals", icon: CheckSquare, roles: ["admin", "it_admin"] },
    { title: t("nav.adminResources"), href: "/admin/resources", icon: Settings2, roles: ["admin", "it_admin"] },
    { title: t("nav.adminUsers"), href: "/admin/users", icon: Users, roles: ["admin"] },
    { title: t("nav.reports"), href: "/reports", icon: FileBarChart2, roles: ["admin", "it_admin"] },
  ];

  const userRole = user?.role || "staff";
  const filteredAdmin = adminItems.filter((i) => i.roles.includes(userRole));

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-[#E2E5EC] bg-white px-3 sm:px-6 dark:border-[#2A2F45] dark:bg-[#1A1E2E]">
        {/* Bahagian Kiri: Hamburger Mobile & Logo RAC */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 md:hidden text-[#111827] dark:text-[#F2F4F8]"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <Link href="/calendar" className="flex items-center gap-2">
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
          <span className="hidden text-xs font-semibold text-[#5B6472] lg:inline dark:text-[#9AA3B2]">
            | {t("common.appName")}
          </span>
        </div>

        {/* Bahagian Kanan: Utiliti & Profil */}
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle />
          <ThemeToggle />

          <Link href="/notifications">
            <Button
              variant="outline"
              size="icon"
              className="relative h-8 w-8 rounded-md border-[#E2E5EC] bg-white text-[#5B6472] hover:text-[#111827] dark:border-[#2A2F45] dark:bg-[#1A1E2E] dark:text-[#9AA3B2] dark:hover:text-[#F2F4F8]"
              aria-label={t("nav.notifications")}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5A800] px-1 text-[9px] font-bold text-black shadow-sm">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex h-9 items-center gap-2 border-[#E2E5EC] bg-white px-2 text-xs font-medium dark:border-[#2A2F45] dark:bg-[#1A1E2E]"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B3A8C] text-xs font-bold text-white dark:bg-[#3B5BDB]">
                    {user.full_name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <span className="hidden max-w-[100px] truncate text-left sm:inline">
                    {user.full_name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 text-xs">
                <div className="px-2 py-1.5 text-left">
                  <p className="font-semibold text-[#111827] dark:text-[#F2F4F8]">
                    {user.full_name}
                  </p>
                  <p className="truncate text-[11px] text-[#5B6472] dark:text-[#9AA3B2]">
                    {user.email}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <Badge variant="rac" className="text-[9px] py-0">
                      {t(`roles.${user.role}`)}
                    </Badge>
                    <Badge
                      variant={user.status === "active" ? "approved" : "pending"}
                      className="text-[9px] py-0"
                    >
                      {user.status === "active" ? t("auth.activeBadge") : t("auth.pendingBadge")}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4 text-[#5B6472]" />
                    <span>{t("nav.profile")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-red-600 focus:text-red-700 cursor-pointer"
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
        <div className="fixed inset-0 z-50 md:hidden bg-black/40 backdrop-blur-none">
          <div className="fixed inset-y-0 left-0 w-64 bg-white p-4 shadow-xl dark:bg-[#1A1E2E] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E5EC] dark:border-[#2A2F45]">
                <span className="font-bold text-xs uppercase text-[#1B3A8C] dark:text-[#3B5BDB]">
                  Menu Sistem RAC
                </span>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="h-7 w-7">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold ${
                        isActive
                          ? "bg-[#1B3A8C] text-white dark:bg-[#3B5BDB]"
                          : "text-[#111827] hover:bg-[#F4F5F7] dark:text-[#F2F4F8] dark:hover:bg-[#24293D]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>

              {filteredAdmin.length > 0 && (
                <div className="pt-2 border-t border-[#E2E5EC] dark:border-[#2A2F45]">
                  <p className="px-3 mb-1 text-[10px] font-bold uppercase text-[#5B6472]">Pentadbir</p>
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
                              ? "bg-[#1B3A8C] text-white dark:bg-[#3B5BDB]"
                              : "text-[#111827] hover:bg-[#F4F5F7] dark:text-[#F2F4F8] dark:hover:bg-[#24293D]"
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

            <div className="pt-3 border-t border-[#E2E5EC] dark:border-[#2A2F45]">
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
