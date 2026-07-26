export const supportedLocales = ["en", "ar"] as const;

export type AppLocale = (typeof supportedLocales)[number];

export function isAppLocale(locale: string): locale is AppLocale {
  return supportedLocales.includes(locale as AppLocale);
}

export function getDocumentAttributes(locale: AppLocale) {
  return {
    lang: locale,
    dir: locale === "ar" ? ("rtl" as const) : ("ltr" as const),
  };
}
