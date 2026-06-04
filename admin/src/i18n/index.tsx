import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import enUS from "./en-US.json";
import zhCN from "./zh-CN.json";

export type Locale = "en-US" | "zh-CN";
type Messages = typeof enUS;

const messages: Record<Locale, Messages> = { "en-US": enUS, "zh-CN": zhCN };

const I18nContext = createContext<{
  locale: Locale;
  t: (key: keyof Messages, fallback?: string) => string;
  setLocale: (l: Locale) => void;
}>({ locale: "zh-CN", t: (k) => k, setLocale: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("zh-CN");

  const t = useCallback(
    (key: keyof Messages, fallback?: string) => messages[locale][key] || fallback || key,
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, t, setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
