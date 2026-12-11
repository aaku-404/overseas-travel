"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { translate, type Locale } from "@/data/messages";

type HomeTourCarouselProps = {
  children: ReactNode;
  count: number;
  locale: Locale;
};

export default function HomeTourCarousel({
  children,
  count,
  locale,
}: HomeTourCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const paused = hovered || focused || manuallyPaused;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const nextIndex = (index + count) % count;
      const slide = track.children.item(nextIndex);
      if (!(slide instanceof HTMLElement)) return;

      const offset =
        track.scrollLeft +
        slide.getBoundingClientRect().left -
        track.getBoundingClientRect().left;
      track.scrollTo({
        left: offset,
        behavior: reducedMotion ? "auto" : "smooth",
      });
      setActiveIndex(nextIndex);
    },
    [count, reducedMotion],
  );

  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) scrollToSlide(activeIndex + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [activeIndex, count, paused, reducedMotion, scrollToSlide]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((slide, index) => {
      if (!(slide instanceof HTMLElement)) return;
      const distance = Math.abs(
        slide.getBoundingClientRect().left -
          track.getBoundingClientRect().left,
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveIndex(nearestIndex);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setFocused(false);
    }
  }

  return (
    <div
      className="mt-9"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlur}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={translate(locale, "packagesTitle")}
        className="relative"
      >
        <div
          ref={trackRef}
          onScroll={handleScroll}
          aria-live="off"
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </div>

        {count > 1 && (
          <div className="mt-2 flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-slate-500">
              {activeIndex + 1} / {count}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={translate(
                  locale,
                  manuallyPaused ? "resumeCarousel" : "pauseCarousel",
                )}
                onClick={() =>
                  setManuallyPaused((value) => {
                    if (value) setFocused(false);
                    return !value;
                  })
                }
                className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-navy transition hover:border-coral hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                {manuallyPaused ? (
                  <Play className="size-4" aria-hidden="true" />
                ) : (
                  <Pause className="size-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={translate(locale, "previousSlide")}
                onClick={() => scrollToSlide(activeIndex - 1)}
                className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-navy transition hover:border-coral hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={translate(locale, "nextSlide")}
                onClick={() => scrollToSlide(activeIndex + 1)}
                className="flex size-11 items-center justify-center rounded-full bg-navy text-white transition hover:bg-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
