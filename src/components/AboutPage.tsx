import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { updateMetaTags } from "../utils/seo";
import { ArrowLeft } from "lucide-react";

const VALUES = [
  {
    index: "01",
    title: "Crafted for quality",
    description:
      "Every script, LUT, template, and sound effect is built and tested in real commercial timelines before release.",
  },
  {
    index: "02",
    title: "Engineered for speed",
    description:
      "Clean, drag-and-drop workflows designed to cut repetitive setup so you spend more time on story and pacing.",
  },
  {
    index: "03",
    title: "Made by editors",
    description:
      "Created by Aniket Visuals for video editors and motion designers worldwide, with ongoing updates included.",
  },
];

export default function AboutPage() {
  const navigate = useNavigate();

  useEffect(() => {
    updateMetaTags({
      title: "About Us — Editors Hub Store",
      description:
        "Learn more about Editors Hub Store and our mission to provide the best digital assets for video editors and motion designers.",
      url: "https://www.editorshubstore.in/about",
    });
    window.scrollTo({ top: 0, behavior: "instant" as any });
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F]">
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-24 sm:pt-14 sm:pb-32">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer mb-14"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to store</span>
        </button>

        {/* Centered Editorial Intro */}
        <div className="text-center max-w-3xl mx-auto space-y-5 pb-20 border-b border-black/[0.08]">
          <p className="text-[14px] font-semibold text-[#FC7301]">About</p>
          <h1
            className="font-display font-bold tracking-[-0.04em] leading-[1.05] text-[#1D1D1F] text-balance"
            style={{ fontSize: "clamp(2.4rem, 5.2vw, 4rem)" }}
          >
            Built for editors who care about every frame.
          </h1>
          <p className="text-[18px] sm:text-[20px] leading-[1.55] text-[#6E6E73] max-w-[48ch] mx-auto">
            Editors Hub Store builds clean, reliable digital tools that help
            creators finish sharper edits faster.
          </p>
        </div>

        {/* Story Split */}
        <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-center py-20 border-b border-black/[0.08]">
          <div className="md:col-span-5">
            <h2 className="font-display font-bold text-[28px] sm:text-[34px] tracking-[-0.03em] leading-tight text-[#1D1D1F]">
              Our story
            </h2>
          </div>
          <div className="md:col-span-7 space-y-5 text-[16px] leading-[1.7] text-[#6E6E73]">
            <p>
              Editors Hub started as a small personal library by Aniket Visuals
              to share custom-built tools, presets, and motion templates with
              fellow editors.
            </p>
            <p>
              Today, it serves creators worldwide with production-tested scripts,
              LUTs, sound effects, and templates engineered for After Effects,
              Premiere Pro, and DaVinci Resolve.
            </p>
          </div>
        </div>

        {/* Clean 3-Column Principles */}
        <div className="pt-20">
          <h2 className="font-display font-bold text-[28px] sm:text-[34px] tracking-[-0.03em] text-[#1D1D1F] mb-12">
            What guides every release
          </h2>
          <div className="grid sm:grid-cols-3 gap-10">
            {VALUES.map((item) => (
              <div key={item.index} className="space-y-3">
                <p className="font-mono text-[12px] font-medium text-[#FC7301] tabular-nums">
                  {item.index}
                </p>
                <h3 className="font-display font-semibold text-[19px] tracking-[-0.015em] text-[#1D1D1F]">
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[1.65] text-[#6E6E73]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
