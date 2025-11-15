import { ReactNode } from "react";
import { Metadata } from "next";
import logo from "./[locale]/assets/logo.png";
import { cookies } from "next/headers";

type Props = {
  children: ReactNode;
};

export const metadata: Metadata = {
  title: "Expense Tracker",
  description: "Expense tracker is a tool designed to help track financial transactions",
  authors: [{ name: "Amr Abdelhalim" }],
  icons: [{ rel: "icon", url: logo.src }],
};

export default async function RootLayout({ children }: Props) {
  // حاول الحصول على اللغة من الكوكيز أو من المسار
  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value;
  let locale = "en";
  if (cookieLocale === "ar" || cookieLocale === "en") {
    locale = cookieLocale;
  };

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <body>{children}</body>
    </html>
  );
}