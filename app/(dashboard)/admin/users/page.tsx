"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { getUsersList, activateUser, updateUserStatusAndRole } from "@/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Shield, Check, MoreVertical, Ban, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function AdminUsersPage() {
  const { t, locale } = useI18n();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchUsers = async (silent = false) => {
    if (!silent) setLoading(true);
    const list = await getUsersList();
    setUsers(list);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    async function init() {
      const supabase = createClient();
      const [{ data: { user } }, list] = await Promise.all([
        supabase.auth.getUser(),
        getUsersList(),
      ]);
      if (user) setCurrentUserId(user.id);
      setUsers(list);
      setLoading(false);
    }
    init();
  }, []);

  const handleActivate = async (userId: string) => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, status: "active" } : u))
    );
    const res = await activateUser(userId);
    if (res.success) {
      setFeedback({ type: "success", message: t("adminUsers.activationSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  const handleRoleChange = async (userId: string, newRole: "staff" | "admin" | "it_admin", currentStatus: "pending" | "active" | "suspended") => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    const res = await updateUserStatusAndRole({
      userId,
      role: newRole,
      status: currentStatus,
    });
    if (res.success) {
      setFeedback({ type: "success", message: t("adminUsers.roleSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  const handleStatusChange = async (userId: string, newStatus: "pending" | "active" | "suspended", currentRole: "staff" | "admin" | "it_admin") => {
    setProcessingId(userId);
    setFeedback(null);
    const prev = [...users];
    setUsers((list) =>
      list.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    const res = await updateUserStatusAndRole({
      userId,
      role: currentRole,
      status: newStatus,
    });
    if (res.success) {
      setFeedback({ type: "success", message: t("profile.updateSuccess") });
      fetchUsers(true);
    } else {
      setUsers(prev);
      setFeedback({ type: "error", message: res.error || t("errors.general") });
    }
    setProcessingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827]">
          {t("adminUsers.title")}
        </h1>
        <p className="text-xs text-[#5B6472]">
          {t("adminUsers.subtitle")}
        </p>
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

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("common.staffAndUsersList")}</CardTitle>
          <CardDescription className="text-xs">
            {locale === "ms" ? "Jumlah pengguna berdaftar" : "Total registered users"}: {users.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C]" />
              <span className="ml-2 text-sm text-[#5B6472]">
                {t("common.loading")}
              </span>
            </div>
          ) : users.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#5B6472]">
              {locale === "ms" ? "Tiada pengguna dijumpai." : "No users found."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-[#E2E5EC] bg-[#F4F5F7] font-semibold text-[#5B6472]">
                  <tr>
                    <th className="px-4 py-3">{t("adminUsers.name")}</th>
                    <th className="px-4 py-3">{t("adminUsers.email")}</th>
                    <th className="px-4 py-3">{t("adminUsers.dept")}</th>
                    <th className="px-4 py-3">{t("adminUsers.role")}</th>
                    <th className="px-4 py-3">{t("adminUsers.status")}</th>
                    <th className="px-4 py-3 text-right">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EC]">
                  {users.map((u) => {
                    const isProcessing = processingId === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-[#F4F5F7]/50">
                        <td className="px-4 py-3 font-medium text-[#111827]">
                          {u.full_name}
                        </td>
                        <td className="px-4 py-3 text-[#5B6472]">
                          {u.email}
                        </td>
                        <td className="px-4 py-3 text-[#5B6472]">
                          {u.department || "-"}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-[11px]">
                            {t(`roles.${u.role}`)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              u.status === "active"
                                ? "approved"
                                : u.status === "pending"
                                ? "pending"
                                : "destructive"
                            }
                            className="text-[11px]"
                          >
                            {u.status === "active"
                              ? t("auth.activeBadge")
                              : u.status === "pending"
                              ? t("auth.pendingBadge")
                              : t("auth.suspendedBadge")}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {u.status === "pending" && (
                              <Button
                                size="sm"
                                variant="default"
                                disabled={isProcessing}
                                onClick={() => handleActivate(u.id)}
                                className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2"
                              >
                                {isProcessing ? (
                                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="mr-1 h-3.5 w-3.5" />
                                )}
                                {t("adminUsers.activate")}
                              </Button>
                            )}

                            {u.id === currentUserId ? (
                              <Badge variant="rac" className="text-[10px] font-semibold px-2 py-0.5">
                                {locale === "ms" ? "Akaun Anda" : "Your Account"}
                              </Badge>
                            ) : (
                              /* Dropdown Aksi Lanjut */
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    disabled={isProcessing}
                                  >
                                    <MoreVertical className="h-3.5 w-3.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 text-xs">
                                  {u.role !== "admin" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "admin", u.status)}
                                    >
                                      <Shield className="mr-2 h-3.5 w-3.5 text-[#1B3A8C]" />
                                      {t("adminUsers.makeAdmin")}
                                    </DropdownMenuItem>
                                  )}
                                  {u.role !== "it_admin" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "it_admin", u.status)}
                                    >
                                      <Shield className="mr-2 h-3.5 w-3.5 text-blue-600" />
                                      {t("adminUsers.makeItAdmin")}
                                    </DropdownMenuItem>
                                  )}
                                  {u.role !== "staff" && (
                                    <DropdownMenuItem
                                      onClick={() => handleRoleChange(u.id, "staff", u.status)}
                                    >
                                      {t("adminUsers.makeStaff")}
                                    </DropdownMenuItem>
                                  )}

                                  {u.status === "active" ? (
                                    <DropdownMenuItem
                                      className="text-red-600 focus:text-red-700"
                                      onClick={() => handleStatusChange(u.id, "suspended", u.role)}
                                    >
                                      <Ban className="mr-2 h-3.5 w-3.5" />
                                      {t("adminUsers.suspend")}
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      className="text-emerald-600 focus:text-emerald-700"
                                      onClick={() => handleStatusChange(u.id, "active", u.role)}
                                    >
                                      <Check className="mr-2 h-3.5 w-3.5" />
                                      {t("adminUsers.activate")}
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
