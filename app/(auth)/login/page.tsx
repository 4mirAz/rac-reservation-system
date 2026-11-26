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
import { signInStaff } from "@/actions/auth";
import { Lock, User, AlertCircle, Loader2 } from "lucide-react";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanInput = email.trim();
    if (!cleanInput) {
      setErrorMessage("Sila masukkan nama pengguna atau emel rasmi.");
      return;
    }

    if (!password) {
      setErrorMessage("Sila masukkan kata laluan anda.");
      return;
    }

    // Jika pengguna memasukkan simbol '@', pastikan domain berakhir dengan @rac.gov.my
    if (cleanInput.includes("@") && !cleanInput.toLowerCase().endsWith("@rac.gov.my")) {
      setErrorMessage(t("auth.emailDomainError"));
      return;
    }

    setIsLoading(true);

    try {
      const result = await signInStaff({ email: cleanInput, password });
      if (!result.success) {
        setErrorMessage(result.error || t("auth.invalidCredentials"));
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
      setErrorMessage(t("errors.general"));
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F5F7] px-4 py-8">
      {/* Pengawal bahasa di bahagian atas kanan */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-sm">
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
            {/* Paparan Ralat Jelas Jika Salah Username / Password */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-900 shadow-xs"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <span className="font-medium leading-relaxed">{errorMessage}</span>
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
                      if (errorMessage) setErrorMessage(null);
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      errorMessage ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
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
                      if (errorMessage) setErrorMessage(null);
                    }}
                    required
                    className={`pl-9 h-9 text-xs transition-colors ${
                      errorMessage ? "border-red-400 focus-visible:ring-red-400 bg-red-50/20" : ""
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

        <p className="mt-3 text-center text-[11px] text-[#5B6472]">
          {t("auth.domainRestricted")}
        </p>
      </div>
    </div>
  );
}
