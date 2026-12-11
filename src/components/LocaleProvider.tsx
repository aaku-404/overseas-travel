"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { isLocale, type Locale } from "@/data/messages";

const LOCALE_KEY = "ota-locale";
const LOCALE_CHANGED_EVENT = "ota-locale-change";
let inMemoryLocale: Locale = "en";

const LocaleContext = createContext<Locale>("en");

function getLocaleSnapshot(): Locale {
  try {
    const savedLocale = localStorage.getItem(LOCALE_KEY);
    if (savedLocale && isLocale(savedLocale)) {
      inMemoryLocale = savedLocale;
    }
  } catch {
    return inMemoryLocale;
  }
  return inMemoryLocale;
}

function getServerLocaleSnapshot(): Locale {
  return "en";
}

function subscribeToLocale(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LOCALE_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCALE_CHANGED_EVENT, onChange);
  };
}

export function setLocalePreference(locale: Locale) {
  inMemoryLocale = locale;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // The selection remains active for this visit if storage is unavailable.
  }
  window.dispatchEvent(new Event(LOCALE_CHANGED_EVENT));
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getLocaleSnapshot,
    getServerLocaleSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
