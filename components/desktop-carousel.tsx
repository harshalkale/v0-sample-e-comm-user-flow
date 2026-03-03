"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
  useDragControls,
  type PanInfo,
} from "framer-motion"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Star,
  ShoppingBag,
  ArrowLeft,
  Check,
  Truck,
  RotateCcw,
  Shield,
  GripHorizontal,
} from "lucide-react"
import type { Product } from "@/lib/products"
import { shimmerBase64 } from "@/lib/shimmer"
import { cn } from "@/lib/utils"

interface DesktopSheetProps {
  products: Product[]
  initialIndex: number
  onClose: () => void
  onNavigateToPDP: (product: Product) => void
  onIndexChange: (index: number) => void
}

const SHEET_SPRING = { type: "spring", stiffness: 420, damping: 46, mass: 0.9 } as const
const EXPAND_SPRING = { type: "spring", stiffness: 340, damping: 42, mass: 1 } as const
const CARD_SPRING = { type: "spring", stiffness: 380, damping: 40, mass: 0.8 } as const

// Height the sheet occupies in mini state (as fraction of viewport height)
const MINI_HEIGHT_VH = 0.78
// Drag upward distance (px) required to trigger full expansion
const EXPAND_THRESHOLD = -90

export function DesktopCarousel({
  products,
  initialIndex,
  onClose,
  onNavigateToPDP,
  onIndexChange,
}: DesktopSheetProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [selectedColor, setSelectedColor] = useState(products[initialIndex].colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    products[initialIndex].variants.find((v) => v.stock > 0) ?? products[initialIndex].variants[0]
  )
  // "mini" = bottom sheet preview, "full" = expanded PDP
  const [mode, setMode] = useState<"mini" | "full">("mini")
  const [added, setAdded] = useState(false)

  const dragControls = useDragControls()
  // y motion value: 0 = fully open mini sheet, negative = dragged upward
  const y = useMotionValue(0)
  // Sheet height animates between mini and full
  const sheetHeight = useMotionValue(MINI_HEIGHT_VH * window.innerHeight)

  const backdropOpacity = useTransform(y, [-200, 0], [0.85, 0.55])
  const dragHintOpacity = useTransform(y, [-40, 0], [0, 1])

  const product = products[activeIndex]
  const prevProduct = products[(activeIndex - 1 + products.length) % products.length]
  const nextProduct = products[(activeIndex + 1) % products.length]

  const closeButtonRef = useRef<HTMLButtonElement>(null)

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
      if (mode === "full") return
      setDirection(dir)
      const next = (activeIndex + dir + products.length) % products.length
      setActiveIndex(next)
      onIndexChange(next)
    },
    [activeIndex, products.length, onIndexChange, mode]
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { if (mode === "full") collapseToMini(); else onClose() }
      if (mode === "mini") {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") navigate(1)
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") navigate(-1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const expandToFull = useCallback(() => {
    setMode("full")
    // Push PDP URL
    onNavigateToPDP(product)
    animate(y, 0, EXPAND_SPRING)
    animate(sheetHeight, window.innerHeight, EXPAND_SPRING)
  }, [product, onNavigateToPDP, y, sheetHeight])

  const collapseToMini = useCallback(() => {
    setMode("mini")
    animate(y, 0, SHEET_SPRING)
    animate(sheetHeight, MINI_HEIGHT_VH * window.innerHeight, SHEET_SPRING)
  }, [y, sheetHeight])

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (mode === "mini" && info.offset.y < EXPAND_THRESHOLD) {
      expandToFull()
    } else {
      // snap back
      animate(y, 0, SHEET_SPRING)
    }
  }

  function handleAddToCart() {
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="sheet-backdrop"
        className="fixed inset-0 z-40 bg-foreground/55 backdrop-blur-md"
        style={{ opacity: backdropOpacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.55 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
        onClick={() => mode === "mini" ? onClose() : collapseToMini()}
        aria-hidden="true"
      />

      {/* Sheet */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Product preview: ${product.name}`}
        className="fixed bottom-0 left-1/2 z-50 -translate-x-1/2 w-full overflow-hidden"
        style={{
          maxWidth: mode === "full" ? "100vw" : "min(82vw, 1100px)",
          height: sheetHeight,
          borderRadius: mode === "full" ? "0px" : "20px 20px 0 0",
        }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_SPRING}
        drag={mode === "mini" ? "y" : false}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: -window.innerHeight * 0.4, bottom: 60 }}
        dragElastic={{ top: 0.3, bottom: 0.15 }}
        onDragEnd={handleDragEnd}
        style={{ y, maxWidth: mode === "full" ? "100vw" : "min(82vw, 1100px)", height: sheetHeight, borderRadius: mode === "full" ? "0px" : "20px 20px 0 0" } as React.CSSProperties}
      >
        <div className="relative w-full h-full bg-card flex flex-col overflow-hidden">

          {/* ── MINI MODE CONTENT ── */}
          <AnimatePresence mode="wait">
            {mode === "mini" && (
              <motion.div
                key="mini-content"
                className="flex flex-col h-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {/* Drag handle */}
                <motion.div
                  className="flex-shrink-0 flex flex-col items-center pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none"
                  style={{ opacity: dragHintOpacity }}
                  onPointerDown={(e) => dragControls.start(e)}
                >
                  <div className="w-10 h-1 rounded-full bg-border" />
                  <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-1">
                    <GripHorizontal className="w-3 h-3" />
                    Drag up for full details
                  </p>
                </motion.div>

                {/* Close button */}
                <button
                  ref={closeButtonRef}
                  onClick={onClose}
                  aria-label="Close preview"
                  className="absolute top-3 right-4 z-20 p-2 rounded-full bg-secondary hover:bg-border transition-colors"
                >
                  <X className="w-4 h-4 text-foreground" />
                </button>

                {/* Card row: prev shadow | active | next shadow */}
                <div className="flex-1 flex items-stretch gap-0 min-h-0 px-2 pb-2 relative">

                  {/* Prev arrow + shadow card */}
                  <div className="flex items-center">
                    <button
                      onClick={() => navigate(-1)}
                      aria-label="Previous product"
                      className="relative z-20 p-2 rounded-full bg-card/90 backdrop-blur-sm shadow-md hover:bg-secondary transition-colors mr-1.5"
                    >
                      <ChevronLeft className="w-4 h-4 text-foreground" />
                    </button>
                    {/* Shadow card left */}
                    <motion.div
                      key={`prev-shadow-${prevProduct.id}`}
                      className="relative rounded-xl overflow-hidden bg-muted flex-shrink-0 pointer-events-none"
                      style={{ width: "clamp(60px, 8vw, 100px)", height: "100%" }}
                      animate={{ opacity: 0.55, scale: 0.95 }}
                      transition={CARD_SPRING}
                      aria-hidden="true"
                    >
                      <Image
                        src={prevProduct.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="100px"
                        placeholder="blur"
                        blurDataURL={shimmerBase64(100, 200)}
                      />
                      <div className="absolute inset-0 bg-background/30" />
                    </motion.div>
                  </div>

                  {/* Active card */}
                  <AnimatePresence mode="popLayout" custom={direction}>
                    <motion.div
                      key={product.id}
                      className="flex-1 flex flex-col min-w-0 rounded-2xl overflow-hidden bg-card shadow-xl z-10 mx-2"
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -50 }}
                      transition={CARD_SPRING}
                    >
                      {/* Image */}
                      <div className="relative flex-shrink-0 bg-muted" style={{ height: "45%" }}>
                        <motion.div
                          layoutId={`card-image-${product.id}`}
                          className="absolute inset-0"
                          transition={EXPAND_SPRING}
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="60vw"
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
                            {product.badge === "Sale" && discount ? `-${discount}%` : product.badge}
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 flex flex-col overflow-hidden p-4 gap-3">
                        {/* Brand / name / price row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.brand}</p>
                            <h2 className="text-lg font-bold text-foreground leading-tight truncate">{product.name}</h2>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-lg font-bold text-foreground">${product.price}</p>
                            {product.originalPrice && (
                              <p className="text-xs text-muted-foreground line-through">${product.originalPrice}</p>
                            )}
                          </div>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-1.5">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={cn("w-3 h-3", i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">{product.rating} ({product.reviewCount})</span>
                        </div>

                        {/* Colors */}
                        <div className="flex items-center gap-2">
                          {product.colors.map((c) => (
                            <button
                              key={c.id}
                              onClick={() => setSelectedColor(c)}
                              aria-label={c.name}
                              className={cn("w-5 h-5 rounded-full border-2 transition-all", selectedColor.id === c.id ? "border-primary scale-110" : "border-transparent hover:border-border")}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>

                        {/* Sizes */}
                        {product.variants.length > 1 && (
                          <div className="flex flex-wrap gap-1">
                            {product.variants.map((v) => (
                              <button
                                key={v.id}
                                onClick={() => v.stock > 0 && setSelectedVariant(v)}
                                disabled={v.stock === 0}
                                className={cn(
                                  "min-w-[34px] h-7 px-2 text-xs rounded-lg border transition-all",
                                  selectedVariant.id === v.id ? "border-primary bg-primary text-primary-foreground font-semibold" : v.stock === 0 ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40" : "border-border hover:border-foreground"
                                )}
                              >
                                {v.size}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* CTAs */}
                        <div className="flex gap-2 mt-auto">
                          <button
                            onClick={expandToFull}
                            className="flex-1 h-9 rounded-xl border-2 border-primary text-primary text-sm font-semibold hover:bg-secondary transition-colors"
                          >
                            View Details
                          </button>
                          <button className="flex-[2] h-9 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity">
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Next shadow card + arrow */}
                  <div className="flex items-center">
                    {/* Shadow card right */}
                    <motion.div
                      key={`next-shadow-${nextProduct.id}`}
                      className="relative rounded-xl overflow-hidden bg-muted flex-shrink-0 pointer-events-none"
                      style={{ width: "clamp(60px, 8vw, 100px)", height: "100%" }}
                      animate={{ opacity: 0.55, scale: 0.95 }}
                      transition={CARD_SPRING}
                      aria-hidden="true"
                    >
                      <Image
                        src={nextProduct.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="100px"
                        placeholder="blur"
                        blurDataURL={shimmerBase64(100, 200)}
                      />
                      <div className="absolute inset-0 bg-background/30" />
                    </motion.div>
                    <button
                      onClick={() => navigate(1)}
                      aria-label="Next product"
                      className="relative z-20 p-2 rounded-full bg-card/90 backdrop-blur-sm shadow-md hover:bg-secondary transition-colors ml-1.5"
                    >
                      <ChevronRight className="w-4 h-4 text-foreground" />
                    </button>
                  </div>
                </div>

                {/* Dot indicators */}
                <div className="flex-shrink-0 flex items-center justify-center gap-1.5 pb-3">
                  {products.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => { setDirection(i > activeIndex ? 1 : -1); setActiveIndex(i); onIndexChange(i) }}
                      aria-label={`Go to product ${i + 1}`}
                      className={cn("rounded-full transition-all duration-200", i === activeIndex ? "w-4 h-1.5 bg-foreground" : "w-1.5 h-1.5 bg-foreground/25 hover:bg-foreground/50")}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── FULL / PDP MODE CONTENT ── */}
            {mode === "full" && (
              <motion.div
                key="full-content"
                className="flex flex-col h-full overflow-y-auto scrollbar-hide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.1 }}
              >
                {/* Sticky header */}
                <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-md border-b border-border flex-shrink-0">
                  <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-4">
                    <button
                      onClick={collapseToMini}
                      className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="Back to preview"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
                      <span>Shop</span>
                      <span>/</span>
                      <span className="capitalize">{product.category}</span>
                      <span>/</span>
                      <span className="text-foreground font-medium truncate">{product.name}</span>
                    </nav>
                    <div className="ml-auto flex items-center gap-2">
                      <button aria-label="Save" className="p-2 rounded-full hover:bg-secondary transition-colors">
                        <Heart className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button aria-label="Share" className="p-2 rounded-full hover:bg-secondary transition-colors">
                        <Share2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button onClick={onClose} aria-label="Close" className="p-2 rounded-full hover:bg-secondary transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </header>

                {/* PDP body */}
                <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
                  <div className="grid lg:grid-cols-2 gap-10 xl:gap-16">

                    {/* Left: image — shares layoutId with card */}
                    <div className="space-y-3">
                      <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                        <motion.div
                          layoutId={`card-image-${product.id}`}
                          className="absolute inset-0"
                          transition={EXPAND_SPRING}
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            priority
                            placeholder="blur"
                            blurDataURL={shimmerBase64(800, 800)}
                          />
                        </motion.div>
                        {product.badge && (
                          <span className={cn(
                            "absolute top-4 left-4 z-10 text-sm font-semibold px-3 py-1 rounded-full",
                            product.badge === "Sale" && "bg-accent text-accent-foreground",
                            product.badge === "New" && "bg-primary text-primary-foreground",
                            product.badge === "Popular" && "bg-muted text-foreground"
                          )}>
                            {product.badge === "Sale" && discount ? `-${discount}%` : product.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right: details — staggered entrance */}
                    <motion.div
                      className="space-y-6"
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: {},
                        visible: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } },
                      }}
                    >
                      {([
                        <div key="name">
                          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mb-1">{product.brand}</p>
                          <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight text-balance">{product.name}</h1>
                        </div>,

                        <div key="rating" className="flex items-center gap-3">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={cn("w-4 h-4", i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                            ))}
                          </div>
                          <span className="text-sm font-semibold text-foreground">{product.rating}</span>
                          <span className="text-sm text-muted-foreground">{product.reviewCount} reviews</span>
                        </div>,

                        <div key="price" className="flex items-baseline gap-3">
                          <span className="text-3xl font-bold text-foreground">${product.price}</span>
                          {product.originalPrice && (
                            <>
                              <span className="text-lg text-muted-foreground line-through">${product.originalPrice}</span>
                              <span className="text-sm font-semibold text-accent-foreground bg-accent px-2 py-0.5 rounded-full">
                                Save ${product.originalPrice - product.price}
                              </span>
                            </>
                          )}
                        </div>,

                        <p key="desc" className="text-base text-muted-foreground leading-relaxed">{product.description}</p>,

                        <div key="colors">
                          <p className="text-sm font-semibold text-foreground mb-3">Color: <span className="font-normal">{selectedColor.name}</span></p>
                          <div className="flex gap-3">
                            {product.colors.map((c) => (
                              <button key={c.id} onClick={() => setSelectedColor(c)} aria-label={c.name}
                                className={cn("w-8 h-8 rounded-full border-2 transition-all", selectedColor.id === c.id ? "border-primary scale-110 shadow-md" : "border-transparent hover:border-border")}
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>
                        </div>,

                        product.variants.length > 1 ? (
                          <div key="sizes">
                            <div className="flex items-center justify-between mb-3">
                              <p className="text-sm font-semibold text-foreground">Size: <span className="font-normal">{selectedVariant.size}</span></p>
                              <button className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors">Size guide</button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {product.variants.map((v) => (
                                <button key={v.id} onClick={() => v.stock > 0 && setSelectedVariant(v)} disabled={v.stock === 0}
                                  className={cn(
                                    "min-w-[52px] h-11 px-4 text-sm rounded-xl border-2 transition-all font-medium",
                                    selectedVariant.id === v.id ? "border-primary bg-primary text-primary-foreground" : v.stock === 0 ? "border-border text-muted-foreground line-through cursor-not-allowed opacity-40" : "border-border hover:border-foreground text-foreground"
                                  )}
                                >
                                  {v.size}
                                </button>
                              ))}
                            </div>
                            {selectedVariant.stock <= 3 && selectedVariant.stock > 0 && (
                              <p className="mt-2 text-xs font-medium text-accent-foreground">Only {selectedVariant.stock} left</p>
                            )}
                          </div>
                        ) : null,

                        <div key="ctas" className="flex flex-col sm:flex-row gap-3">
                          <button
                            onClick={handleAddToCart}
                            className={cn(
                              "flex-1 h-12 flex items-center justify-center gap-2 rounded-xl text-base font-bold transition-all",
                              added ? "bg-green-600 text-white" : "bg-primary text-primary-foreground hover:opacity-90"
                            )}
                          >
                            {added ? <><Check className="w-5 h-5" /> Added!</> : <><ShoppingBag className="w-5 h-5" /> Add to Cart</>}
                          </button>
                          <button className="flex-1 h-12 flex items-center justify-center rounded-xl border-2 border-primary text-primary text-base font-bold hover:bg-secondary transition-colors">
                            Buy Now
                          </button>
                        </div>,

                        <div key="trust" className="grid grid-cols-3 gap-3">
                          {([
                            { icon: Truck, label: "Free shipping", sub: "Over $100" },
                            { icon: RotateCcw, label: "Free returns", sub: "30 days" },
                            { icon: Shield, label: "Secure checkout", sub: "256-bit SSL" },
                          ] as const).map(({ icon: Icon, label, sub }) => (
                            <div key={label} className="flex flex-col items-center text-center gap-1 p-3 bg-secondary rounded-xl">
                              <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                              <p className="text-xs font-semibold text-foreground">{label}</p>
                              <p className="text-xs text-muted-foreground">{sub}</p>
                            </div>
                          ))}
                        </div>,

                        <div key="attrs" className="border-t border-border pt-6 space-y-3">
                          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Product Details</h3>
                          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
                            {product.attributes.map((attr) => (
                              <div key={attr.label}>
                                <dt className="text-xs text-muted-foreground">{attr.label}</dt>
                                <dd className="text-sm font-medium text-foreground mt-0.5">{attr.value}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>,

                        <div key="url" className="border border-dashed border-border rounded-xl p-4 bg-muted/50">
                          <p className="text-xs font-mono text-muted-foreground">
                            <span className="text-foreground font-semibold">Canonical URL:</span>{" "}
                            /p/{product.slug}?variant={selectedVariant.id}&color={selectedColor.id}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">Full PDP — URL shallow-routed, back returns to preview</p>
                        </div>,
                      ] as React.ReactNode[]).filter(Boolean).map((child, i) => (
                        <motion.div
                          key={i}
                          variants={{
                            hidden: { opacity: 0, y: 14 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } },
                          }}
                        >
                          {child}
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  )
}
