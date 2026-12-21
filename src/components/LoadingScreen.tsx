import React from "react";
import { motion, useReducedMotion } from "motion/react";

interface LoadingScreenProps {
  fullScreen?: boolean;
  message?: string;
}

export default function LoadingScreen({
  fullScreen = false,
  message = "Loading assets...",
}: LoadingScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerClass = fullScreen
    ? "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 backdrop-blur-xl"
    : "min-h-[60vh] flex flex-col items-center justify-center w-full bg-white";

  return (
    <div className={containerClass}>
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center px-6"
      >
        <div
          className="w-7 h-7 rounded-full border-2 border-[#1D1D1F]/15 border-t-[#1D1D1F] animate-spin mb-5"
          aria-hidden="true"
        />
        <p className="text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
          Editors Hub Store
        </p>
        {message && (
          <p className="text-[13px] text-[#6E6E73] mt-1">{message}</p>
        )}
      </motion.div>
    </div>
  );
}
