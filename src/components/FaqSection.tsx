import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Minus, ChevronRight } from "lucide-react";
import { FAQ_DATA } from "../data";

const CATEGORIES = [
  { id: "general", label: "General" },
  { id: "pricing", label: "Pricing" },
  { id: "features", label: "Features" },
  { id: "account", label: "Account" },
  { id: "security", label: "Security" },
];

export default function FaqSection() {
  const [activeCategory, setActiveCategory] = useState("general");
  const [openId, setOpenId] = useState<string | null>("faq-1");

  const toggleAccordion = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const items = FAQ_DATA.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 lg:py-28 bg-white border-t border-black/[0.06]"
    >
      <div className="max-w-3xl mx-auto px-6">
        {/* Centered Header */}
        <div className="text-center max-w-xl mx-auto mb-10 sm:mb-12">
          <p className="text-[14px] font-semibold text-[#FC7301] mb-2">FAQ</p>
          <h2
            className="font-display font-bold text-[#1D1D1F] tracking-[-0.035em] leading-[1.08] text-balance"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Questions, answered.
          </h2>
        </div>

        {/* Segmented Topic Control */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F7] overflow-x-auto max-w-full no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-white text-[#1D1D1F] shadow-sm"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Hairline Accordion List */}
        <div className="border-t border-black/[0.08]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {items.length === 0 ? (
                <p className="text-center py-12 text-[15px] text-[#6E6E73]">
                  No questions in this topic yet.
                </p>
              ) : (
                items.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="border-b border-black/[0.08]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleAccordion(item.id)}
                        className="w-full flex items-center justify-between gap-6 py-5 sm:py-6 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC7301] rounded-lg"
                      >
                        <span className="font-display font-semibold text-[16px] sm:text-[18px] tracking-[-0.015em] text-[#1D1D1F] group-hover:text-[#FC7301] transition-colors">
                          {item.question}
                        </span>
                        <span className="shrink-0 text-[#6E6E73] group-hover:text-[#1D1D1F] transition-colors">
                          {isOpen ? (
                            <Minus className="w-5 h-5 stroke-[1.7]" />
                          ) : (
                            <Plus className="w-5 h-5 stroke-[1.7]" />
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="pb-6 pr-10 text-[15px] leading-[1.65] text-[#6E6E73]">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Quiet Support Link */}
        <div className="mt-12 text-center text-[14px] text-[#6E6E73]">
          <span>Still have a question? </span>
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=admin@editorshubstore.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[#FC7301] hover:text-[#EC4203] font-medium transition-colors"
          >
            <span>Contact support</span>
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </a>
        </div>
      </div>
    </section>
  );
}
