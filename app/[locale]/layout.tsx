import "./global.css";
import { AppProvider } from "./AppContext";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";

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
  return [{ locale: "en" }, { locale: "ar" }];
}

export default async function LocaleLayout({
  children,
  params,
}: Props) {
  const { locale } = await params;
  
  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch {
    notFound();
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AppProvider>
        {children}
        <footer>
          {new Date().getFullYear()} © Copyright Amr Abdelhalim
        </footer>
      </AppProvider>
    </NextIntlClientProvider>
  );
}