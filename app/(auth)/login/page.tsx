"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signInStaff, signInDemoRole } from "@/actions/auth";
import { Lock, User, AlertCircle, Loader2, Users, ShieldCheck, Laptop } from "lucide-react";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<"staff" | "admin" | "it_admin" | null>(null);

  const handleDemoLogin = async (role: "staff" | "admin" | "it_admin") => {
    setErrorMessage(null);
    setErrorKey(null);
    setDemoLoadingRole(role);

    try {
      const result = await signInDemoRole(role);
      if (!result.success) {
        setErrorMessage(result.error || t("errors.general"));
        setDemoLoadingRole(null);
        return;
      }
      const targetPath = role === "admin" || role === "it_admin" ? "/admin/approvals" : "/calendar";
      window.location.assign(targetPath);
    } catch {
      setErrorKey("errors.general");
      setDemoLoadingRole(null);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err === "account_pending") {
      setErrorKey("auth.accountPendingError");
    } else if (err === "account_suspended") {
      setErrorKey("auth.accountSuspendedError");
    }
  }, []);

  const displayedError = errorKey ? t(errorKey) : errorMessage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorKey(null);

    const cleanInput = email.trim();
    if (!cleanInput) {
      setErrorKey("auth.emailRequiredError");
      return;
    }

    if (!password) {
      setErrorKey("auth.passwordRequiredError");
      return;
    }

    // Jika pengguna memasukkan simbol '@', pastikan domain berakhir dengan @rac.gov.my
    if (cleanInput.includes("@") && !cleanInput.toLowerCase().endsWith("@rac.gov.my")) {
      setErrorKey("auth.emailDomainError");
      return;
    }

    setIsLoading(true);

    try {
      const result = await signInStaff({ email: cleanInput, password });
      if (!result.success) {
        if (result.code === "ACCOUNT_PENDING") {
          setErrorKey("auth.accountPendingError");
        } else if (result.code === "ACCOUNT_SUSPENDED") {
          setErrorKey("auth.accountSuspendedError");
        } else if (result.code === "INVALID_CREDENTIALS") {
          setErrorKey("auth.invalidCredentials");
        } else {
          setErrorMessage(result.error || t("auth.invalidCredentials"));
        }
        setIsLoading(false);
      } else {
        const role = result.data?.role;
        // Pemisahan laluan masuk lalai: Staf ke Kalendar, Pentadbir ke Kelulusan
        if (role === "admin" || role === "it_admin") {
          router.push("/admin/approvals");
        } else {
          router.push("/calendar");
        }
        router.refresh();
      }
    } catch (err: any) {
      setErrorKey("errors.general");
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F4F5F7] px-4 py-8">
      {/* Pengawal bahasa di bahagian atas kanan */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <LanguageToggle />
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Panel Kiri: Gambar Ibu Pejabat & Identiti Korporat RAC (Desktop) */}
        <div className="relative hidden overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#1B3A8C] shadow-sm lg:col-span-6 lg:flex lg:flex-col lg:justify-end">
          <Image
            src="/images/rac-hq-banner.jpg"
            alt="Railway Assets Corporation"
            fill
            priority
            sizes="(min-width: 1024px) 450px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E4D]/95 via-[#1B3A8C]/45 to-transparent" />
          <div className="relative z-10 p-7 text-white space-y-3">
            <span className="inline-block rounded bg-[#F5A800] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
              {t("common.orgName")}
            </span>
            <h2 className="text-xl font-bold leading-snug">
              {t("common.appName")}
            </h2>
            <p className="text-xs leading-relaxed text-white/85">
              {t("calendar.subtitle")}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] font-medium text-white/95">
              <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2">
                10 {t("resource.meetingRooms")}
              </div>
              <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2">
                {t("resource.equipments")}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Kanan: Borang Log Masuk & Demo 1-Klik */}
        <div className="w-full max-w-md mx-auto lg:col-span-6 lg:max-w-none flex flex-col justify-center">
          <Card className="border border-[#E2E5EC] bg-white shadow-sm">
          <CardHeader className="flex flex-col items-center text-center pb-2 pt-6">
            <div className="mb-3 flex h-12 w-40 items-center justify-center rounded bg-white p-1">
              <Image
                src="/rac-logo.svg"
                alt="Railway Assets Corporation"
                width={160}
                height={40}
                priority
                className="h-8 w-auto object-contain"
              />
            </div>
            <CardTitle className="text-lg font-bold text-[#111827]">
              {t("auth.loginTitle")}
            </CardTitle>
            <CardDescription className="text-xs text-[#5B6472]">
              {t("auth.loginSubtitle")}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-3">
            {/* Paparan Ralat Jelas Jika Salah Username / Password atau Akaun Belum Diluluskan */}
            {displayedError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-900 shadow-xs"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span className="font-medium leading-relaxed">{displayedError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <Label htmlFor="email" className="text-xs font-semibold text-[#111827]">
                  {t("auth.emailLabel")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="email"
                    type="text"
                    placeholder={t("auth.emailPlaceholder")}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (displayedError) {
                        setErrorMessage(null);
                        setErrorKey(null);
                      }
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      displayedError ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
                    }`}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold text-[#111827]">
                    {t("auth.passwordLabel")}
                  </Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                  <Input
                    id="password"
                    type="password"
                    placeholder={t("auth.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (displayedError) {
                        setErrorMessage(null);
                        setErrorKey(null);
                      }
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      displayedError ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
                    }`}
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9 shadow-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      {t("common.loading")}
                    </>
                  ) : (
                    t("auth.loginButton")
                  )}
                </Button>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col items-center justify-center border-t border-[#E2E5EC] py-3 text-xs text-[#5B6472]">
            <p>
              {t("auth.noAccount")}{" "}
              <Link
                href="/register"
                className="font-semibold text-[#1B3A8C] hover:underline"
              >
                {t("auth.registerLink")}
              </Link>
            </p>
          </CardFooter>
        </Card>

        {/* Panel Demo 1-Klik untuk Menguji Setiap Peranan */}
        <Card className="mt-4 border border-[#E2E5EC] bg-white shadow-sm">
          <CardHeader className="pb-2.5 pt-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs font-bold text-[#111827]">
                {t("demo.title")}
              </CardTitle>
              <span className="rounded bg-[#F5A800]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                {t("demo.demoBadge")}
              </span>
            </div>
            <CardDescription className="text-[11px] text-[#5B6472]">
              {t("demo.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            <button
              type="button"
              onClick={() => handleDemoLogin("staff")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1B3A8C]/10 text-[#1B3A8C]">
                  <Users className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.staff")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.staffDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "staff" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  staff1
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("admin")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F5A800]/20 text-[#92400E]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.admin")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.adminDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "admin" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  admin
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDemoLogin("it_admin")}
              disabled={isLoading || demoLoadingRole !== null}
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E5EC] bg-white px-3 py-2.5 text-left transition-all hover:border-[#1B3A8C] hover:bg-blue-50/40 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                  <Laptop className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827]">{t("roles.it_admin")}</p>
                  <p className="truncate text-[11px] text-[#5B6472]">{t("demo.itAdminDesc")}</p>
                </div>
              </div>
              {demoLoadingRole === "it_admin" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B3A8C]" />
              ) : (
                <span className="shrink-0 rounded bg-[#1B3A8C] px-2 py-1 text-[10px] font-semibold text-white">
                  itadmin
                </span>
              )}
            </button>
          </CardContent>
        </Card>

        <p className="mt-3 text-center text-[11px] text-[#5B6472]">
          {t("auth.domainRestricted")}
        </p>
        </div>
      </div>
    </div>
  );
}
