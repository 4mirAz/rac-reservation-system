"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { updateProfile } from "@/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { User, Mail, Building, Phone, Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (data) {
          setProfile(data);
          setFullName(data.full_name || "");
          setDepartment(data.department || "");
          setPhone(data.phone || "");
        }
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const res = await updateProfile({
      fullName,
      department,
      phone,
      preferredLanguage: locale,
      theme,
    });

    if (res.success) {
      setSuccessMsg(t("profile.updateSuccess"));
    } else {
      setErrorMsg(res.error || t("profile.updateError"));
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1B3A8C] dark:text-[#3B5BDB]" />
        <span className="ml-2 text-sm text-[#5B6472] dark:text-[#9AA3B2]">{t("common.loading")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F2F4F8]">
          {t("profile.title")}
        </h1>
        <p className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">
          {t("profile.subtitle")}
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Ringkasan Akaun / Status */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">{t("profile.accountStatus")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">{t("profile.role")}</Label>
              <div className="mt-1 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#1B3A8C] dark:text-[#3B5BDB]" />
                <Badge variant="rac">{t(`roles.${profile?.role || "staff"}`)}</Badge>
              </div>
            </div>

            <div>
              <Label className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">{t("common.status")}</Label>
              <div className="mt-1">
                <Badge
                  variant={profile?.status === "active" ? "approved" : "pending"}
                  className="text-xs"
                >
                  {profile?.status === "active" ? t("auth.activeBadge") : t("auth.pendingBadge")}
                </Badge>
              </div>
            </div>

            {profile?.status === "pending" && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                <p className="font-semibold">{t("auth.pendingBadge")}</p>
                <p className="mt-1 text-[11px] leading-relaxed">
                  {t("auth.pendingNotice")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Borang Maklumat Peribadi */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("profile.personalInfo")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {/* Emel (Boleh baca sahaja) */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#5B6472] dark:text-[#9AA3B2]">
                  {t("auth.emailLabel")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472] dark:text-[#9AA3B2]" />
                  <Input
                    value={profile?.email || ""}
                    disabled
                    className="pl-9 bg-[#F4F5F7] dark:bg-[#24293D] text-[#5B6472] dark:text-[#9AA3B2]"
                  />
                </div>
              </div>

              {/* Nama Penuh */}
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-xs">
                  {t("auth.fullNameLabel")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472] dark:text-[#9AA3B2]" />
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Jabatan */}
              <div className="space-y-1.5">
                <Label htmlFor="department" className="text-xs">
                  {t("auth.departmentLabel")}
                </Label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472] dark:text-[#9AA3B2]" />
                  <Input
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Telefon */}
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs">
                  {t("auth.phoneLabel")}
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472] dark:text-[#9AA3B2]" />
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Pilihan Bahasa & Tema */}
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">{t("profile.language")}</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={locale === "ms" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setLocale("ms")}
                      className="flex-1"
                    >
                      Bahasa Melayu (BM)
                    </Button>
                    <Button
                      type="button"
                      variant={locale === "en" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setLocale("en")}
                      className="flex-1"
                    >
                      English (EN)
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">{t("profile.theme")}</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={theme === "light" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTheme("light")}
                      className="flex-1"
                    >
                      {t("profile.light")}
                    </Button>
                    <Button
                      type="button"
                      variant={theme === "dark" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTheme("dark")}
                      className="flex-1"
                    >
                      {t("profile.dark")}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#1B3A8C] hover:bg-[#142A66] text-white"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("common.save")
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
