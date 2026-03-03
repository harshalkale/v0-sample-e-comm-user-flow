"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Star,
  ShoppingBag,
  ArrowDownToLine,
} from "lucide-react"
import type { Product } from "@/lib/products"
import { cn } from "@/lib/utils"

interface DesktopCarouselProps {
  products: Product[]
  initialIndex: number
  onClose: () => void
  onNavigateToPDP: (product: Product) => void
  onIndexChange: (index: number) => void
}

export function DesktopCarousel({
  products,
  initialIndex,
  onClose,
  onNavigateToPDP,
  onIndexChange,
}: DesktopCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [closing, setClosing] = useState(false)
  const [selectedColor, setSelectedColor] = useState(products[initialIndex].colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    products[initialIndex].variants.find((v) => v.stock > 0) ??
      products[initialIndex].variants[0]
  )
  const [wheelAccum, setWheelAccum] = useState(0)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const product = products[activeIndex]

  // Sync with initialIndex when it changes externally
  useEffect(() => {
    setActiveIndex(initialIndex)
  }, [initialIndex])

  // Reset selections on product change
  useEffect(() => {
    setSelectedColor(product.colors[0])
    setSelectedVariant(product.variants.find((v) => v.stock > 0) ?? product.variants[0])
  }, [product])

  // Focus management
  useEffect(() => {
    closeButtonRef.current?.focus()
    return () => {}
  }, [])

  function handleClose() {
    setClosing(true)
    setTimeout(onClose, 280)
  }

  const navigate = useCallback(
    (dir: 1 | -1) => {
      const next = (activeIndex + dir + products.length) % products.length
      setActiveIndex(next)
      onIndexChange(next)
    },
    [activeIndex, products.length, onIndexChange]
  )

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose()
      if (e.key === "ArrowRight" || e.key === "ArrowDown") navigate(1)
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") navigate(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  // Scroll to navigate to PDP
  function onWheel(e: React.WheelEvent) {
    const next = wheelAccum + e.deltaY
    setWheelAccum(next)
    if (next > 200) {
      setWheelAccum(0)
      onNavigateToPDP(product)
    } else if (next < -200) {
      setWheelAccum(0)
    }
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40",
          "bg-foreground/60 backdrop-blur-md",
          closing ? "overlay-exit" : "overlay-enter"
        )}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Carousel container */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Product preview: ${product.name}`}
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      >
        {/* Prev button */}
        <button
          onClick={() => navigate(-1)}
          aria-label="Previous product"
          className={cn(
            "pointer-events-auto absolute left-4 xl:left-8 p-3 rounded-full",
            "bg-card/90 backdrop-blur-sm shadow-lg hover:bg-card transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>

        {/* Product Card */}
        <div
          className={cn(
            "pointer-events-auto relative w-full max-w-2xl mx-16 xl:mx-24",
            "bg-card rounded-2xl shadow-2xl overflow-hidden",
            closing ? "carousel-exit" : "carousel-enter"
          )}
          onWheel={onWheel}
        >
          {/* Close */}
          <button
            ref={closeButtonRef}
            onClick={handleClose}
            aria-label="Close preview"
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-card/90 backdrop-blur-sm hover:bg-secondary transition-colors"
          >
            <X className="w-4 h-4 text-foreground" />
          </button>

          <div className="flex flex-col md:flex-row h-full max-h-[85dvh]">
            {/* Image panel */}
            <div className="relative md:w-[45%] aspect-square md:aspect-auto bg-muted flex-shrink-0">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 45vw"
                priority
              />
              {product.badge && (
                <span className={cn(
                  "absolute top-3 left-3 text-xs font-semibold px-2 py-0.5 rounded-full",
                  product.badge === "Sale" && "bg-accent text-accent-foreground",
                  product.badge === "New" && "bg-primary text-primary-foreground",
                  product.badge === "Popular" && "bg-muted text-foreground"
                )}>
                  {product.badge === "Sale" && discount ? `-${discount}%` : product.badge}
                </span>
              )}
            </div>

            {/* Details panel */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-4">
                {/* Brand + actions */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                      {product.brand}
                    </p>
                    <h2 className="text-2xl font-bold text-foreground leading-tight mt-1 text-balance">
                      {product.name}
                    </h2>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      aria-label="Save"
                      className="p-2 rounded-full bg-secondary hover:bg-border transition-colors"
                    >
                      <Heart className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      aria-label="Share"
                      className="p-2 rounded-full bg-secondary hover:bg-border transition-colors"
                    >
                      <Share2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Rating + Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-3.5 h-3.5",
                            i < Math.floor(product.rating)
                              ? "fill-amber-400 text-amber-400"
                              : "fill-muted text-muted"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {product.rating} ({product.reviewCount})
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-bold text-foreground">${product.price}</span>
                    {product.originalPrice && (
                      <span className="ml-2 text-sm text-muted-foreground line-through">
                        ${product.originalPrice}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.shortDescription}
                </p>

                {/* Colors */}
                {product.colors.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                      Color — <span className="font-normal normal-case">{selectedColor.name}</span>
                    </p>
                    <div className="flex gap-2">
                      {product.colors.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setSelectedColor(c)}
                          aria-label={c.name}
                          className={cn(
                            "w-6 h-6 rounded-full border-2 transition-all",
                            selectedColor.id === c.id
                              ? "border-primary scale-110"
                              : "border-transparent hover:border-border"
                          )}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {product.variants.length > 1 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                      Size — <span className="font-normal normal-case">{selectedVariant.size}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => v.stock > 0 && setSelectedVariant(v)}
                          disabled={v.stock === 0}
                          className={cn(
                            "min-w-[40px] h-8 px-2.5 text-xs rounded-lg border transition-all",
                            selectedVariant.id === v.id
                              ? "border-primary bg-primary text-primary-foreground font-semibold"
                              : v.stock === 0
                              ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40"
                              : "border-border hover:border-foreground text-foreground"
                          )}
                        >
                          {v.size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attributes */}
                <div className="grid grid-cols-2 gap-1.5">
                  {product.attributes.slice(0, 4).map((attr) => (
                    <div key={attr.label} className="bg-secondary rounded-lg px-3 py-2">
                      <p className="text-xs text-muted-foreground">{attr.label}</p>
                      <p className="text-xs font-semibold text-foreground mt-0.5">{attr.value}</p>
                    </div>
                  ))}
                </div>

                {/* Scroll-down hint */}
                <button
                  onClick={() => onNavigateToPDP(product)}
                  className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" />
                  Scroll down or click for full page
                </button>
              </div>

              {/* CTAs */}
              <div className="flex gap-2 p-4 border-t border-border bg-card">
                <button
                  onClick={() => onNavigateToPDP(product)}
                  className="flex-1 h-10 rounded-xl bg-secondary text-foreground text-sm font-semibold border border-border hover:bg-muted transition-colors"
                >
                  View Details
                </button>
                <button className="flex-[2] h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>

          {/* Navigation indicator */}
          <div className="absolute bottom-16 md:bottom-auto md:top-4 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-16 flex items-center gap-1">
            {products.map((_, i) => (
              <button
                key={i}
                onClick={() => { setActiveIndex(i); onIndexChange(i) }}
                aria-label={`Go to product ${i + 1}`}
                className={cn(
                  "rounded-full transition-all duration-200",
                  i === activeIndex
                    ? "w-4 h-1.5 bg-foreground"
                    : "w-1.5 h-1.5 bg-foreground/30 hover:bg-foreground/60"
                )}
              />
            ))}
          </div>
        </div>

        {/* Next button */}
        <button
          onClick={() => navigate(1)}
          aria-label="Next product"
          className={cn(
            "pointer-events-auto absolute right-4 xl:right-8 p-3 rounded-full",
            "bg-card/90 backdrop-blur-sm shadow-lg hover:bg-card transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <ChevronRight className="w-5 h-5 text-foreground" />
        </button>
      </div>
    </>
  )
}
