import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  User,
  Check,
  Heart,
  Package,
  Settings,
  ChevronDown,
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

const EASE_APPLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Navbar({
  cart,
  removeFromCart,
  clearCart: _clearCart,
  openProductPreview,
  scrollToSection,
  isLoggedIn,
  userEmail,
  onOpenCheckout,
}: NavbarProps) {
  const { products: PRODUCTS_DATA } = useProducts();
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState<string>(
    auth.currentUser?.displayName || (userEmail ? userEmail.split("@")[0] : "Account")
  );
  const [isAdminUser, setIsAdminUser] = useState<boolean>(
    userEmail === "aniketrajcargal123@gmail.com" ||
      auth.currentUser?.email === "aniketrajcargal123@gmail.com"
  );

  useEffect(() => {
    let isMounted = true;

    const fetchCurrentProfile = async () => {
      const current = auth.currentUser;
      if (!current?.uid) {
        if (isMounted) {
          setProfileName(userEmail ? userEmail.split("@")[0] : "Account");
          setIsAdminUser(userEmail === "aniketrajcargal123@gmail.com");
        }
        return;
      }

      if (
        current.email === "aniketrajcargal123@gmail.com" ||
        userEmail === "aniketrajcargal123@gmail.com"
      ) {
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
          setProfileName(
            p.displayName || current.displayName || current.email?.split("@")[0] || "Account"
          );
        }
      } catch {
        if (isMounted) {
          setProfileName(current.displayName || current.email?.split("@")[0] || "Account");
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

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsCartOpen(false);
        setIsMobileMenuOpen(false);
        setIsProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const getUserAvatarUrl = () => auth.currentUser?.photoURL || null;

  const getInitials = () => {
    const name = profileName || auth.currentUser?.displayName || userEmail || "A";
    return name.charAt(0).toUpperCase();
  };

  const filteredProducts = searchQuery.trim()
    ? PRODUCTS_DATA.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : PRODUCTS_DATA.slice(0, 4);

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (onOpenCheckout) {
      onOpenCheckout();
    } else {
      navigate("/checkout");
    }
  };

  const cartSubtotal = cart.reduce((total, p) => total + p.price, 0);

  return (
    <>
      <header className="sticky top-0 z-40 w-full h-14 bg-white/80 backdrop-blur-2xl saturate-150 border-b border-black/[0.07]">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC7301] rounded-lg"
          >
            <img
              src="https://ik.imagekit.io/nxo4uhz3l/Editors%20Hub%20store/4e2863ea-98d2-4cba-9889-c70dd57563c7.png"
              alt="Editors Hub Logo"
              className="w-9 h-9 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <span className="hidden sm:inline font-display font-semibold tracking-[-0.02em] text-[15px] text-[#1D1D1F] whitespace-nowrap shrink-0">
              Editors Hub
            </span>
          </button>

          {/* Zone 2: Clean typographic navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#1D1D1F]/70">
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              className="hover:text-[#1D1D1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("shop")}
              className="hover:text-[#1D1D1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => navigate("/about")}
              className="hover:text-[#1D1D1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faq")}
              className="hover:text-[#1D1D1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="hover:text-[#1D1D1F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Support
            </button>
          </nav>

          {/* Zone 3: Minimal Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#1D1D1F]/80 hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors cursor-pointer"
              aria-label="Search assets"
              title="Search assets"
            >
              <Search className="w-[17px] h-[17px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#1D1D1F]/80 hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors cursor-pointer"
              aria-label={`Shopping bag (${cart.length} items)`}
              title="Shopping bag"
            >
              <ShoppingBag className="w-[17px] h-[17px] stroke-[1.8]" />
              {cart.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#1D1D1F] text-white text-[10px] font-semibold leading-none flex items-center justify-center tabular-nums">
                  {cart.length}
                </span>
              )}
            </button>

            {isLoggedIn ? (
              <div className="relative profile-dropdown-container hidden md:block ml-1">
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 h-8 pl-1 pr-2.5 rounded-full border border-black/[0.09] bg-white hover:bg-[#F5F5F7] text-[13px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  {getUserAvatarUrl() ? (
                    <img
                      src={getUserAvatarUrl()!}
                      alt="Profile"
                      className="w-6 h-6 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center text-[11px] font-semibold">
                      {getInitials()}
                    </span>
                  )}
                  <span className="max-w-[100px] truncate">{profileName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#86868B] transition-transform duration-200 ${
                      isProfileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EASE_APPLE }}
                      className="absolute right-0 mt-2.5 w-[280px] bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_18px_48px_-12px_rgba(0,0,0,0.16)] border border-black/[0.08] p-3 text-left z-50"
                    >
                      <div className="flex items-center gap-3 px-2.5 py-2.5 border-b border-black/[0.06] mb-1.5">
                        {getUserAvatarUrl() ? (
                          <img
                            src={getUserAvatarUrl()!}
                            alt="Profile Avatar"
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                            {getInitials()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[14px] text-[#1D1D1F] truncate">
                            {profileName}
                          </p>
                          <p className="text-[12px] text-[#6E6E73] truncate">
                            {isAdminUser ? "Administrator" : "Member"}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate("/portal");
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#6E6E73]" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate("/portal", { state: { tab: "orders" } });
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <Package className="w-4 h-4 text-[#FC7301]" />
                          <span>My Orders</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate("/portal", { state: { tab: "wishlist" } });
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <Heart className="w-4 h-4 text-[#6E6E73]" />
                          <span>Wishlist</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate("/portal", { state: { tab: "settings" } });
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          <Settings className="w-4 h-4 text-[#6E6E73]" />
                          <span>Settings</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/portal")}
                className="hidden md:inline-flex items-center justify-center ml-1 h-8 px-4 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium hover:bg-[#FC7301] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/[0.04] transition-colors text-[#1D1D1F] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>
        </div>
      </header>

      {/* Search Spotlight Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 sm:pt-24 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSearchOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.97, y: -12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.97, y: -12, opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_APPLE }}
              className="relative w-full max-w-xl bg-white rounded-[22px] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.22)] border border-black/[0.06] overflow-hidden"
            >
              <div className="flex items-center px-5 h-14 border-b border-black/[0.06]">
                <Search className="w-4 h-4 text-[#86868B] mr-3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search LUTs, plugins, templates, SFX..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-[#1D1D1F] placeholder-[#86868B] outline-none text-[15px]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 max-h-[360px] overflow-y-auto">
                <p className="text-[12px] font-medium text-[#86868B] px-3 py-1.5">
                  {searchQuery ? "Results" : "Popular kits"}
                </p>

                <div className="space-y-0.5">
                  {filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        openProductPreview(product);
                      }}
                      className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#F5F5F7] transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={product.image || undefined}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#1D1D1F] truncate">
                            {product.name}
                          </p>
                          <p className="text-[12px] text-[#6E6E73] truncate">
                            {product.category.replace(/-/g, " ")}
                            {product.fileSize ? ` · ${product.fileSize}` : ""}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[13px] font-semibold tabular-nums shrink-0 ${
                          product.price === 0 ? "text-emerald-600" : "text-[#1D1D1F]"
                        }`}
                      >
                        {product.price === 0 ? "Free" : `$${product.price}`}
                      </span>
                    </button>
                  ))}

                  {filteredProducts.length === 0 && (
                    <div className="text-center py-10">
                      <p className="text-[14px] text-[#6E6E73]">
                        No assets match “{searchQuery}”
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="text-[13px] text-[#FC7301] font-medium mt-2 hover:underline cursor-pointer"
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Shopping Bag Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: EASE_APPLE }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10"
            >
              <div className="h-16 border-b border-black/[0.07] px-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold text-[18px] tracking-[-0.02em] text-[#1D1D1F]">
                    Bag
                  </span>
                  <span className="text-[13px] text-[#86868B] tabular-nums">
                    ({cart.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F5F5F7] text-[#1D1D1F] transition-colors cursor-pointer"
                  aria-label="Close bag"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-black/[0.06]">
                {cart.length === 0 ? (
                  <div className="text-center py-24">
                    <div className="w-12 h-12 rounded-full bg-[#F5F5F7] flex items-center justify-center mx-auto mb-4">
                      <ShoppingBag className="w-5 h-5 text-[#6E6E73]" />
                    </div>
                    <p className="text-[16px] font-semibold text-[#1D1D1F]">
                      Your bag is empty
                    </p>
                    <p className="text-[14px] text-[#6E6E73] mt-1 max-w-[240px] mx-auto leading-relaxed">
                      Explore curated scripts, LUTs, and templates for your next edit.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartOpen(false);
                        scrollToSection("shop");
                      }}
                      className="mt-6 text-[14px] font-medium bg-[#1D1D1F] text-white px-6 py-2.5 rounded-full hover:bg-[#FC7301] transition-colors cursor-pointer"
                    >
                      Browse kits
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="flex items-start gap-4 py-4">
                      <img
                        src={item.image || undefined}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover bg-[#F5F5F7] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-[#1D1D1F] leading-snug truncate">
                          {item.name}
                        </p>
                        <p className="text-[12px] text-[#6E6E73] mt-0.5">
                          {item.fileType}
                          {item.fileSize ? ` · ${item.fileSize}` : ""}
                        </p>
                        <div className="flex items-center justify-between mt-2.5">
                          <span
                            className={`text-[14px] font-semibold tabular-nums ${
                              item.price === 0 ? "text-emerald-600" : "text-[#1D1D1F]"
                            }`}
                          >
                            {item.price === 0 ? "Free" : `$${item.price}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="text-[12px] font-medium text-[#6E6E73] hover:text-[#EC4203] transition-colors cursor-pointer"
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
                <div className="border-t border-black/[0.07] bg-[#F5F5F7] p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[14px] text-[#6E6E73]">Subtotal</span>
                    <span className="font-display font-semibold text-[#1D1D1F] text-[19px] tabular-nums">
                      {cartSubtotal === 0 ? "Free" : `$${cartSubtotal}`}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#6E6E73] flex items-center justify-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Instant digital download after approval</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full h-12 bg-[#1D1D1F] text-white rounded-full text-[15px] font-medium hover:bg-[#FC7301] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[100] md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: EASE_APPLE }}
              className="relative w-72 bg-white h-full flex flex-col z-10 shadow-2xl"
            >
              <div className="h-14 border-b border-black/[0.07] px-6 flex items-center justify-between">
                <span className="font-display font-semibold text-[15px] text-[#1D1D1F]">
                  Editors Hub
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F5F5F7] text-[#1D1D1F]"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 px-6 py-8 flex flex-col">
                <div className="space-y-5 flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      scrollToSection("hero");
                    }}
                    className="text-left font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] hover:text-[#FC7301] transition-colors"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      scrollToSection("shop");
                    }}
                    className="text-left font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] hover:text-[#FC7301] transition-colors"
                  >
                    Shop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate("/about");
                    }}
                    className="text-left font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] hover:text-[#FC7301] transition-colors"
                  >
                    About
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      scrollToSection("faq");
                    }}
                    className="text-left font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] hover:text-[#FC7301] transition-colors"
                  >
                    FAQ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate("/contact");
                    }}
                    className="text-left font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F] hover:text-[#FC7301] transition-colors"
                  >
                    Support
                  </button>
                </div>

                <div className="mt-auto pt-8 border-t border-black/[0.06]">
                  {isLoggedIn ? (
                    <div className="space-y-2.5">
                      <p className="text-[12px] text-[#6E6E73] truncate text-center mb-3">
                        {userEmail}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate("/portal", { state: { tab: "orders" } });
                        }}
                        className="w-full h-11 bg-[#1D1D1F] text-white rounded-full text-[14px] font-medium hover:bg-[#FC7301] transition-colors flex items-center justify-center gap-2"
                      >
                        <Package className="w-4 h-4" />
                        <span>My Orders</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate("/portal");
                        }}
                        className="w-full h-11 border border-black/10 text-[#1D1D1F] rounded-full text-[14px] font-medium hover:bg-[#F5F5F7] transition-colors"
                      >
                        Manage Profile
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate("/portal");
                      }}
                      className="w-full h-11 bg-[#1D1D1F] text-white rounded-full text-[14px] font-medium hover:bg-[#FC7301] transition-colors flex items-center justify-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      <span>Sign in</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
