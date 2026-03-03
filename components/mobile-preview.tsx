"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from "framer-motion"
import { X, Heart, Share2, Star, ShoppingBag, ArrowUpRight } from "lucide-react"
import type { Product } from "@/lib/products"
import { shimmerBase64 } from "@/lib/shimmer"
import { cn } from "@/lib/utils"

interface MobilePreviewProps {
  product: Product
  allProducts: Product[]
  onClose: () => void
  onNavigateToPDP: (product: Product) => void
}

const SHEET_SPRING = { type: "spring", stiffness: 400, damping: 40, mass: 0.8 } as const
const SWIPE_THRESHOLD = 60
const SWIPE_VELOCITY_THRESHOLD = 400

export function MobilePreview({ product: initialProduct, allProducts, onClose, onNavigateToPDP }: MobilePreviewProps) {
  // Find the index of the passed product in allProducts
  const startIndex = allProducts.findIndex((p) => p.id === initialProduct.id)
  const [activeIndex, setActiveIndex] = useState(startIndex >= 0 ? startIndex : 0)
  const [direction, setDirection] = useState<1 | -1>(1)

  const activeProduct = allProducts[activeIndex]
  const prevProduct = allProducts[(activeIndex - 1 + allProducts.length) % allProducts.length]
  const nextProduct = allProducts[(activeIndex + 1) % allProducts.length]

  const [selectedColor, setSelectedColor] = useState(activeProduct.colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    activeProduct.variants.find((v) => v.stock > 0) ?? activeProduct.variants[0]
  )
  const firstFocusRef = useRef<HTMLButtonElement>(null)

  // y: drag to dismiss downward
  const y = useMotionValue(0)
  // x: drag to swipe between products
  const x = useMotionValue(0)

  const bgOpacity = useTransform(y, [0, 220], [0.55, 0])
  // As the sheet is swiped horizontally, fade it slightly
  const sheetOpacity = useTransform(x, [-120, 0, 120], [0.6, 1, 0.6])

  useEffect(() => {
    setSelectedColor(activeProduct.colors[0])
    setSelectedVariant(activeProduct.variants.find((v) => v.stock > 0) ?? activeProduct.variants[0])
  }, [activeProduct])

  useEffect(() => {
    firstFocusRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  // Swipe left/right to navigate products
  const navigateTo = useCallback((dir: 1 | -1) => {
    setDirection(dir)
    const next = (activeIndex + dir + allProducts.length) % allProducts.length
    setActiveIndex(next)
    animate(x, 0, { duration: 0 })
  }, [activeIndex, allProducts.length, x])

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity } = info

    // Dismiss downward
    if (offset.y > 100 || velocity.y > 500) {
      animate(y, 500, { duration: 0.25 })
      setTimeout(onClose, 240)
      return
    }

    // Swipe to next/prev product (horizontal)
    if (Math.abs(offset.x) > Math.abs(offset.y)) {
      if (offset.x < -SWIPE_THRESHOLD || velocity.x < -SWIPE_VELOCITY_THRESHOLD) {
        navigateTo(1)
        return
      }
      if (offset.x > SWIPE_THRESHOLD || velocity.x > SWIPE_VELOCITY_THRESHOLD) {
        navigateTo(-1)
        return
      }
    }

    // Snap back
    animate(y, 0, SHEET_SPRING)
    animate(x, 0, SHEET_SPRING)
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-40 bg-foreground/55 backdrop-blur-sm"
        style={{ opacity: bgOpacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Shadow card — PREV (behind, offset left) */}
      <motion.div
        key={`shadow-prev-${prevProduct.id}`}
        className="fixed bottom-0 left-0 right-0 z-41 rounded-t-2xl overflow-hidden bg-card shadow-2xl"
        style={{
          maxHeight: "92dvh",
          x: "-4%",
          scaleX: 0.95,
          originX: 0.5,
          originY: 1,
        }}
        initial={{ y: "100%" }}
        animate={{ y: "3%" }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        aria-hidden="true"
      >
        <div className="relative aspect-[3/4] bg-muted mx-4 mt-3 rounded-xl overflow-hidden opacity-60">
          <Image src={prevProduct.image} alt="" fill className="object-cover" sizes="100vw"
            placeholder="blur" blurDataURL={shimmerBase64(400, 600)} />
        </div>
      </motion.div>

      {/* Shadow card — NEXT (behind, offset right) */}
      <motion.div
        key={`shadow-next-${nextProduct.id}`}
        className="fixed bottom-0 left-0 right-0 z-41 rounded-t-2xl overflow-hidden bg-card shadow-2xl"
        style={{
          maxHeight: "92dvh",
          x: "4%",
          scaleX: 0.95,
          originX: 0.5,
          originY: 1,
        }}
        initial={{ y: "100%" }}
        animate={{ y: "3%" }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        aria-hidden="true"
      >
        <div className="relative aspect-[3/4] bg-muted mx-4 mt-3 rounded-xl overflow-hidden opacity-60">
          <Image src={nextProduct.image} alt="" fill className="object-cover" sizes="100vw"
            placeholder="blur" blurDataURL={shimmerBase64(400, 600)} />
        </div>
      </motion.div>

      {/* Active bottom sheet */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={activeProduct.name}
        className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl overflow-hidden max-h-[92dvh] flex flex-col shadow-2xl"
        style={{ y, x, opacity: sheetOpacity }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        drag
        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.4, left: 0.4, right: 0.4 }}
        onDragEnd={handleDragEnd}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Scrollable content */}
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={activeProduct.id}
            className="overflow-y-auto flex-1 scrollbar-hide"
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* Hero image */}
            <div className="relative aspect-square bg-muted mx-4 mt-2 rounded-xl overflow-hidden">
              <motion.div layoutId={`card-image-${activeProduct.id}`} className="absolute inset-0">
                <Image src={activeProduct.image} alt={activeProduct.name} fill className="object-cover"
                  sizes="100vw" priority placeholder="blur" blurDataURL={shimmerBase64(600, 600)} />
              </motion.div>
              {activeProduct.badge && (
                <span className={cn(
                  "absolute top-3 left-3 z-10 text-xs font-semibold px-2 py-0.5 rounded-full",
                  activeProduct.badge === "Sale" && "bg-accent text-accent-foreground",
                  activeProduct.badge === "New" && "bg-primary text-primary-foreground",
                  activeProduct.badge === "Popular" && "bg-muted text-foreground"
                )}>
                  {activeProduct.badge}
                </span>
              )}
              <button onClick={onClose} aria-label="Close"
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card transition-colors">
                <X className="w-4 h-4 text-foreground" />
              </button>
            </div>

            {/* Dot indicators */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {allProducts.map((_, i) => (
                <button key={i} onClick={() => { setDirection(i > activeIndex ? 1 : -1); setActiveIndex(i) }}
                  aria-label={`Product ${i + 1}`}
                  className={cn("rounded-full transition-all duration-200",
                    i === activeIndex ? "w-4 h-1.5 bg-foreground" : "w-1.5 h-1.5 bg-foreground/25")}
                />
              ))}
            </div>

            {/* Product info */}
            <div className="px-5 pt-4 pb-8 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{activeProduct.brand}</p>
                  <h2 className="text-xl font-bold text-foreground leading-tight mt-0.5 text-balance">{activeProduct.name}</h2>
                </div>
                <div className="flex gap-2 mt-0.5">
                  <button aria-label="Save product" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors">
                    <Heart className="w-4 h-4 text-foreground" strokeWidth={1.5} />
                  </button>
                  <button aria-label="Share product" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors">
                    <Share2 className="w-4 h-4 text-foreground" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cn("w-3.5 h-3.5", i < Math.floor(activeProduct.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-foreground">{activeProduct.rating}</span>
                  <span className="text-sm text-muted-foreground">({activeProduct.reviewCount})</span>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-foreground">${activeProduct.price}</span>
                  {activeProduct.originalPrice && (
                    <span className="ml-2 text-sm text-muted-foreground line-through">${activeProduct.originalPrice}</span>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">{activeProduct.shortDescription}</p>

              {activeProduct.colors.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                    Color — <span className="font-normal normal-case">{selectedColor.name}</span>
                  </p>
                  <div className="flex gap-2">
                    {activeProduct.colors.map((c) => (
                      <button key={c.id} onClick={() => setSelectedColor(c)} aria-label={c.name}
                        className={cn("w-7 h-7 rounded-full border-2 transition-all",
                          selectedColor.id === c.id ? "border-primary scale-110" : "border-transparent hover:border-border")}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {activeProduct.variants.length > 1 && (
                <div>
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                    Size — <span className="font-normal normal-case">{selectedVariant.size}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeProduct.variants.map((v) => (
                      <button key={v.id} onClick={() => v.stock > 0 && setSelectedVariant(v)} disabled={v.stock === 0}
                        className={cn(
                          "min-w-[44px] h-9 px-3 text-sm rounded-lg border transition-all",
                          selectedVariant.id === v.id ? "border-primary bg-primary text-primary-foreground font-semibold" :
                            v.stock === 0 ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40" :
                              "border-border hover:border-foreground text-foreground"
                        )}>
                        {v.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {activeProduct.attributes.slice(0, 4).map((attr) => (
                  <div key={attr.label} className="bg-secondary rounded-lg px-3 py-2">
                    <p className="text-xs text-muted-foreground">{attr.label}</p>
                    <p className="text-xs font-semibold text-foreground mt-0.5">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* CTA bar */}
        <div className="flex gap-3 px-5 py-4 border-t border-border bg-card flex-shrink-0">
          <button
            ref={firstFocusRef}
            onClick={() => onNavigateToPDP(activeProduct)}
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-secondary text-foreground text-sm font-semibold border border-border hover:bg-muted transition-colors"
          >
            <ArrowUpRight className="w-4 h-4" />
            View Details
          </button>
          <button className="flex-[2] flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity">
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
        </div>
      </motion.div>
    </>
  )
}
