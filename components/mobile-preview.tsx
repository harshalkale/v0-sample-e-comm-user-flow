"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { motion, useMotionValue, useTransform, animate } from "framer-motion"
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

const SHEET_SPRING = { type: "spring", stiffness: 400, damping: 40, mass: 0.8 }

export function MobilePreview({ product, onClose, onNavigateToPDP }: MobilePreviewProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  )
  const firstFocusRef = useRef<HTMLButtonElement>(null)

  // Drag to dismiss
  const y = useMotionValue(0)
  const opacity = useTransform(y, [0, 220], [1, 0])
  const bgOpacity = useTransform(y, [0, 220], [0.55, 0])

  useEffect(() => {
    setSelectedColor(product.colors[0])
    setSelectedVariant(product.variants.find((v) => v.stock > 0) ?? product.variants[0])
  }, [product])

  useEffect(() => {
    firstFocusRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  function handleDragEnd(_: unknown, info: { offset: { y: number }; velocity: { y: number } }) {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      animate(y, 500, { duration: 0.25 })
      setTimeout(onClose, 240)
    } else {
      animate(y, 0, SHEET_SPRING)
    }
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

      {/* Bottom sheet */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl overflow-hidden max-h-[92dvh] flex flex-col shadow-2xl"
        style={{ y }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.4 }}
        onDragEnd={handleDragEnd}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0 cursor-grab active:cursor-grabbing">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 scrollbar-hide">
          {/* Hero image */}
          <div className="relative aspect-square bg-muted mx-4 mt-2 rounded-xl overflow-hidden">
            <motion.div layoutId={`card-image-${product.id}`} className="absolute inset-0">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="100vw"
                priority
                placeholder="blur"
                blurDataURL={shimmerBase64(600, 600)}
              />
            </motion.div>
            {product.badge && (
              <span className={cn(
                "absolute top-3 left-3 z-10 text-xs font-semibold px-2 py-0.5 rounded-full",
                product.badge === "Sale" && "bg-accent text-accent-foreground",
                product.badge === "New" && "bg-primary text-primary-foreground",
                product.badge === "Popular" && "bg-muted text-foreground"
              )}>
                {product.badge}
              </span>
            )}
          </div>

          {/* Product info */}
          <div className="px-5 pt-4 pb-8 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.brand}</p>
                <h2 className="text-xl font-bold text-foreground leading-tight mt-0.5 text-balance">{product.name}</h2>
              </div>
              <div className="flex gap-2 mt-0.5">
                <button aria-label="Save product" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors" onClick={(e) => e.stopPropagation()}>
                  <Heart className="w-4 h-4 text-foreground" strokeWidth={1.5} />
                </button>
                <button aria-label="Share product" className="p-2 rounded-full bg-secondary hover:bg-border transition-colors" onClick={(e) => e.stopPropagation()}>
                  <Share2 className="w-4 h-4 text-foreground" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={cn("w-3.5 h-3.5", i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                  ))}
                </div>
                <span className="text-sm font-medium text-foreground">{product.rating}</span>
                <span className="text-sm text-muted-foreground">({product.reviewCount})</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-foreground">${product.price}</span>
                {product.originalPrice && (
                  <span className="ml-2 text-sm text-muted-foreground line-through">${product.originalPrice}</span>
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">{product.shortDescription}</p>

            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                  Color — <span className="font-normal normal-case">{selectedColor.name}</span>
                </p>
                <div className="flex gap-2">
                  {product.colors.map((c) => (
                    <button key={c.id} onClick={() => setSelectedColor(c)} aria-label={c.name}
                      className={cn("w-7 h-7 rounded-full border-2 transition-all", selectedColor.id === c.id ? "border-primary scale-110" : "border-transparent hover:border-border")}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {product.variants.length > 1 && (
              <div>
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                  Size — <span className="font-normal normal-case">{selectedVariant.size}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button key={v.id} onClick={() => v.stock > 0 && setSelectedVariant(v)} disabled={v.stock === 0}
                      className={cn(
                        "min-w-[44px] h-9 px-3 text-sm rounded-lg border transition-all",
                        selectedVariant.id === v.id ? "border-primary bg-primary text-primary-foreground font-semibold" : v.stock === 0 ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40" : "border-border hover:border-foreground text-foreground"
                      )}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {product.attributes.slice(0, 4).map((attr) => (
                <div key={attr.label} className="bg-secondary rounded-lg px-3 py-2">
                  <p className="text-xs text-muted-foreground">{attr.label}</p>
                  <p className="text-xs font-semibold text-foreground mt-0.5">{attr.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA bar */}
        <div className="flex gap-3 px-5 py-4 border-t border-border bg-card flex-shrink-0">
          <button
            ref={firstFocusRef}
            onClick={() => onNavigateToPDP(product)}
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
