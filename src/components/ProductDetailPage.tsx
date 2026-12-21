import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Star,
  Download,
  Volume2,
  VolumeX,
  ShieldCheck,
  Play,
  Check,
  Lock,
  Plus,
  Minus,
  Trash2,
  X,
  Heart,
} from "lucide-react";
import { Product } from "../types";
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
  serverTimestamp,
  deleteDoc,
  doc,
  getCountFromServer,
} from "firebase/firestore";
import { db, auth, OperationType, handleFirestoreError } from "../firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { formatDescription } from "../utils";
import AuthRequiredModal from "./AuthRequiredModal";

interface ProductDetailPageProps {
  product: Product;
  onBack: () => void;
  addToCart: (product: Product) => void;
  wishlist?: Product[];
  toggleWishlist?: (product: Product) => void;
  onOpenCheckout?: (product?: Product) => void;
}

const getGalleryImages = (prod: Product): string[] => {
  if (prod.galleryImages && prod.galleryImages.length > 0) {
    return [prod.image, ...prod.galleryImages];
  }
  return [prod.image];
};

const EASE_APPLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ProductDetailPage({
  product,
  onBack,
  addToCart,
  wishlist = [],
  toggleWishlist,
  onOpenCheckout,
}: ProductDetailPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentProduct = product;
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeImage, setActiveImage] = useState<string>(product.image);
  const [activeMediaType, setActiveMediaType] = useState<"image" | "video">(
    product.videoPreview ? "video" : "image"
  );
  const [isVideoMuted, setIsVideoMuted] = useState(true);

  const [reviews, setReviews] = useState<
    {
      id?: string;
      userId?: string;
      email?: string;
      author: string;
      handle: string;
      rate: number;
      date: string;
      review: string;
      avatar: string | null;
    }[]
  >([]);
  const [selectedProfile, setSelectedProfile] = useState<{
    isOpen: boolean;
    userId?: string;
    author?: string;
    handle?: string;
    avatar?: string | null;
    bio?: string;
    location?: string;
    isLoadingBio?: boolean;
  } | null>(null);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [approvedDownloads, setApprovedDownloads] = useState<number>(
    currentProduct.downloadCount || 0
  );

  useEffect(() => {
    const fetchApprovedDownloads = async () => {
      try {
        const q = query(
          collection(db, "orders"),
          where("productId", "==", currentProduct.id),
          where("status", "==", "Approved")
        );
        const snapshot = await getCountFromServer(q);
        const count = snapshot.data().count;
        if (count > 0) {
          setApprovedDownloads(count);
        }
      } catch (error) {
        console.error("Error fetching approved downloads:", error);
      }
    };

    if (currentProduct.id) {
      fetchApprovedDownloads();
    }
  }, [currentProduct.id]);

  useEffect(() => {
    if (
      selectedProfile?.isOpen &&
      selectedProfile.userId &&
      selectedProfile.isLoadingBio
    ) {
      const fetchBio = async () => {
        try {
          const docRef = doc(db, "users", selectedProfile.userId!);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setSelectedProfile((prev) =>
              prev
                ? {
                    ...prev,
                    bio: data.bio || "No bio available.",
                    location: data.location || "Unknown",
                    isLoadingBio: false,
                  }
                : null
            );
          } else {
            setSelectedProfile((prev) =>
              prev
                ? {
                    ...prev,
                    bio: "No bio available.",
                    location: "Unknown",
                    isLoadingBio: false,
                  }
                : null
            );
          }
        } catch (e: any) {
          console.error("Failed to fetch bio", e);
          let errorMsg = "No bio available.";
          if (e && e.code === "permission-denied") {
            errorMsg = "Bio hidden (Permission denied).";
          }
          setSelectedProfile((prev) =>
            prev
              ? { ...prev, bio: errorMsg, location: "Unknown", isLoadingBio: false }
              : null
          );
        }
      };

      fetchBio();
    }
  }, [
    selectedProfile?.isOpen,
    selectedProfile?.userId,
    selectedProfile?.isLoadingBio,
    currentUser,
  ]);

  const [newRate, setNewRate] = useState(5);
  const [newReview, setNewReview] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleBuyNow = () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    addToCart(currentProduct);
    if (onOpenCheckout) {
      onOpenCheckout(currentProduct);
    } else {
      navigate("/checkout");
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setActiveImage(product.image);
    setActiveMediaType(product.videoPreview ? "video" : "image");
  }, [product]);

  useEffect(() => {
    setActiveImage(currentProduct.image);
    setActiveMediaType(currentProduct.videoPreview ? "video" : "image");

    let active = true;
    const fetchDBReviews = async () => {
      try {
        const q = query(
          collection(db, "reviews"),
          where("productId", "==", currentProduct.id)
        );
        const querySnapshot = await getDocs(q);
        const fetched: any[] = [];
        querySnapshot.forEach((docSnap) => {
          fetched.push({
            id: docSnap.id,
            ...docSnap.data(),
          });
        });

        fetched.sort((a, b) => {
          const timeA =
            a.createdAt?.seconds || a.createdAt?.toDate?.()?.getTime() || 0;
          const timeB =
            b.createdAt?.seconds || b.createdAt?.toDate?.()?.getTime() || 0;
          return timeB - timeA;
        });
        if (active) {
          setReviews(fetched);
        }
      } catch (err) {
        console.error("Error loading reviews from Firestore:", err);
        if (active) {
          setReviews([]);
        }
        try {
          handleFirestoreError(err, OperationType.LIST, "reviews");
        } catch {
          // Suppress gracefully
        }
      }
    };

    fetchDBReviews();

    setShowReviewForm(false);
    setNewRate(5);
    setNewReview("");
    setReviewError("");

    return () => {
      active = false;
    };
  }, [currentProduct.id]);

  useEffect(() => {
    const checkAndOpenReview = () => {
      if (
        window.location.hash === "#reviews" ||
        window.location.hash === "#reviews-section" ||
        (location.state as any)?.openReview
      ) {
        setShowReviewForm(true);
        setTimeout(() => {
          const el = document.getElementById("reviews");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 150);
      }
    };

    checkAndOpenReview();
    window.addEventListener("hashchange", checkAndOpenReview);
    return () => window.removeEventListener("hashchange", checkAndOpenReview);
  }, [location]);

  const getTierPrice = () => currentProduct.price;

  const getTierOriginalPrice = () =>
    currentProduct.originalPrice || Math.round(currentProduct.price * 1.6);

  const getActiveFaqs = () => {
    if (currentProduct.faqs && currentProduct.faqs.length > 0) {
      return currentProduct.faqs.map((f) => ({ q: f.question, a: f.answer }));
    }
    return [];
  };

  const getActiveReviews = () => reviews;

  const getDynamicRating = () => {
    if (reviews.length === 0) return 0.0;
    const sum = reviews.reduce((acc, r) => acc + r.rate, 0);
    return Number((sum / reviews.length).toFixed(1));
  };

  const getDynamicReviewsCount = () => reviews.length;

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setReviewError("Please sign in to write a review.");
      return;
    }

    const hasReviewed = reviews.some((r) => r.userId === currentUser.uid);
    if (hasReviewed) {
      setReviewError("You have already reviewed this product.");
      return;
    }

    if (!newReview.trim()) {
      setReviewError("Please write a short review.");
      return;
    }

    let cleanAuthor =
      currentUser.displayName || currentUser.email?.split("@")[0] || "Anonymous";
    let formattedHandle =
      "@" + cleanAuthor.toLowerCase().replace(/[^a-z0-9_]/g, "");

    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (userDocSnap.exists()) {
        const uData = userDocSnap.data();
        if (uData.displayName) cleanAuthor = uData.displayName;
        if (uData.username) formattedHandle = "@" + uData.username;
      }
    } catch (e) {
      console.error("Failed to fetch user handle", e);
    }

    const finalAvatar = currentUser.photoURL || null;

    const newReviewItem = {
      productId: currentProduct.id,
      userId: currentUser.uid,
      email: currentUser.email || "",
      author: cleanAuthor,
      handle: formattedHandle,
      rate: newRate,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      review: newReview.trim(),
      avatar: finalAvatar,
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, "reviews"), newReviewItem);
      const localNewItem = {
        id: docRef.id,
        productId: currentProduct.id,
        userId: currentUser.uid,
        email: currentUser.email || "",
        author: cleanAuthor,
        handle: formattedHandle,
        rate: newRate,
        date: newReviewItem.date,
        review: newReview.trim(),
        avatar: newReviewItem.avatar,
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      setReviews((prev) => [localNewItem, ...prev]);
    } catch (err) {
      console.error("Save review failed:", err);
      try {
        handleFirestoreError(err, OperationType.WRITE, "reviews");
      } catch {
        // Suppress
      }
      setReviewError("Failed to save review. Please try again.");
      return;
    }

    setNewRate(5);
    setNewReview("");
    setReviewError("");
    setShowReviewForm(false);
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      console.error("Delete review failed:", err);
      try {
        handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
      } catch {
        // Suppress
      }
    }
  };

  const isWishlisted = wishlist.some((p) => p.id === currentProduct.id);
  const price = Number(getTierPrice());
  const originalPrice = Number(getTierOriginalPrice());

  const renderCheckoutCard = () => (
    <div className="bg-[#F5F5F7] rounded-[24px] p-6 sm:p-7 space-y-6">
      <div className="space-y-1">
        <p className="text-[12px] font-medium text-[#FC7301]">
          Instant digital delivery
        </p>
        <div className="flex items-baseline gap-2.5 tabular-nums">
          <span
            className={`font-display font-bold text-[34px] tracking-[-0.03em] leading-none ${
              price === 0 ? "text-emerald-600" : "text-[#1D1D1F]"
            }`}
          >
            {price === 0 ? "Free" : `$${price}`}
          </span>
          {originalPrice > price && price > 0 && (
            <span className="text-[16px] text-[#86868B] line-through">
              ${originalPrice}
            </span>
          )}
        </div>
        <p className="text-[13px] text-[#6E6E73] pt-1">
          One-time payment · Lifetime access
        </p>
      </div>

      <div className="space-y-2.5">
        {!currentUser && (
          <p className="flex items-center gap-2 text-[12px] text-[#6E6E73] pb-1">
            <Lock className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
            <span>Sign in required before checkout</span>
          </p>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleBuyNow}
            className="flex-1 h-12 rounded-full bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-[15px] font-medium transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>
              {!currentUser
                ? price === 0
                  ? "Sign in to download"
                  : `Sign in to buy — $${price}`
                : price === 0
                  ? "Get free download"
                  : `Buy now — $${price}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist?.(currentProduct)}
            className={`w-12 h-12 rounded-full bg-white border border-black/[0.08] flex items-center justify-center transition-colors cursor-pointer hover:border-black/20 ${
              isWishlisted ? "text-[#EC4203]" : "text-[#6E6E73]"
            }`}
            aria-label={
              isWishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`w-[18px] h-[18px] ${isWishlisted ? "fill-current" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className="pt-5 border-t border-black/[0.08] space-y-2.5 text-[13px] text-[#6E6E73]">
        <div className="flex items-center justify-between">
          <span>File size</span>
          <span className="font-medium text-[#1D1D1F] tabular-nums">
            {currentProduct.fileSize || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Format</span>
          <span className="font-medium text-[#1D1D1F]">
            {currentProduct.fileType || "Digital download"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Released</span>
          <span className="font-medium text-[#1D1D1F]">
            {currentProduct.releaseDate || "June 2, 2026"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Downloads</span>
          <span className="font-medium text-[#1D1D1F] tabular-nums inline-flex items-center gap-1">
            <Download className="w-3.5 h-3.5 text-[#86868B]" />
            {approvedDownloads}+
          </span>
        </div>
      </div>
    </div>
  );

  const avgRating = getDynamicRating();
  const reviewsCount = getDynamicReviewsCount();

  return (
    <div id="gumroad-detail-root" className="min-h-screen bg-white text-[#1D1D1F] pt-8 pb-24 sm:pt-10 sm:pb-32">
      <div className="max-w-6xl mx-auto px-6">
        {/* Clean Breadcrumb Bar */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>All kits</span>
          </button>

          <p className="hidden sm:block text-[13px] text-[#86868B] capitalize">
            {currentProduct.category.replace(/-/g, " ")}
          </p>
        </div>

        {/* Media Gallery Stage */}
        <div className="mb-12 sm:mb-16">
          <div className="aspect-video w-full rounded-[28px] overflow-hidden bg-[#F5F5F7] relative">
            {currentProduct.videoPreview && activeMediaType === "video" ? (
              <>
                <video
                  src={currentProduct.videoPreview || undefined}
                  poster={activeImage}
                  autoPlay
                  loop
                  muted={isVideoMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsVideoMuted(!isVideoMuted);
                  }}
                  className="absolute bottom-5 right-5 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer z-20"
                  aria-label={isVideoMuted ? "Unmute preview" : "Mute preview"}
                >
                  {isVideoMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </>
            ) : (
              <img
                src={activeImage || undefined}
                alt={currentProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {/* Thumbnail Switcher */}
          {(currentProduct.videoPreview ||
            getGalleryImages(currentProduct).length > 1) && (
            <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
              {currentProduct.videoPreview && (
                <button
                  type="button"
                  onClick={() => setActiveMediaType("video")}
                  className={`relative h-16 w-28 rounded-2xl overflow-hidden shrink-0 transition-all cursor-pointer border-2 ${
                    activeMediaType === "video"
                      ? "border-[#1D1D1F] opacity-100"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center z-10">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </div>
                  <img
                    src={currentProduct.image || undefined}
                    alt="Video preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              )}
              {getGalleryImages(currentProduct).map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveImage(imgUrl);
                    setActiveMediaType("image");
                  }}
                  className={`relative h-16 w-28 rounded-2xl overflow-hidden shrink-0 transition-all cursor-pointer border-2 ${
                    activeImage === imgUrl && activeMediaType === "image"
                      ? "border-[#1D1D1F] opacity-100"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl || undefined}
                    alt={`Preview ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mobile Purchase Panel */}
        <div className="block lg:hidden mb-12">{renderCheckoutCard()}</div>

        {/* Main Content + Sticky Purchase Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-12">
            {/* Title & Summary */}
            <div className="space-y-4">
              <p className="text-[13px] font-medium text-[#6E6E73] capitalize">
                {currentProduct.category.replace(/-/g, " ")}
              </p>

              <h1
                className="font-display font-bold text-[#1D1D1F] tracking-[-0.035em] leading-[1.08] text-balance"
                style={{ fontSize: "clamp(2rem, 4vw, 3.1rem)" }}
              >
                {currentProduct.name}
              </h1>

              <p className="text-[17px] leading-[1.6] text-[#6E6E73] max-w-[60ch]">
                {formatDescription(currentProduct.description)}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-[13px] text-[#6E6E73]">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 fill-current ${
                        s <= Math.round(avgRating)
                          ? "text-[#FC7301]"
                          : "text-black/15"
                      }`}
                    />
                  ))}
                  <span className="font-semibold text-[#1D1D1F] ml-1 tabular-nums">
                    {avgRating > 0 ? avgRating.toFixed(1) : "0.0"}
                  </span>
                </div>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span>
                  {reviewsCount} {reviewsCount === 1 ? "review" : "reviews"}
                </span>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span>By Aniket Visuals</span>
              </div>
            </div>

            {/* Overview / Full Description */}
            <div className="pt-10 border-t border-black/[0.08] space-y-4">
              <h2 className="font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F]">
                Overview
              </h2>
              <p className="text-[15px] leading-[1.75] text-[#6E6E73] whitespace-pre-wrap max-w-[65ch]">
                {currentProduct.fullDescription || currentProduct.description}
              </p>
            </div>

            {/* Commercial Usage Rights */}
            {currentProduct.commercialRights && (
              <div className="pt-10 border-t border-black/[0.08] flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-display font-semibold text-[16px] text-[#1D1D1F]">
                    Commercial license included
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#6E6E73]">
                    Royalty-free clearance for YouTube, Twitch, TikTok, Instagram,
                    client projects, and commercial productions.
                  </p>
                </div>
              </div>
            )}

            {/* Product FAQs */}
            {getActiveFaqs().length > 0 && (
              <div className="pt-10 border-t border-black/[0.08] space-y-5">
                <h2 className="font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F]">
                  Questions
                </h2>
                <div className="border-t border-black/[0.08]">
                  {getActiveFaqs().map((faq, idx) => (
                    <div key={idx} className="border-b border-black/[0.08]">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveFaq(activeFaq === idx ? null : idx)
                        }
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="font-medium text-[15px] text-[#1D1D1F] group-hover:text-[#FC7301] transition-colors">
                          {faq.q}
                        </span>
                        <span className="shrink-0 text-[#6E6E73]">
                          {activeFaq === idx ? (
                            <Minus className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {activeFaq === idx && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: EASE_APPLE }}
                            className="overflow-hidden"
                          >
                            <p className="pb-5 text-[14px] leading-relaxed text-[#6E6E73]">
                              {faq.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div
              id="reviews"
              className="pt-10 border-t border-black/[0.08] space-y-6 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-semibold text-[22px] tracking-[-0.02em] text-[#1D1D1F]">
                    Reviews
                  </h2>
                  <p className="text-[13px] text-[#6E6E73] mt-0.5 tabular-nums">
                    {reviewsCount > 0
                      ? `${avgRating.toFixed(1)} out of 5 from ${reviewsCount} ${
                          reviewsCount === 1 ? "editor" : "editors"
                        }`
                      : "Share how this kit worked in your timeline."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowReviewForm(!showReviewForm);
                    setReviewError("");
                  }}
                  className="h-9 px-4 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[13px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  {showReviewForm ? "Cancel" : "Write a review"}
                </button>
              </div>

              {/* Review Form */}
              <AnimatePresence>
                {showReviewForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: EASE_APPLE }}
                    className="overflow-hidden"
                  >
                    <div className="bg-[#F5F5F7] rounded-[22px] p-6">
                      {!currentUser ? (
                        <div className="text-center py-4 space-y-3">
                          <p className="text-[15px] font-semibold text-[#1D1D1F]">
                            Sign in to leave a review
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate("/portal")}
                            className="h-10 px-6 rounded-full bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-[13px] font-medium transition-colors cursor-pointer"
                          >
                            Sign in
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleAddReview} className="space-y-4">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <p className="text-[13px] text-[#6E6E73]">
                              Posting as{" "}
                              <span className="font-medium text-[#1D1D1F]">
                                {currentUser.displayName || currentUser.email}
                              </span>
                            </p>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => {
                                    setNewRate(val);
                                    setReviewError("");
                                  }}
                                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                                  aria-label={`Rate ${val} stars`}
                                >
                                  <Star
                                    className={`w-5 h-5 fill-current ${
                                      val <= newRate
                                        ? "text-[#FC7301]"
                                        : "text-black/15"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <textarea
                            rows={3}
                            placeholder="What did you like about this kit?"
                            value={newReview}
                            onChange={(e) => {
                              setNewReview(e.target.value);
                              setReviewError("");
                            }}
                            className="w-full bg-white border border-black/[0.08] px-4 py-3 rounded-2xl text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#FC7301]/30 focus:border-[#FC7301] resize-none"
                            required
                          />

                          {reviewError && (
                            <p className="text-[13px] text-red-600 font-medium">
                              {reviewError}
                            </p>
                          )}

                          <div className="flex items-center gap-2.5">
                            <button
                              type="submit"
                              className="h-10 px-6 rounded-full bg-[#1D1D1F] hover:bg-[#FC7301] text-white text-[13px] font-medium transition-colors cursor-pointer"
                            >
                              Publish review
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowReviewForm(false)}
                              className="h-10 px-4 rounded-full text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Review List */}
              <div className="divide-y divide-black/[0.08]">
                {getActiveReviews().length === 0 ? (
                  <p className="py-10 text-center text-[14px] text-[#6E6E73]">
                    No reviews yet. Be the first to share your feedback.
                  </p>
                ) : (
                  getActiveReviews().map((rev, idx) => {
                    const isCurrentUserReview =
                      currentUser && rev.userId === currentUser.uid;
                    const displayAuthor =
                      rev.author ||
                      (isCurrentUserReview
                        ? currentUser.displayName || "You"
                        : "Verified Customer");
                    const displayHandle = rev.handle;
                    const hasGenericAvatar =
                      rev.avatar ===
                      "https://res.cloudinary.com/df5rgwdng/image/upload/v1780754431/bd0c7c0d-f709-453d-9227-298947b772d9-modified_f3lhy1.png";
                    const displayAvatar = isCurrentUserReview
                      ? currentUser.photoURL
                      : hasGenericAvatar
                        ? null
                        : rev.avatar;

                    return (
                      <div key={rev.id || idx} className="py-6 space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <button
                            type="button"
                            className="flex items-center gap-3 text-left cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() =>
                              setSelectedProfile({
                                isOpen: true,
                                userId: rev.userId,
                                author: displayAuthor,
                                handle: displayHandle,
                                avatar: displayAvatar,
                                isLoadingBio: true,
                              })
                            }
                          >
                            {displayAvatar ? (
                              <img
                                src={displayAvatar}
                                alt={displayAuthor}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center text-[13px] font-semibold shrink-0">
                                {displayAuthor
                                  ? displayAuthor.charAt(0).toUpperCase()
                                  : "U"}
                              </div>
                            )}
                            <div>
                              <p className="text-[14px] font-semibold text-[#1D1D1F] leading-tight">
                                {displayAuthor}
                              </p>
                              <p className="text-[12px] text-[#86868B] mt-0.5">
                                {displayHandle} · {rev.date}
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 fill-current ${
                                  s <= rev.rate
                                    ? "text-[#FC7301]"
                                    : "text-black/15"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-[14px] leading-relaxed text-[#1D1D1F]/85">
                          {rev.review}
                        </p>

                        <div className="flex items-center justify-between gap-4">
                          <span className="inline-flex items-center gap-1 text-[12px] text-emerald-700 font-medium">
                            <Check className="w-3.5 h-3.5" />
                            Verified
                          </span>

                          {currentUser?.uid === rev.userId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteReview(rev.id || idx.toString())
                              }
                              className="inline-flex items-center gap-1 text-[12px] text-[#86868B] hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Purchase Column */}
          <div className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            {renderCheckoutCard()}
          </div>
        </div>
      </div>

      {/* Reviewer Profile Modal */}
      <AnimatePresence>
        {selectedProfile?.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30 backdrop-blur-md"
              onClick={() => setSelectedProfile(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: EASE_APPLE }}
              className="relative w-full max-w-sm bg-white rounded-[28px] shadow-2xl p-8 z-10"
            >
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                aria-label="Close profile"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center text-center space-y-3">
                {selectedProfile.avatar ? (
                  <img
                    src={selectedProfile.avatar}
                    alt={selectedProfile.author}
                    className="w-20 h-20 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center font-semibold text-2xl">
                    {selectedProfile.author
                      ? selectedProfile.author.charAt(0).toUpperCase()
                      : "U"}
                  </div>
                )}

                <div>
                  <h3 className="font-display font-semibold text-[20px] text-[#1D1D1F]">
                    {selectedProfile.author}
                  </h3>
                  <p className="text-[13px] text-[#6E6E73]">
                    {selectedProfile.handle}
                  </p>
                </div>

                <div className="pt-4 mt-2 border-t border-black/[0.08] w-full space-y-3 text-left text-[13px]">
                  <div>
                    <p className="text-[#86868B] text-[12px]">Bio</p>
                    <p className="text-[#1D1D1F] mt-0.5">
                      {selectedProfile.isLoadingBio
                        ? "Loading..."
                        : selectedProfile.bio || "No bio available."}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#86868B] text-[12px]">Location</p>
                    <p className="text-[#1D1D1F] mt-0.5">
                      {selectedProfile.isLoadingBio
                        ? "Loading..."
                        : selectedProfile.location || "Unknown"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Auth Required Modal */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        product={currentProduct}
        onSuccess={() => {
          setShowAuthModal(false);
          addToCart(currentProduct);
          if (onOpenCheckout) {
            onOpenCheckout(currentProduct);
          } else {
            navigate("/checkout");
          }
        }}
      />
    </div>
  );
}
