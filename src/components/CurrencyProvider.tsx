"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const supportedCurrencies = [
  { code: "NPR", label: "NPR — Nepalese rupee" },
  { code: "INR", label: "INR — Indian rupee" },
  { code: "USD", label: "USD — US dollar" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "GBP", label: "GBP — British pound" },
] as const;

export type CurrencyCode = (typeof supportedCurrencies)[number]["code"];
type RateStatus = "idle" | "loading" | "ready" | "unavailable";
type Rates = Partial<Record<CurrencyCode, number>>;

type CurrencyContextValue = {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  rates: Rates;
  rateStatus: RateStatus;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const RATE_CACHE_KEY = "ota-npr-rates-v1";
const CURRENCY_KEY = "ota-currency";
const CURRENCY_CHANGED_EVENT = "ota-currency-change";
let inMemoryCurrency: CurrencyCode = "NPR";

function getCurrencySnapshot(): CurrencyCode {
  try {
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    if (savedCurrency && isCurrency(savedCurrency)) {
      inMemoryCurrency = savedCurrency;
    }
  } catch {
    return inMemoryCurrency;
  }
  return inMemoryCurrency;
}

function getServerCurrencySnapshot(): CurrencyCode {
  return "NPR";
}

function subscribeToCurrency(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CURRENCY_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CURRENCY_CHANGED_EVENT, onChange);
  };
}

type CachedRates = {
  rates: Rates;
  expiresAt: number;
};

export function isCurrency(value: string): value is CurrencyCode {
  return supportedCurrencies.some((currency) => currency.code === value);
}

function isCachedRates(value: unknown): value is CachedRates {
  if (!value || typeof value !== "object") return false;
  const cache = value as Partial<CachedRates>;
  return Boolean(
    cache.rates &&
      typeof cache.rates === "object" &&
      typeof cache.expiresAt === "number" &&
      cache.expiresAt > Date.now() &&
      supportedCurrencies.every(
        ({ code }) =>
          typeof cache.rates?.[code] === "number" &&
          Number.isFinite(cache.rates[code]) &&
          cache.rates[code]! > 0,
      ),
  );
}

function readCachedRates(): CachedRates | null {
  try {
    const value = localStorage.getItem(RATE_CACHE_KEY);
    if (!value) return null;
    const cached: unknown = JSON.parse(value);
    return isCachedRates(cached) ? cached : null;
  } catch {
    return null;
  }
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const currency = useSyncExternalStore(
    subscribeToCurrency,
    getCurrencySnapshot,
    getServerCurrencySnapshot,
  );
  const [rates, setRates] = useState<Rates>({ NPR: 1 });
  const [rateStatus, setRateStatus] = useState<RateStatus>("idle");

  const setCurrency = useCallback((value: CurrencyCode) => {
    inMemoryCurrency = value;
    try {
      localStorage.setItem(CURRENCY_KEY, value);
    } catch {
      // The selected currency still works for this visit if storage is unavailable.
    }
    window.dispatchEvent(new Event(CURRENCY_CHANGED_EVENT));
  }, []);

  useEffect(() => {
    if (currency === "NPR") {
      return;
    }

    const controller = new AbortController();
    let timedOut = false;
    let timeout: number | undefined;

    async function loadRates() {
      try {
        const cached = await Promise.resolve().then(readCachedRates);
        if (controller.signal.aborted) return;
        if (cached) {
          setRates(cached.rates);
          setRateStatus("ready");
          return;
        }

        setRateStatus("loading");
        timeout = window.setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, 8000);

        const response = await fetch("https://open.er-api.com/v6/latest/NPR", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Exchange-rate service returned HTTP ${response.status}.`);
        }

        const result: unknown = await response.json();
        if (!result || typeof result !== "object") {
          throw new Error("Exchange-rate service returned invalid data.");
        }

        const data = result as {
          result?: unknown;
          base_code?: unknown;
          time_next_update_unix?: unknown;
          rates?: Record<string, unknown>;
        };
        const expiresAt =
          typeof data.time_next_update_unix === "number"
            ? data.time_next_update_unix * 1000
            : 0;

        if (
          data.result !== "success" ||
          data.base_code !== "NPR" ||
          !data.rates ||
          expiresAt <= Date.now()
        ) {
          throw new Error("Exchange-rate service returned incomplete data.");
        }

        const updatedRates: Rates = { NPR: 1 };
        for (const { code } of supportedCurrencies) {
          const value = data.rates[code];
          if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
            throw new Error(`Exchange-rate data is missing ${code}.`);
          }
          updatedRates[code] = value;
        }

        setRates(updatedRates);
        setRateStatus("ready");
        try {
          localStorage.setItem(
            RATE_CACHE_KEY,
            JSON.stringify({ rates: updatedRates, expiresAt }),
          );
        } catch {
          // A successful conversion does not depend on browser storage.
        }
      } catch {
        if (!controller.signal.aborted || timedOut) {
          setRates({ NPR: 1 });
          setRateStatus("unavailable");
        }
      } finally {
        if (timeout !== undefined) window.clearTimeout(timeout);
      }
    }

    void loadRates();
    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout);
      controller.abort();
    };
  }, [currency]);

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, rates, rateStatus }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider.");
  }
  return context;
}
