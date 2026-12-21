import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronRight, Monitor } from "lucide-react";
import heroAppleDisplayImg from "../assets/images/hero_apple_studio_display_1797868025162.jpg";

const EASE_APPLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const reveal = (delay = 0, y = 14) =>
    shouldReduceMotion
      ? { initial: false, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: EASE_APPLE },
        };

  return (
    <section
      id="hero"
      className="relative bg-white text-[#1D1D1F] overflow-hidden pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20"
    >
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center">
        {/* Centered Apple-style Keynote Stack */}
        <motion.p
          {...reveal(0, 10)}
          className="text-[15px] sm:text-[17px] font-semibold tracking-[-0.015em] text-[#1D1D1F] mb-3"
        >
          Editors Hub Store
        </motion.p>

        <motion.h1
          {...reveal(0.06, 14)}
          className="font-display font-bold tracking-[-0.04em] leading-[1.03] text-[#1D1D1F] text-balance max-w-4xl"
          style={{ fontSize: "clamp(2.75rem, 6vw, 4.9rem)" }}
        >
          Built for pro edits.
        </motion.h1>

        <motion.p
          {...reveal(0.12, 14)}
          className="mt-4 sm:mt-5 text-[18px] sm:text-[21px] font-normal leading-[1.45] tracking-[-0.012em] text-[#6E6E73] max-w-[44ch] text-balance"
        >
          Scripts, transitions, LUTs, and sound kits engineered for faster
          timelines.
        </motion.p>

        {/* Minimal Action Duo */}
        <motion.div
          {...reveal(0.18, 12)}
          className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-6"
        >
          <button
            type="button"
            onClick={() => scrollToSection("shop")}
            className="inline-flex items-center justify-center min-h-[44px] px-7 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#FC7301] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC7301] focus-visible:ring-offset-2 cursor-pointer"
          >
            Shop kits
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("faq")}
            className="group inline-flex items-center justify-center gap-0.5 min-h-[44px] px-2 py-2 text-[15px] font-medium text-[#FC7301] hover:text-[#EC4203] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC7301] focus-visible:ring-offset-2 rounded-lg cursor-pointer"
          >
            <span>Read FAQ</span>
            <ChevronRight
              className="w-4 h-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </motion.div>

        {/* Seamless Pure-White Studio Display Showcase */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.22, ease: EASE_APPLE }}
          className="relative w-full max-w-5xl mt-10 sm:mt-12 lg:mt-14"
        >
          {!imageError ? (
            <div className="relative w-full aspect-[16/9]">
              <img
                src={heroAppleDisplayImg}
                alt="Minimalist aluminum studio display showing a dark video editing timeline with a single orange playhead and a machined rotary color-grading dial on a pure white background"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-contain select-none"
              />
              {/* Edge feathering so the off-white studio cyclorama melts invisibly into #FFFFFF */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent"
              />
            </div>
          ) : (
            <div className="w-full aspect-[16/9] rounded-3xl bg-[#F5F5F7] flex flex-col items-center justify-center gap-3 text-[#6E6E73] p-8">
              <Monitor className="w-10 h-10 text-[#1D1D1F] stroke-[1.5]" aria-hidden="true" />
              <p className="text-base font-medium text-[#1D1D1F]">
                Editors Hub Creative Suite
              </p>
            </div>
          )}
        </motion.div>

        {/* Quiet Unboxed Compatibility Footer Line */}
        <motion.div
          {...reveal(0.32, 8)}
          className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#86868B]"
        >
          <span>After Effects</span>
          <span aria-hidden="true" className="text-zinc-300">
            ·
          </span>
          <span>Premiere Pro</span>
          <span aria-hidden="true" className="text-zinc-300">
            ·
          </span>
          <span>DaVinci Resolve</span>
          <span aria-hidden="true" className="text-zinc-300">
            ·
          </span>
          <span>Instant digital download</span>
        </motion.div>
      </div>
    </section>
  );
}
