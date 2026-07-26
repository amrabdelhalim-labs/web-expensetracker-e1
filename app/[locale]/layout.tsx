import "./global.css";
import { AppProvider } from "./AppContext";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import logo from "./assets/logo.png";
import {
  getDocumentAttributes,
  isAppLocale,
  supportedLocales,
} from "./locale";

type Props = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

type StaticParams = {
  locale: string;
};
export function generateStaticParams(): StaticParams[] {
  return supportedLocales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Expense Tracker",
  description:
    "Expense tracker is a tool designed to help track financial transactions",
  authors: [{ name: "Amr Abdelhalim" }],
  icons: [{ rel: "icon", url: logo.src }],
};

export default async function LocaleLayout({
  children,
  params,
}: Props) {
  const { locale } = await params;

  if (!isAppLocale(locale)) {
    notFound();
  }

  const documentAttributes = getDocumentAttributes(locale);

  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch {
    notFound();
  }

  return (
    <html lang={documentAttributes.lang} dir={documentAttributes.dir}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProvider>
            {children}
            <footer>
              {new Date().getFullYear()} © Copyright Amr Abdelhalim
            </footer>
          </AppProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
