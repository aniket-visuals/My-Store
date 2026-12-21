import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Film } from "lucide-react";
import { useProducts } from "../hooks/useProducts";
import heroStudioImg from "../assets/images/hero_editing_studio_1797867685523.jpg";

interface SuiteItem {
  index: string;
  title: string;
  subtitle: string;
}

const SUITE_ITEMS: SuiteItem[] = [
  { index: "01", title: "After Effects", subtitle: "Scripts & plugins" },
  { index: "02", title: "Premiere Pro", subtitle: "Transitions & templates" },
  { index: "03", title: "DaVinci Resolve", subtitle: "LUTs & color grades" },
  { index: "04", title: "Audio & 3D", subtitle: "SFX & creator kits" },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Hero() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { products } = useProducts();
  const [imageError, setImageError] = useState(false);

  const featuredProduct = useMemo(() => {
    if (!products || products.length === 0) return null;
    const sorted = [...products].sort((a, b) => {
      if (Boolean(a.isPopular) !== Boolean(b.isPopular)) {
        return a.isPopular ? -1 : 1;
      }
      return (b.rank || 0) - (a.rank || 0);
    });
    return sorted[0];
  }, [products]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFeaturedClick = () => {
    if (featuredProduct?.slug) {
      navigate(`/products/${featuredProduct.slug}`);
      return;
    }
    scrollToSection("shop");
  };

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? { initial: false, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <section
      id="hero"
      className="relative bg-white text-[#18181B] pt-10 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Main Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Copy & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between py-1 lg:py-3">
            <div className="space-y-6 lg:space-y-7">
              {/* Quiet unboxed kicker */}
              <motion.div
                {...reveal(0)}
                className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-zinc-500"
              >
                <span className="text-[#FC7301] font-semibold">Editors Hub Store</span>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span>Digital asset library</span>
              </motion.div>

              {/* Balanced Display Headline */}
              <motion.h1
                {...reveal(0.06)}
                className="font-display font-bold text-[#18181B] tracking-[-0.035em] leading-[1.05] text-balance"
                style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.1rem)" }}
              >
                Precision tools for{" "}
                <span className="text-[#FC7301]">sharper edits.</span>
              </motion.h1>

              {/* Concise Editorial Lead */}
              <motion.p
                {...reveal(0.12)}
                className="text-[16px] sm:text-[17px] leading-[1.6] text-zinc-600 max-w-[42ch] font-normal"
              >
                Production-ready scripts, transitions, LUTs, and sound kits built
                for video editors who want faster timelines and cleaner frames.
              </motion.p>

              {/* Action Row */}
              <motion.div
                {...reveal(0.18)}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection("shop")}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-xl bg-[#18181B] text-white text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#FC7301] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC7301] focus-visible:ring-offset-2 cursor-pointer"
                >
                  <span>Browse Asset Kits</span>
                  <ArrowDownRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection("faq")}
                  className="inline-flex items-center justify-center min-h-[46px] px-5 py-3 rounded-xl border border-zinc-200 bg-white text-[#18181B] text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 cursor-pointer"
                >
                  <span>Read FAQ</span>
                </button>
              </motion.div>
            </div>

            {/* Quiet Unboxed Assurances (aligned to bottom on desktop) */}
            <motion.div
              {...reveal(0.24)}
              className="mt-10 lg:mt-12 pt-5 border-t border-zinc-200/80 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-zinc-500"
            >
              <span>Instant digital delivery</span>
              <span aria-hidden="true" className="text-zinc-300">
                /
              </span>
              <span>Commercial license</span>
              <span aria-hidden="true" className="text-zinc-300">
                /
              </span>
              <span>One-time payment</span>
            </motion.div>
          </div>

          {/* Right Column: Dominant Studio Showcase Image */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-[24px] overflow-hidden bg-[#18181B] border border-zinc-200/70 group"
          >
            {!imageError ? (
              <img
                src={heroStudioImg}
                alt="Minimalist video editing and color grading workstation with reference monitor, aluminum grading dial, and orange braided cable"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-zinc-300 p-8 text-center">
                <Film className="w-10 h-10 text-[#FC7301] stroke-[1.5]" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-white">
                  Editors Hub Studio Suite
                </p>
                <p className="text-sm text-zinc-400 max-w-xs">
                  Scripts, transitions, LUTs, and audio kits ready for your timeline.
                </p>
              </div>
            )}

            {/* Measured Dark Scrim + Live Featured Product Link */}
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

            <button
              type="button"
              onClick={handleFeaturedClick}
              className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FC7301] cursor-pointer"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-[12px] font-medium text-white/75 tracking-wide">
                  {featuredProduct ? "Featured release" : "Explore the collection"}
                </p>
                <p className="font-display text-[18px] sm:text-[22px] font-semibold text-white leading-tight truncate">
                  {featuredProduct ? featuredProduct.name : "Best-Selling Asset Kits"}
                </p>
                {featuredProduct && (
                  <p className="text-[13px] font-mono tabular-nums text-white/85">
                    {featuredProduct.price > 0
                      ? `$${Number(featuredProduct.price).toFixed(2)}`
                      : "Free Download"}
                    {featuredProduct.category
                      ? ` · ${featuredProduct.category.replace(/-/g, " ")}`
                      : ""}
                  </p>
                )}
              </div>

              <span className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#18181B] flex items-center justify-center transition-transform duration-200 group-hover:bg-[#FC7301] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </span>
            </button>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Discipline Strip Below the Hero Split */}
        <motion.div
          {...reveal(0.28)}
          className="mt-10 lg:mt-14 border-t border-b border-zinc-200/80 grid grid-cols-2 lg:grid-cols-4"
        >
          {SUITE_ITEMS.map((item, idx) => {
            const borderClasses =
              idx === 0
                ? "pr-4 sm:pr-6 lg:pl-0 lg:pr-6"
                : idx === 1
                  ? "pl-4 sm:pl-6 border-l border-zinc-200/80 lg:px-6"
                  : idx === 2
                    ? "pr-4 sm:pr-6 border-t border-zinc-200/80 lg:border-t-0 lg:border-l lg:px-6"
                    : "pl-4 sm:pl-6 border-t border-l border-zinc-200/80 lg:border-t-0 lg:pl-6 lg:pr-0";

            return (
              <button
                key={item.index}
                type="button"
                onClick={() => scrollToSection("shop")}
                className={`group flex items-start justify-between gap-3 py-5 text-left transition-colors duration-200 hover:bg-zinc-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FC7301] cursor-pointer ${borderClasses}`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums text-[12px] text-[#FC7301] font-semibold">
                      {item.index}
                    </span>
                    <span className="font-display text-[15px] font-semibold text-[#18181B] truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[13px] text-zinc-500 pl-6 truncate">
                    {item.subtitle}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5 transition-all duration-200 group-hover:text-[#FC7301] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
