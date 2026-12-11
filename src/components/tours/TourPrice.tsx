"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import { translate, type Locale } from "@/data/messages";
import { useLocale } from "@/components/LocaleProvider";

type TourPriceProps = {
  amount?: number;
  fallback: string;
  showNote?: boolean;
  className?: string;
};

const numberLocales: Record<Locale, string> = {
  en: "en",
  hi: "hi-IN",
  ne: "ne-NP",
  es: "es",
  fr: "fr",
  de: "de",
  ja: "ja-JP",
  ru: "ru",
};

export default function TourPrice({
  amount,
  fallback,
  showNote = false,
  className = "",
}: TourPriceProps) {
  const locale = useLocale();
  const { currency, rates, rateStatus } = useCurrency();

  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return <span className={className}>{fallback}</span>;
  }

  const convertedRate =
    rateStatus === "ready" ? rates[currency] : undefined;
  const displayCurrency = convertedRate ? currency : "NPR";
  const displayedAmount = convertedRate
    ? amount * convertedRate
    : amount;
  const formatted = new Intl.NumberFormat(numberLocales[locale], {
    style: "currency",
    currency: displayCurrency,
    maximumFractionDigits: 0,
  }).format(displayedAmount);

  return (
    <span className={className}>
      <span>{formatted}</span>
      {showNote && (
        <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">
          {displayCurrency === "NPR" && currency !== "NPR"
            ? rateStatus === "loading" || rateStatus === "idle"
              ? translate(locale, "currencyLoading")
              : translate(locale, "currencyUnavailable")
            : currency !== "NPR"
              ? translate(locale, "approximateCurrency")
              : ""}
        </span>
      )}
    </span>
  );
}
