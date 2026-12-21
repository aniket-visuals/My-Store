import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  ArrowRight,
  Sparkles,
  User,
  Check,
  Download,
  Heart,
  Package,
  Settings,
} from "lucide-react";
import { Product } from "../types";
import { useProducts } from "../hooks/useProducts";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { getUserProfile } from "../services/authService";

interface NavbarProps {
  cart: Product[];
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  openProductPreview: (product: Product) => void;
  scrollToSection: (id: string) => void;
  isLoggedIn: boolean;
  userEmail: string;
  wishlist?: Product[];
  onOpenCheckout?: () => void;
}

export default function Navbar({
  cart,
  removeFromCart,
  clearCart: _clearCart,
  openProductPreview,
  scrollToSection,
  isLoggedIn,
  userEmail,
  onOpenCheckout
}: NavbarProps) {
  const { products: PRODUCTS_DATA } = useProducts();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);
  const [copiedKit, setCopiedKit] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState<string>(
    auth.currentUser?.displayName || (userEmail ? userEmail.split("@")[0] : "Aniket Visuals")
  );
  const [isAdminUser, setIsAdminUser] = useState<boolean>(
    userEmail === "aniketrajcargal123@gmail.com" || auth.currentUser?.email === "aniketrajcargal123@gmail.com"
  );

  useEffect(() => {
    let isMounted = true;

    const fetchCurrentProfile = async () => {
      const current = auth.currentUser;
      if (!current?.uid) {
        if (isMounted) {
          setProfileName(userEmail ? userEmail.split("@")[0] : "Aniket Visuals");
          setIsAdminUser(userEmail === "aniketrajcargal123@gmail.com");
        }
        return;
      }

      // Check admin status
      if (current.email === "aniketrajcargal123@gmail.com" || userEmail === "aniketrajcargal123@gmail.com") {
        if (isMounted) setIsAdminUser(true);
      } else {
        try {
          const adminDoc = await getDoc(doc(db, "admins", current.uid));
          if (isMounted) setIsAdminUser(adminDoc.exists());
        } catch {
          if (isMounted) setIsAdminUser(false);
        }
      }

      try {
        const p = await getUserProfile(current.uid);
        if (isMounted && p) {
          setProfileName(p.displayName || current.displayName || current.email?.split("@")[0] || "Aniket Visuals");
        }
      } catch (err) {
        if (isMounted) {
          setProfileName(current.displayName || current.email?.split("@")[0] || "Aniket Visuals");
        }
      }
    };

    fetchCurrentProfile();

    const handleProfileUpdate = () => {
      fetchCurrentProfile();
    };
    window.addEventListener("profileUpdated", handleProfileUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("profileUpdated", handleProfileUpdate);
    };
  }, [isLoggedIn, userEmail, auth.currentUser?.uid]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".profile-dropdown-container")) {
        setIsProfileOpen(false);
      }
    };
    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen]);

  const getUserAvatarUrl = () => {
    return auth.currentUser?.photoURL || null;
  };

  const getInitials = () => {
    const name = profileName || auth.currentUser?.displayName || userEmail || "My Account";
    return name.charAt(0).toUpperCase();
  };

  // Filter products based on search query
  const filteredProducts = searchQuery.trim()
    ? PRODUCTS_DATA.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : PRODUCTS_DATA.slice(0, 3); // Quick suggestions

  const handleCopyLink = () => {
    navigator.clipboard.writeText("https://aniketvisuals.com/free-starter-kit");
    setCopiedKit(true);
    setTimeout(() => setCopiedKit(false), 2000);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (onOpenCheckout) {
      onOpenCheckout();
    } else {
      navigate("/checkout");
    }
  };

  return (
    <>
      <header className="sticky top-6 z-40 w-full flex justify-center px-4 transition-all duration-300">
        <div className="w-full max-w-5xl bg-white/80 backdrop-blur-xl border border-[#E4E4E7]/80 shadow-[0_8px_40px_rgb(0,0,0,0.06)] rounded-full h-16 px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => scrollToSection("hero")}
            className="flex items-center space-x-2.5 group cursor-pointer shrink-0"
          >
            <div className="w-11 h-11 flex items-center justify-center shrink-0 relative rounded-md">
              <img
                src="https://ik.imagekit.io/nxo4uhz3l/Editors%20Hub%20store/4e2863ea-98d2-4cba-9889-c70dd57563c7.png"
                alt="Editors Hub Logo"
                className="w-full h-full object-contain origin-center group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col items-start justify-center hidden sm:flex">
              <span className="font-display font-bold tracking-tight text-[15px] text-black leading-none">
                Editors Hub
              </span>
            </div>
          </button>

          {/* Desktop Navigation - Centered Pill Style */}
          <nav className="hidden md:flex items-center space-x-0.5 lg:space-x-1 absolute left-1/2 -translate-x-1/2">
            <button
              onClick={() => scrollToSection("hero")}
              className="text-[13px] lg:text-sm font-medium text-[#71717A] hover:text-black hover:bg-black/5 px-3 lg:px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection("shop")}
              className="text-[13px] lg:text-sm font-medium text-[#71717A] hover:text-black hover:bg-black/5 px-3 lg:px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              Shop
            </button>
            <button
              onClick={() => scrollToSection("why-us")}
              className="text-[13px] lg:text-sm font-medium text-[#71717A] hover:text-black hover:bg-black/5 px-3 lg:px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              About
            </button>
            <button
              onClick={() => scrollToSection("faq")}
              className="text-[13px] lg:text-sm font-medium text-[#71717A] hover:text-black hover:bg-black/5 px-3 lg:px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              FAQ
            </button>
          </nav>

        {/* Action Controls */}
        <div className="flex items-center space-x-4">
          {/* Spotlight Search Toggle */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors text-black/80"
            title="Search assets"
          >
            <Search className="w-5 h-5 stroke-[1.8]" />
          </button>

          {/* Account Portal Sign In / Account status with LinkedIn-style dropdown popup */}
          {isLoggedIn ? (
            <div className="relative profile-dropdown-container">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="hidden md:flex items-center space-x-2 border border-black/10 text-black/80 hover:bg-black/5 text-xs font-semibold pl-2 pr-4 py-1.5 rounded-full transition-all cursor-pointer"
              >
                {getUserAvatarUrl() ? (
                  <img
                    src={getUserAvatarUrl()!}
                    alt="Profile"
                    className="w-6 h-6 rounded-full object-cover border border-black/5"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-primary to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                    {getInitials()}
                  </div>
                )}
                <span className="max-w-[120px] truncate">
                  {profileName || auth.currentUser?.displayName || auth.currentUser?.email?.split("@")[0] || "My Account"}
                </span>
                <span
                  className="text-[9px] text-black/40 transition-transform duration-200"
                  style={{
                    transform: isProfileOpen ? "rotate(180deg)" : "none",
                  }}
                >
                  ▼
                </span>
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 mt-3.5 w-[330px] sm:w-[350px] bg-white rounded-[26px] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.18)] border border-black/10 p-5 text-left z-50 font-sans"
                  >
                    {/* Top triangle pointer notch */}
                    <div className="absolute -top-2 right-14 w-4 h-4 bg-white border-t border-l border-black/10 transform rotate-45 z-10 rounded-tl-[2px]" />

                    {/* Header Profile Section */}
                    <div className="flex items-center space-x-3.5 relative z-20">
                      {getUserAvatarUrl() ? (
                        <img
                          src={getUserAvatarUrl()!}
                          alt="Profile Avatar"
                          className="w-14 h-14 rounded-full object-cover bg-black/5 border border-black/10 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#111111] border border-black/10 flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
                          {/* Signature Gold A with Star */}
                          <svg viewBox="0 0 100 100" className="w-9 h-9" fill="none">
                            <path
                              d="M28 78L48 24H52L72 78H59L54 62H42L45 53H51L48 40L37 78H28Z"
                              fill="#F5A623"
                            />
                            <path
                              d="M66 22L67.5 27.5L73 29L67.5 30.5L66 36L64.5 30.5L59 29L64.5 27.5L66 22Z"
                              fill="#F5A623"
                            />
                          </svg>
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-lg text-black truncate leading-snug tracking-tight">
                          {profileName ||
                            auth.currentUser?.displayName ||
                            (userEmail ? userEmail.split("@")[0] : "Aniket Visuals")}
                        </h4>
                        <p className="text-sm font-medium text-slate-500 leading-tight mt-0.5">
                          {isAdminUser ? "Admin" : "Member"}
                        </p>
                      </div>
                    </div>

                    {/* 2x2 Grid of Actions matching design */}
                    <div className="grid grid-cols-2 gap-3 mt-5 relative z-20">
                      {/* Profile */}
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate("/portal");
                        }}
                        className="bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 active:bg-slate-100 rounded-2xl py-3.5 px-4 flex items-center gap-3 transition-all cursor-pointer group text-left"
                      >
                        <User className="w-5 h-5 text-black shrink-0 stroke-[1.8]" />
                        <span className="text-sm font-semibold text-black">Profile</span>
                      </button>

                      {/* My Orders (Highlighted in orange accent as shown in design) */}
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate("/portal", { state: { tab: "orders" } });
                        }}
                        className="bg-[#fff8f2] border border-[#ff8833]/70 hover:bg-[#fff2e6] active:bg-[#ffeade] rounded-2xl py-3.5 px-4 flex items-center gap-3 transition-all cursor-pointer group text-left shadow-xs"
                      >
                        <Package className="w-5 h-5 text-[#ff6600] shrink-0 stroke-[1.8]" />
                        <span className="text-sm font-semibold text-[#ff6600]">My Orders</span>
                      </button>

                      {/* Wishlist */}
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate("/portal", { state: { tab: "wishlist" } });
                        }}
                        className="bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 active:bg-slate-100 rounded-2xl py-3.5 px-4 flex items-center gap-3 transition-all cursor-pointer group text-left"
                      >
                        <Heart className="w-5 h-5 text-black shrink-0 stroke-[1.8]" />
                        <span className="text-sm font-semibold text-black">Wishlist</span>
                      </button>

                      {/* Settings */}
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate("/portal", { state: { tab: "settings" } });
                        }}
                        className="bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 active:bg-slate-100 rounded-2xl py-3.5 px-4 flex items-center gap-3 transition-all cursor-pointer group text-left"
                      >
                        <Settings className="w-5 h-5 text-black shrink-0 stroke-[1.8]" />
                        <span className="text-sm font-semibold text-black">Settings</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => navigate("/portal")}
              className="hidden md:flex items-center space-x-2 border border-black/10 text-black/80 hover:bg-black/5 text-xs font-semibold px-4 py-2.5 rounded-full transition-all cursor-pointer"
            >
              <User className="w-4 h-4 text-black/60" />
              <span>Login</span>
            </button>
          )}

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors text-black"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
      </header>

      {/* --- MODALS & DRAWER REVIEWS --- */}

      {/* SEARCH SPOTLIGHT OVERLAY */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, y: -20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden"
            >
              <div className="flex items-center px-5 border-b border-black/5 h-16">
                <Search className="w-5 h-5 text-black/40 mr-3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search Premiere LUTs, After Effects, Sound Rises..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-black placeholder-black/30 outline-none text-base"
                  autoFocus
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="text-xs bg-black/5 px-2.5 py-1.5 rounded-md text-black/60 hover:bg-black/10"
                >
                  ESC
                </button>
              </div>

              <div className="p-4 max-h-[360px] overflow-y-auto">
                <p className="text-[10px] text-black/40 font-mono uppercase tracking-wider mb-3 px-2">
                  {searchQuery ? "Search Results" : "Top Assets Today"}
                </p>

                <div className="space-y-1">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        openProductPreview(product);
                      }}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-black/5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={product.image || undefined}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-black/5"
                        />
                        <div>
                          <p className="text-sm font-semibold text-black leading-tight">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-black/50 mt-0.5">
                            {product.fileType} • {product.fileSize}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full bg-brand-bg border border-black/5 ${product.price === 0 ? "text-emerald-600 font-bold" : ""}`}>
                        {product.price === 0 ? "FREE" : `$${product.price}`}
                      </span>
                    </div>
                  ))}

                  {filteredProducts.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-sm text-black/50">
                        No assets match "{searchQuery}"
                      </p>
                      <button
                        onClick={() => setSearchQuery("")}
                        className="text-xs text-black font-semibold mt-2 underline"
                      >
                        Reset search filter
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="py-3 px-5 border-t border-black/5 bg-brand-bg flex justify-between items-center text-xs text-black/50">
                <span>
                  Select an asset to view quick file details & play preview
                </span>
                <span className="font-mono">Editors Hub v1.0.4</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SHOPPING CART DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10"
            >
              <div className="h-20 border-b border-black/5 px-6 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <ShoppingCart className="w-5 h-5 text-black" />
                  <span className="font-display font-bold text-lg text-black">
                    Your Cart
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-black/5 font-mono">
                    {cart.length}
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-12 h-12 rounded-full bg-brand-bg flex items-center justify-center mx-auto mb-4 border border-black/5">
                      <ShoppingCart className="w-6 h-6 text-black/40" />
                    </div>
                    <p className="text-sm font-semibold text-black">
                      Your cart is empty
                    </p>
                    <p className="text-xs text-black/50 mt-1 max-w-[200px] mx-auto">
                      Explore our premium marketplace assets and speed up your
                      workflow today.
                    </p>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        scrollToSection("shop");
                      }}
                      className="mt-6 text-xs font-semibold uppercase tracking-wider bg-brand-primary text-white px-6 py-2.5 rounded-full hover:bg-brand-accent"
                    >
                      Shop Assets Now
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start space-x-4 p-3 rounded-xl border border-black/5 hover:border-black/10 transition-all group"
                    >
                      <img
                        src={item.image || undefined}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover bg-black/5 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-black leading-snug truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-black/40 font-mono mt-0.5">
                          {item.fileType} • {item.fileSize}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className={`text-sm font-semibold ${item.price === 0 ? "text-emerald-600 font-bold" : ""}`}>
                            {item.price === 0 ? "FREE" : `$${item.price}`}
                          </span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-xs text-brand-accent hover:underline font-mono"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-black/10 bg-brand-bg p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-black/60">Subtotal</span>
                    <span className="font-bold text-black text-lg">
                      {cart.reduce((total, p) => total + p.price, 0) === 0
                        ? "FREE"
                        : `$${cart.reduce((total, p) => total + p.price, 0)}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-black/50 text-center flex items-center justify-center gap-1.5 font-mono">
                    <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                    Instant file download triggers upon payment complete
                  </div>

                  <button
                    onClick={handleCheckout}
                    className="w-full bg-brand-primary text-white py-3.5 rounded-full font-semibold hover:bg-brand-accent transition-colors flex items-center justify-center space-x-2.5 cursor-pointer shadow-md"
                  >
                    <span>Complete Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE EXPANDED MENU DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[100] md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="relative w-72 bg-white h-full flex flex-col z-10"
            >
              <div className="h-20 border-b border-black/5 px-6 flex items-center justify-between">
                <span className="font-display font-bold text-lg text-black">
                  Menu Navigation
                </span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 px-6 py-8 space-y-6 flex flex-col">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    scrollToSection("hero");
                  }}
                  className="text-left font-display font-bold text-xl text-black hover:opacity-75 transition-opacity"
                >
                  Home
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    scrollToSection("shop");
                  }}
                  className="text-left font-display font-bold text-xl text-black hover:opacity-75 transition-opacity"
                >
                  Shop Assets
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    scrollToSection("why-us");
                  }}
                  className="text-left font-display font-bold text-xl text-black hover:opacity-75 transition-opacity"
                >
                  About Studio
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    scrollToSection("faq");
                  }}
                  className="text-left font-display font-bold text-xl text-black hover:opacity-75 transition-opacity"
                >
                  FAQ
                </button>

                <hr className="border-black/5 my-4" />

                {isLoggedIn ? (
                  <div className="space-y-3 mt-auto">
                    <p className="text-xs text-black/50 font-mono text-center">
                      Logged in as {userEmail}
                    </p>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/portal", { state: { tab: "orders" } });
                      }}
                      className="w-full text-center bg-brand-primary text-white py-3 rounded-full text-xs font-semibold hover:bg-brand-accent flex items-center justify-center space-x-2"
                    >
                      <Package className="w-4 h-4" />
                      <span>My Orders</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/portal");
                      }}
                      className="w-full text-center border border-black/10 py-2.5 rounded-full text-xs font-semibold hover:bg-black/5"
                    >
                      Manage Profile
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate("/portal");
                    }}
                    className="w-full text-center bg-brand-primary text-white py-3 rounded-full text-xs font-semibold hover:bg-brand-accent mt-auto flex items-center justify-center space-x-2"
                  >
                    <User className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GET STARTED OVERLAY MODAL */}
      <AnimatePresence>
        {isGetStartedOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGetStartedOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden z-10"
            >
              <div className="p-8">
                <div className="flex items-center space-x-2 inline-flex bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full text-xs font-semibold mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Complimentary Starter Kit</span>
                </div>

                <h3 className="font-display font-bold text-2xl text-black">
                  Accelerate Your Visual Craft
                </h3>
                <p className="text-sm text-black/60 mt-2 leading-relaxed">
                  Join 5,000+ top motion designers and editors. Register a
                  global designer account and claim our exclusive free bundle
                  containing:
                </p>

                <div className="mt-5 space-y-2.5">
                  {[
                    "5 Aether cinematic impact hits (24-bit WAV)",
                    "3 Essential MOGRT lower-thirds with auto resizing",
                    "2 PremiumBlock cine-color grades (Rec.709 Cube)",
                    "High resolution foley loop assets",
                  ].map((benefit, idx) => (
                    <div
                      key={idx}
                      className="flex items-start text-xs font-medium text-black"
                    >
                      <div className="w-5 h-5 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary mr-2.5 mt-0.5 shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-black/5 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleCopyLink}
                    className="flex-1 border border-black/10 px-5 py-3 rounded-full text-xs font-semibold hover:bg-black/5 flex items-center justify-center space-x-2"
                  >
                    <Download className="w-4 h-4 text-black/60" />
                    <span>
                      {copiedKit ? "Link Copied!" : "Copy Bundle Link"}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      setIsGetStartedOpen(false);
                      scrollToSection("shop");
                    }}
                    className="flex-1 bg-brand-primary text-white px-5 py-3 rounded-full text-xs font-semibold hover:bg-brand-accent flex items-center justify-center space-x-1.5"
                  >
                    <span>Browse Premium Assets</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="bg-brand-bg px-8 py-4 border-t border-black/5 text-[11px] text-black/40 text-center">
                Signing up registers you for our weekly product catalog
                expansion releases.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
