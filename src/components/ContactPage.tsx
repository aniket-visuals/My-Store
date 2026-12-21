import React, { useEffect, useState } from "react";
import { ArrowLeft, Mail, MessageSquare, Instagram, ChevronRight, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { updateMetaTags } from "../utils/seo";

export default function ContactPage() {
  const navigate = useNavigate();
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    updateMetaTags({
      title: "Contact Us — Editors Hub Store",
      description:
        "Get in touch with the Editors Hub Store team for support, business inquiries, or questions about our digital products.",
      url: "https://www.editorshubstore.in/contact",
    });
    window.scrollTo({ top: 0, behavior: "instant" as any });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    const { name, email, subject, message } = formState;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to_email: "admin@editorshubstore.in",
          subject,
          body,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSubmitting(false);
        setIsSubmitted(true);
        setFormState({ name: "", email: "", subject: "", message: "" });
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        throw new Error(data.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setIsSubmitting(false);
      setSubmitError("Unable to send message right now. Please email us directly.");
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F] pt-10 pb-24 sm:pt-14 sm:pb-32">
      <div className="max-w-5xl mx-auto px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer mb-12"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to store</span>
        </button>

        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <p className="text-[14px] font-semibold text-[#FC7301]">Support</p>
          <h1
            className="font-display font-bold tracking-[-0.04em] leading-[1.06] text-[#1D1D1F]"
            style={{ fontSize: "clamp(2.4rem, 5vw, 3.6rem)" }}
          >
            How can we help?
          </h1>
          <p className="text-[17px] text-[#6E6E73] leading-relaxed">
            Questions about downloads, licensing, or collaborations? Reach out directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Contact Channels */}
          <div className="lg:col-span-5 divide-y divide-black/[0.08] border-t border-b border-black/[0.08]">
            <a
              href="mailto:admin@editorshubstore.in"
              className="flex items-center justify-between gap-4 py-5 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Mail className="w-5 h-5 text-[#1D1D1F] shrink-0 stroke-[1.7]" />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#1D1D1F]">
                    Email support
                  </p>
                  <p className="text-[13px] text-[#6E6E73] truncate">
                    admin@editorshubstore.in
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#86868B] group-hover:text-[#FC7301] group-hover:translate-x-0.5 transition-all shrink-0" />
            </a>

            <a
              href="https://discord.gg/sxGeT4SCBD"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 py-5 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <MessageSquare className="w-5 h-5 text-[#1D1D1F] shrink-0 stroke-[1.7]" />
                <div>
                  <p className="text-[15px] font-semibold text-[#1D1D1F]">
                    Discord community
                  </p>
                  <p className="text-[13px] text-[#6E6E73]">
                    Quick help from the community
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#86868B] group-hover:text-[#FC7301] group-hover:translate-x-0.5 transition-all shrink-0" />
            </a>

            <a
              href="https://www.instagram.com/aniket_visuals/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 py-5 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Instagram className="w-5 h-5 text-[#1D1D1F] shrink-0 stroke-[1.7]" />
                <div>
                  <p className="text-[15px] font-semibold text-[#1D1D1F]">
                    Instagram
                  </p>
                  <p className="text-[13px] text-[#6E6E73]">
                    @aniket_visuals
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#86868B] group-hover:text-[#FC7301] group-hover:translate-x-0.5 transition-all shrink-0" />
            </a>
          </div>

          {/* Minimal Message Form */}
          <div className="lg:col-span-7 bg-[#F5F5F7] rounded-[28px] p-7 sm:p-10">
            <h2 className="font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] mb-6">
              Send a message
            </h2>

            {isSubmitted ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-white text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold text-[20px] text-[#1D1D1F]">
                  Message sent
                </h3>
                <p className="text-[14px] text-[#6E6E73]">
                  Thanks for reaching out. We’ll reply as soon as possible.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="name"
                      className="text-[13px] font-medium text-[#1D1D1F]"
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-xl bg-white border border-black/[0.08] text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#FC7301]/30 focus:border-[#FC7301]"
                      placeholder="Your name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="text-[13px] font-medium text-[#1D1D1F]"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState({ ...formState, email: e.target.value })
                      }
                      className="w-full h-11 px-4 rounded-xl bg-white border border-black/[0.08] text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#FC7301]/30 focus:border-[#FC7301]"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="subject"
                    className="text-[13px] font-medium text-[#1D1D1F]"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    required
                    value={formState.subject}
                    onChange={(e) =>
                      setFormState({ ...formState, subject: e.target.value })
                    }
                    className="w-full h-11 px-4 rounded-xl bg-white border border-black/[0.08] text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#FC7301]/30 focus:border-[#FC7301]"
                    placeholder="How can we help?"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="message"
                    className="text-[13px] font-medium text-[#1D1D1F]"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState({ ...formState, message: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-white border border-black/[0.08] text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#FC7301]/30 focus:border-[#FC7301] resize-none"
                    placeholder="Tell us more..."
                  />
                </div>

                {submitError && (
                  <p className="text-[13px] text-red-600 font-medium">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 h-12 px-8 rounded-full bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-[15px] font-medium transition-colors duration-200 disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Sending..." : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
