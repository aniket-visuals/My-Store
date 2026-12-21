import React from "react";
import { Instagram, Linkedin, Youtube, ArrowUp } from "lucide-react";

interface FooterProps {
  scrollToSection: (id: string) => void;
}

export default function Footer({ scrollToSection }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#F5F5F7] border-t border-black/[0.06] text-[#1D1D1F]">
      <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-10 md:gap-8 text-left">
        {/* Brand Column */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <img
                src="https://ik.imagekit.io/nxo4uhz3l/Editors%20Hub%20store/4e2863ea-98d2-4cba-9889-c70dd57563c7.png"
                alt="Editors Hub Logo"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-display font-semibold text-[16px] tracking-[-0.02em] text-[#1D1D1F]">
              Editors Hub Store
            </span>
          </button>

          <p className="text-[13px] text-[#6E6E73] leading-relaxed max-w-[280px]">
            Production-ready scripts, transitions, LUTs, and sound kits crafted
            for video editors and motion designers.
          </p>

          <div className="flex items-center gap-2 pt-1">
            <a
              href="https://x.com/Ankitxed"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-black/[0.06] flex items-center justify-center text-[#1D1D1F]/70 hover:text-[#1D1D1F] transition-colors"
              aria-label="X"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/aniket_visuals/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-black/[0.06] flex items-center justify-center text-[#1D1D1F]/70 hover:text-[#1D1D1F] transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4 stroke-[1.8]" />
            </a>
            <a
              href="https://youtube.com/@aniket_visuals?si=wC2Z8R1CwMmjPLPV"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-black/[0.06] flex items-center justify-center text-[#1D1D1F]/70 hover:text-[#1D1D1F] transition-colors"
              aria-label="YouTube"
            >
              <Youtube className="w-4 h-4 stroke-[1.8]" />
            </a>
            <a
              href="https://www.linkedin.com/in/aniketvisuals/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-white/80 hover:bg-white border border-black/[0.06] flex items-center justify-center text-[#1D1D1F]/70 hover:text-[#1D1D1F] transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-3.5 h-3.5 stroke-[1.8] fill-current" />
            </a>
          </div>
        </div>

        {/* Store Column */}
        <div className="space-y-3.5">
          <h4 className="text-[12px] font-semibold text-[#1D1D1F]">Store</h4>
          <ul className="space-y-2.5 text-[13px] text-[#6E6E73]">
            <li>
              <button
                type="button"
                onClick={() => scrollToSection("shop")}
                className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
              >
                All Kits
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollToSection("faq")}
                className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
              >
                FAQ
              </button>
            </li>
            <li>
              <a href="/about" className="hover:text-[#1D1D1F] transition-colors">
                About
              </a>
            </li>
            <li>
              <a href="/contact" className="hover:text-[#1D1D1F] transition-colors">
                Support
              </a>
            </li>
          </ul>
        </div>

        {/* Policies Column */}
        <div className="space-y-3.5">
          <h4 className="text-[12px] font-semibold text-[#1D1D1F]">Legal</h4>
          <ul className="space-y-2.5 text-[13px] text-[#6E6E73]">
            <li>
              <a href="/privacy" className="hover:text-[#1D1D1F] transition-colors">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/refund" className="hover:text-[#1D1D1F] transition-colors">
                Refund Policy
              </a>
            </li>
            <li>
              <a href="/terms" className="hover:text-[#1D1D1F] transition-colors">
                Terms & Conditions
              </a>
            </li>
          </ul>
        </div>

        {/* Community Column */}
        <div className="space-y-3.5">
          <h4 className="text-[12px] font-semibold text-[#1D1D1F]">Community</h4>
          <ul className="space-y-2.5 text-[13px] text-[#6E6E73]">
            <li>
              <a
                href="https://discord.gg/sxGeT4SCBD"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                Discord
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/aniket_visuals/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://x.com/Ankitxed"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1D1D1F] transition-colors"
              >
                X (Twitter)
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#86868B]">
          <p>© {new Date().getFullYear()} Editors Hub Store. All rights reserved.</p>
          <p>Built by Aniket Visuals</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-[#1D1D1F] font-medium hover:text-[#FC7301] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
