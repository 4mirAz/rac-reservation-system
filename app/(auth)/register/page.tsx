"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { signUpStaff } from "@/actions/auth";
import { Lock, Mail, User, Building, Phone, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validasi domain RAC
    if (!email.toLowerCase().endsWith("@rac.gov.my")) {
      setErrorMessage(t("auth.emailDomainError"));
      return;
    }

    // Validasi kata laluan sepadan
    if (password !== confirmPassword) {
      setErrorMessage(t("auth.passwordMismatch"));
      return;
    }

    if (password.length < 6) {
      setErrorMessage(t("auth.passwordTooShort"));
      return;
    }

    setIsLoading(true);

    try {
      const result = await signUpStaff({
        fullName,
        email,
        password,
        department,
        phone,
      });

      if (!result.success) {
        if (result.code === "USER_EXISTS") {
          setErrorMessage(t("auth.userAlreadyExists"));
        } else {
          setErrorMessage(result.error || t("errors.general"));
        }
        setIsLoading(false);
      } else {
        setSuccessMessage(t("auth.registerPendingSuccess"));
        setIsLoading(false);
      }
    } catch (err: any) {
      setErrorMessage(t("errors.general"));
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
        {/* Panel Kiri: Gambar Korporat RAC (Desktop) */}
        <div className="relative hidden overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#1B3A8C] shadow-sm lg:col-span-5 lg:flex lg:flex-col lg:justify-end">
          <Image
            src="/images/rac-hq-banner.jpg"
            alt="Railway Assets Corporation"
            fill
            priority
            sizes="(min-width: 1024px) 380px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E4D]/95 via-[#1B3A8C]/45 to-transparent" />
          <div className="relative z-10 p-6 text-white space-y-2.5">
            <span className="inline-block rounded bg-[#F5A800] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
              {t("common.orgName")}
            </span>
            <h2 className="text-lg font-bold leading-snug">
              {t("auth.registerTitle")}
            </h2>
            <p className="text-xs leading-relaxed text-white/85">
              {t("auth.domainRestricted")}
            </p>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto lg:col-span-7 lg:max-w-none flex flex-col justify-center">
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
              {t("auth.registerTitle")}
            </CardTitle>
            <CardDescription className="text-xs text-[#5B6472]">
              {t("auth.registerSubtitle")}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-3">
            {errorMessage && (
              <div className="mb-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage ? (
              <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{t("auth.registerSuccessTitle")}</span>
                </div>
                <p className="leading-relaxed text-xs">{t("auth.registerPendingSuccess")}</p>
                <div className="pt-2">
                  <Link href="/login">
                    <Button className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9">
                      {t("auth.backToLogin")}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                {/* Nama Penuh */}
                <div className="space-y-1">
                  <Label htmlFor="fullName" className="text-xs font-semibold">
                    {t("auth.fullNameLabel")} *
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                    <Input
                      id="fullName"
                      placeholder={t("auth.fullNamePlaceholder")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="pl-9 h-9 text-xs"
                    />
                  </div>
                </div>

                {/* Emel Rasmi RAC */}
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-xs font-semibold">
                    {t("auth.emailLabel")} *
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#5B6472]" />
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("auth.emailPlaceholder")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-9 h-9 text-xs"
                    />
                  </div>
                  <p className="text-[10px] text-[#5B6472]">
                    {t("auth.officialDomainNote")} <span className="font-semibold text-[#1B3A8C]">@rac.gov.my</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* Jabatan */}
                  <div className="space-y-1">
                    <Label htmlFor="department" className="text-xs">
                      {t("auth.departmentLabel")}
                    </Label>
                    <div className="relative">
                      <Building className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="department"
                        placeholder={t("auth.departmentPlaceholder")}
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Nombor Telefon */}
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-xs">
                      {t("auth.phoneLabel")}
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="phone"
                        placeholder="012-3456789"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* Kata Laluan */}
                  <div className="space-y-1">
                    <Label htmlFor="password" className="text-xs font-semibold">
                      {t("auth.passwordLabel")} *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Sahkan Kata Laluan */}
                  <div className="space-y-1">
                    <Label htmlFor="confirmPassword" className="text-xs font-semibold">
                      {t("auth.confirmPasswordLabel")} *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6472]" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#1B3A8C] hover:bg-[#142A66] text-white text-xs h-9"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                        {t("common.loading")}
                      </>
                    ) : (
                      t("auth.registerButton")
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>

          <CardFooter className="flex flex-col items-center justify-center border-t border-[#E2E5EC] py-3 text-xs text-[#5B6472]">
            <p>
              {t("auth.hasAccount")}{" "}
              <Link
                href="/login"
                className="font-semibold text-[#1B3A8C] hover:underline"
              >
                {t("auth.loginLink")}
              </Link>
            </p>
          </CardFooter>
        </Card>
        </div>
      </div>
    </div>
  );
}
