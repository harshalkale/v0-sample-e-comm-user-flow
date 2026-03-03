"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import { motion, AnimatePresence, LayoutGroup } from "framer-motion"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Star,
  ShoppingBag,
} from "lucide-react"
import type { Product } from "@/lib/products"
import { shimmerBase64 } from "@/lib/shimmer"
import { cn } from "@/lib/utils"

interface DesktopCarouselProps {
  products: Product[]
  initialIndex: number
  onClose: () => void
  onNavigateToPDP: (product: Product) => void
  onIndexChange: (index: number) => void
}

// Spring used for the card expand/close
const CARD_SPRING = { type: "spring", stiffness: 380, damping: 40, mass: 0.8 }
const OVERLAY_EASE = { duration: 0.25, ease: [0.32, 0.72, 0, 1] }

export function DesktopCarousel({
  products,
  initialIndex,
  onClose,
  onNavigateToPDP,
  onIndexChange,
}: DesktopCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [selectedColor, setSelectedColor] = useState(products[initialIndex].colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    products[initialIndex].variants.find((v) => v.stock > 0) ?? products[initialIndex].variants[0]
  )
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const product = products[activeIndex]
  const prevProduct = products[(activeIndex - 1 + products.length) % products.length]
  const nextProduct = products[(activeIndex + 1) % products.length]

  // Sync external index changes (e.g. popstate)
  useEffect(() => {
    setActiveIndex(initialIndex)
  }, [initialIndex])

  // Reset selections on product change
  useEffect(() => {
    setSelectedColor(product.colors[0])
    setSelectedVariant(product.variants.find((v) => v.stock > 0) ?? product.variants[0])
  }, [product])

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  const navigate = useCallback(
    (dir: 1 | -1) => {
      setDirection(dir)
      const next = (activeIndex + dir + products.length) % products.length
      setActiveIndex(next)
      onIndexChange(next)
    },
    [activeIndex, products.length, onIndexChange]
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight" || e.key === "ArrowDown") navigate(1)
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") navigate(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <LayoutGroup>
      {/* Backdrop */}
      <motion.div
        key="carousel-backdrop"
        className="fixed inset-0 z-40 bg-foreground/55 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={OVERLAY_EASE}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Stage */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Product preview: ${product.name}`}
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      >
        {/* Prev nav */}
        <button
          onClick={() => navigate(-1)}
          aria-label="Previous product"
          className={cn(
            "pointer-events-auto absolute left-4 xl:left-8 p-3 rounded-full z-20",
            "bg-card/90 backdrop-blur-sm shadow-lg hover:bg-card transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>

        {/* Stacked cards */}
        <div className="pointer-events-auto relative w-full max-w-2xl mx-16 xl:mx-24" style={{ perspective: 1200 }}>

          {/* Shadow card — prev (behind, left) */}
          <motion.div
            key={`shadow-prev-${prevProduct.id}`}
            className="absolute inset-0 bg-card rounded-2xl overflow-hidden pointer-events-none"
            animate={{ x: "-6%", y: "12px", scale: 0.93, opacity: 0.5, rotateY: 3 }}
            transition={CARD_SPRING}
            aria-hidden="true"
          >
            <div className="relative w-full h-full min-h-[480px]">
              <Image
                src={prevProduct.image}
                alt=""
                fill
                className="object-cover opacity-60"
                sizes="30vw"
                placeholder="blur"
                blurDataURL={shimmerBase64(400, 500)}
              />
            </div>
          </motion.div>

          {/* Shadow card — next (behind, right) */}
          <motion.div
            key={`shadow-next-${nextProduct.id}`}
            className="absolute inset-0 bg-card rounded-2xl overflow-hidden pointer-events-none"
            animate={{ x: "6%", y: "12px", scale: 0.93, opacity: 0.5, rotateY: -3 }}
            transition={CARD_SPRING}
            aria-hidden="true"
          >
            <div className="relative w-full h-full min-h-[480px]">
              <Image
                src={nextProduct.image}
                alt=""
                fill
                className="object-cover opacity-60"
                sizes="30vw"
                placeholder="blur"
                blurDataURL={shimmerBase64(400, 500)}
              />
            </div>
          </motion.div>

          {/* Active card */}
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.div
              key={product.id}
              layoutId={`card-root-${product.id}`}
              className="relative bg-card rounded-2xl shadow-2xl overflow-hidden z-10"
              custom={direction}
              initial={{ opacity: 0, x: direction * 60, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -60, scale: 0.96 }}
              transition={CARD_SPRING}
            >
              {/* Close */}
              <button
                ref={closeButtonRef}
                onClick={onClose}
                aria-label="Close preview"
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-card/90 backdrop-blur-sm hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4 text-foreground" />
              </button>

              <div className="flex flex-col md:flex-row max-h-[85dvh]">
                {/* Image panel */}
                <div className="relative md:w-[45%] aspect-square md:aspect-auto bg-muted flex-shrink-0 min-h-[280px]">
                  <motion.div layoutId={`card-image-${product.id}`} className="absolute inset-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 45vw"
                      priority
                      placeholder="blur"
                      blurDataURL={shimmerBase64(600, 700)}
                    />
                  </motion.div>
                  {product.badge && (
                    <span className={cn(
                      "absolute top-3 left-3 z-10 text-xs font-semibold px-2 py-0.5 rounded-full",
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
                        <button aria-label="Save" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors">
                          <Heart className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                        <button aria-label="Share" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors">
                          <Share2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    {/* Rating + Price */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={cn("w-3.5 h-3.5", i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">{product.rating} ({product.reviewCount})</span>
                      </div>
                      <div>
                        <span className="text-xl font-bold text-foreground">${product.price}</span>
                        {product.originalPrice && (
                          <span className="ml-2 text-sm text-muted-foreground line-through">${product.originalPrice}</span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">{product.shortDescription}</p>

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
                              className={cn("w-6 h-6 rounded-full border-2 transition-all", selectedColor.id === c.id ? "border-primary scale-110" : "border-transparent hover:border-border")}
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
                                selectedVariant.id === v.id ? "border-primary bg-primary text-primary-foreground font-semibold" : v.stock === 0 ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40" : "border-border hover:border-foreground text-foreground"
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

              {/* Dot indicators */}
              <div className="absolute top-4 right-16 flex items-center gap-1">
                {products.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setDirection(i > activeIndex ? 1 : -1); setActiveIndex(i); onIndexChange(i) }}
                    aria-label={`Go to product ${i + 1}`}
                    className={cn("rounded-full transition-all duration-200", i === activeIndex ? "w-4 h-1.5 bg-foreground" : "w-1.5 h-1.5 bg-foreground/30 hover:bg-foreground/60")}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Next nav */}
        <button
          onClick={() => navigate(1)}
          aria-label="Next product"
          className={cn(
            "pointer-events-auto absolute right-4 xl:right-8 p-3 rounded-full z-20",
            "bg-card/90 backdrop-blur-sm shadow-lg hover:bg-card transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <ChevronRight className="w-5 h-5 text-foreground" />
        </button>
      </div>
    </LayoutGroup>
  )
}
