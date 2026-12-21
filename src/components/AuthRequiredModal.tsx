import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Eye, EyeOff, AlertTriangle, Check } from "lucide-react";
import {
  googleSignIn,
  emailSignIn,
  emailSignUp,
  checkUsernameAvailability,
} from "../services/authService";
import { Product } from "../types";

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null;
}

const EASE_APPLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function AuthRequiredModal({
  isOpen,
  onClose,
  onSuccess,
  product,
}: AuthRequiredModalProps) {
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "loading" | "available" | "taken"
  >("idle");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === "signup" && username.trim().length >= 3) {
      setUsernameStatus("loading");
      const timer = setTimeout(async () => {
        try {
          const isAvail = await checkUsernameAvailability(username.trim());
          setUsernameStatus(isAvail ? "available" : "taken");
        } catch {
          setUsernameStatus("idle");
        }
      }, 350);
      return () => clearTimeout(timer);
    } else {
      setUsernameStatus("idle");
    }
  }, [username, activeTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = origOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await googleSignIn();
      if (res?.user) {
        setSuccessMsg("Signed in successfully.");
        setTimeout(() => {
          onSuccess();
        }, 350);
      }
    } catch (err: any) {
      console.error("Google sign in error:", err);
      if (err.code !== "auth/popup-closed-by-user") {
        setErrorMsg(err.message || "Failed to sign in with Google.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      if (activeTab === "signin") {
        await emailSignIn(email.trim(), password);
        setSuccessMsg("Signed in successfully.");
        setTimeout(() => {
          onSuccess();
        }, 350);
      } else {
        if (!name.trim()) {
          setErrorMsg("Please enter your full name.");
          setIsLoading(false);
          return;
        }
        if (usernameStatus === "taken") {
          setErrorMsg("That username is already taken.");
          setIsLoading(false);
          return;
        }
        await emailSignUp(email.trim(), password, name.trim(), username.trim());
        setSuccessMsg("Account created. You can now sign in.");
        setActiveTab("signin");
      }
    } catch (err: any) {
      console.error("Email auth error:", err);
      if (err.message === "EMAIL_NOT_VERIFIED") {
        setErrorMsg(
          "Please verify your email address before signing in. Check your inbox."
        );
      } else {
        setErrorMsg(
          err.message || "Authentication failed. Please check your credentials."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/35 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2, ease: EASE_APPLE }}
          className="relative w-full max-w-md bg-white rounded-[28px] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.25)] border border-black/[0.06] overflow-hidden z-10 p-7 sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center mb-6">
            <h3 className="font-display font-bold text-[24px] text-[#1D1D1F] tracking-[-0.025em]">
              {activeTab === "signin" ? "Sign in to continue" : "Create account"}
            </h3>
            <p className="text-[14px] text-[#6E6E73] mt-1">
              Access your purchases and instant downloads anytime.
            </p>
          </div>

          {product && (
            <div className="mb-5 p-3 rounded-2xl bg-[#F5F5F7] flex items-center gap-3">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[#1D1D1F] truncate">
                  {product.name}
                </p>
                <p className="text-[12px] text-[#6E6E73] tabular-nums">
                  {product.price === 0 ? "Free" : `$${product.price}`} · Instant delivery
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl text-[13px] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-[13px] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="w-full h-11 bg-white hover:bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.12] font-medium rounded-full text-[14px] transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-black/[0.08]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-[12px] text-[#86868B]">or</span>
            </div>
          </div>

          <div className="grid grid-cols-2 p-1 bg-[#F5F5F7] rounded-full mb-4 text-[13px] font-medium">
            <button
              type="button"
              onClick={() => {
                setActiveTab("signin");
                setErrorMsg(null);
              }}
              className={`h-8 rounded-full transition-all cursor-pointer ${
                activeTab === "signin"
                  ? "bg-white text-[#1D1D1F] shadow-sm"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("signup");
                setErrorMsg(null);
              }}
              className={`h-8 rounded-full transition-all cursor-pointer ${
                activeTab === "signup"
                  ? "bg-white text-[#1D1D1F] shadow-sm"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            {activeTab === "signup" && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-[14px] text-[#1D1D1F] placeholder-[#86868B] outline-none transition-colors"
                />
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) =>
                      setUsername(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                      )
                    }
                    className="w-full h-11 pl-4 pr-10 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-[14px] text-[#1D1D1F] placeholder-[#86868B] outline-none transition-colors"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {usernameStatus === "available" && (
                      <Check className="w-4 h-4 text-emerald-600" />
                    )}
                    {usernameStatus === "taken" && (
                      <X className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
              </>
            )}

            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-[14px] text-[#1D1D1F] placeholder-[#86868B] outline-none transition-colors"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-4 pr-10 rounded-xl bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#FC7301] text-[14px] text-[#1D1D1F] placeholder-[#86868B] outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 mt-2 rounded-full bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isLoading
                ? "Please wait..."
                : activeTab === "signin"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
