import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/components/providers/i18n-provider";
import { cookies } from "next/headers";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Sistem Tempahan Sumber RAC | Railway Assets Corporation",
  description:
    "Sistem tempahan bilik mesyuarat dan peralatan IT untuk warga kerja Railway Assets Corporation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const langCookie = cookieStore.get("lang")?.value as Locale | undefined;
  const initialLocale: Locale = langCookie === "en" ? "en" : "ms";

  return (
    <html lang={initialLocale} suppressHydrationWarning>
      <body className="min-h-screen bg-[#F4F5F7] font-sans text-[#111827] antialiased">
        <I18nProvider initialLocale={initialLocale}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
