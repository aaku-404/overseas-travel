"use client";

import {
  isLocale,
  supportedLocales,
  translate,
} from "@/data/messages";
import {
  setLocalePreference,
  useLocale,
} from "@/components/LocaleProvider";
import {
  isCurrency,
  supportedCurrencies,
  useCurrency,
} from "@/components/CurrencyProvider";

type LocaleCurrencyControlsProps = {
  className?: string;
};

export default function LocaleCurrencyControls({
  className = "",
}: LocaleCurrencyControlsProps) {
  const locale = useLocale();
  const { currency, setCurrency } = useCurrency();

  function changeLocale(value: string) {
    if (isLocale(value)) setLocalePreference(value);
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <select
        aria-label={translate(locale, "language")}
        value={locale}
        onChange={(event) => changeLocale(event.target.value)}
        className="w-[5.5rem] rounded-md border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white outline-none focus-visible:ring-2 focus-visible:ring-orange-300 disabled:opacity-60"
      >
        {supportedLocales.map((item) => (
          <option key={item.code} value={item.code} className="text-navy">
            {item.nativeLabel}
          </option>
        ))}
      </select>

      <select
        aria-label={translate(locale, "currency")}
        value={currency}
        onChange={(event) => {
          if (isCurrency(event.target.value)) {
            setCurrency(event.target.value);
          }
        }}
        className="w-16 rounded-md border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
      >
        {supportedCurrencies.map((item) => (
          <option key={item.code} value={item.code} className="text-navy">
            {item.code}
          </option>
        ))}
      </select>
    </div>
  );
}
