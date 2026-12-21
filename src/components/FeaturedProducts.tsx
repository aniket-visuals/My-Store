import React, { useState } from "react";
import { Heart, ChevronRight, PackageOpen } from "lucide-react";
import { Product } from "../types";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { formatDescription } from "../utils";

interface FeaturedProductsProps {
  openProductPreview: (product: Product) => void;
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
}

export default function FeaturedProducts({
  openProductPreview,
  wishlist,
  toggleWishlist,
}: FeaturedProductsProps) {
  const { products: PRODUCTS_DATA, loading: productsLoading } = useProducts();
  const { categories } = useCategories();
  const [activeCategory, setActiveCategory] = useState("all");

  const activeCategories = categories.filter((c) => c.status === "Active");

  const filteredProducts = (
    activeCategory === "all"
      ? PRODUCTS_DATA
      : PRODUCTS_DATA.filter((p) => p.category === activeCategory)
  ).sort((a, b) => (b.rank || 0) - (a.rank || 0));

  const isItemInWishlist = (productId: string) =>
    wishlist.some((p) => p.id === productId);

  return (
    <section
      id="shop"
      className="py-20 sm:py-24 lg:py-28 bg-[#F5F5F7] border-t border-black/[0.06]"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Centered Apple-style Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-[14px] font-semibold text-[#FC7301] mb-2">
            Store
          </p>
          <h2
            className="font-display font-bold text-[#1D1D1F] tracking-[-0.035em] leading-[1.08] text-balance"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Explore every kit.
          </h2>
          <p className="mt-3 text-[16px] sm:text-[17px] text-[#6E6E73] leading-relaxed">
            Built for speed, tested in real edits, ready to drop into your timeline.
          </p>
        </div>

        {/* Minimal Segmented Category Bar */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-black/[0.05] overflow-x-auto max-w-full no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                activeCategory === "all"
                  ? "bg-white text-[#1D1D1F] shadow-sm"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              All Kits
            </button>

            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-white text-[#1D1D1F] shadow-sm"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Gallery Grid */}
        {!productsLoading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredProducts.map((product) => {
              const inWishlist = isItemInWishlist(product.id);
              const hasDiscount = Boolean(
                product.originalPrice && product.originalPrice > product.price
              );

              return (
                <article
                  key={product.id}
                  onClick={() => openProductPreview(product)}
                  className="group bg-white rounded-[24px] overflow-hidden border border-black/[0.05] flex flex-col cursor-pointer transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.12)]"
                >
                  {/* Clean Edge-to-Edge Media Preview */}
                  <div className="relative aspect-[16/10] bg-[#ECECEE] overflow-hidden shrink-0">
                    <img
                      src={product.image || undefined}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product);
                      }}
                      className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/85 backdrop-blur-md hover:bg-white text-[#1D1D1F] flex items-center justify-center shadow-sm transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                      aria-label={
                        inWishlist ? "Remove from wishlist" : "Add to wishlist"
                      }
                      title={
                        inWishlist ? "Remove from wishlist" : "Add to wishlist"
                      }
                    >
                      <Heart
                        className={`w-4 h-4 stroke-[1.9] ${
                          inWishlist ? "fill-[#EC4203] text-[#EC4203]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Minimal Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-1.5">
                      {/* Quiet unboxed metadata line */}
                      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#6E6E73] capitalize">
                        <span>{product.category.replace(/-/g, " ")}</span>
                        {product.isPopular && (
                          <>
                            <span aria-hidden="true" className="text-zinc-300">
                              ·
                            </span>
                            <span className="text-[#FC7301] normal-case">
                              Popular
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display font-semibold text-[18px] tracking-[-0.02em] leading-snug text-[#1D1D1F] group-hover:text-[#FC7301] transition-colors">
                        {product.name}
                      </h3>

                      <p className="text-[14px] text-[#6E6E73] leading-relaxed line-clamp-2 pt-0.5">
                        {formatDescription(product.description)}
                      </p>
                    </div>

                    {/* Crisp Price & Single Action Row */}
                    <div className="flex items-center justify-between pt-4 border-t border-black/[0.06]">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span
                          className={`font-display font-semibold text-[17px] tracking-[-0.015em] ${
                            product.price === 0
                              ? "text-emerald-600"
                              : "text-[#1D1D1F]"
                          }`}
                        >
                          {product.price === 0 ? "Free" : `$${product.price}`}
                        </span>
                        {hasDiscount && (
                          <span className="text-[13px] text-[#86868B] line-through">
                            ${product.originalPrice}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-0.5 text-[14px] font-medium text-[#1D1D1F] group-hover:text-[#FC7301] transition-colors whitespace-nowrap shrink-0">
                        <span>Get kit</span>
                        <ChevronRight className="w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Calm Loading Skeletons */}
        {productsLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="animate-pulse bg-white rounded-[24px] overflow-hidden border border-black/[0.05]"
              >
                <div className="w-full aspect-[16/10] bg-black/[0.05]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-20 bg-black/[0.06] rounded" />
                  <div className="h-5 w-3/4 bg-black/[0.06] rounded" />
                  <div className="h-4 w-full bg-black/[0.04] rounded" />
                  <div className="pt-4 border-t border-black/[0.05] flex justify-between">
                    <div className="h-5 w-14 bg-black/[0.06] rounded" />
                    <div className="h-5 w-16 bg-black/[0.05] rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!productsLoading && filteredProducts.length === 0 && (
          <div className="text-center py-20 px-6 bg-white rounded-[24px] border border-black/[0.05]">
            <div className="w-12 h-12 rounded-full bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center mx-auto mb-4">
              <PackageOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-[18px] text-[#1D1D1F]">
              No kits in this category yet
            </h3>
            <p className="text-[14px] text-[#6E6E73] mt-1 max-w-sm mx-auto">
              New packs are added regularly. Browse all available assets in the meantime.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="mt-6 h-10 px-6 rounded-full bg-[#1D1D1F] text-white text-[14px] font-medium hover:bg-[#FC7301] transition-colors cursor-pointer"
            >
              Show all kits
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
