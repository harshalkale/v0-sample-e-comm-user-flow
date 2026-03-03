"use client"

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  Heart,
  Share2,
  Star,
  ShoppingBag,
  Check,
  Truck,
  RotateCcw,
  Shield,
} from "lucide-react"
import type { Product } from "@/lib/products"
import { shimmerBase64 } from "@/lib/shimmer"
import { cn } from "@/lib/utils"

interface PDPViewProps {
  product: Product
  onBack: () => void
  /** layoutId of the image from the mini-preview — used for shared-element transition */
  sourceImageLayoutId?: string
}

const PAGE_SPRING = { type: "spring", stiffness: 340, damping: 38, mass: 0.9 }

export function PDPView({ product, onBack, sourceImageLayoutId }: PDPViewProps) {
  const [activeImage, setActiveImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product.colors[0])
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  )
  const [added, setAdded] = useState(false)

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  function handleAddToCart() {
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <motion.div
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
          <motion.button
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Go back"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.22 }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </motion.button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
            <span className="truncate">Shop</span>
            <span>/</span>
            <span className="capitalize truncate">{product.category}</span>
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
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-10 xl:gap-16">

          {/* Left: Images */}
          <div className="space-y-3">
            {/* Main image — shares layoutId with the carousel/sheet image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
              <motion.div
                layoutId={sourceImageLayoutId ?? `card-image-${product.id}`}
                className="absolute inset-0"
                transition={PAGE_SPRING}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Image
                      src={product.images[activeImage] ?? product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                      placeholder="blur"
                      blurDataURL={shimmerBase64(800, 800)}
                    />
                  </motion.div>
                </AnimatePresence>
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

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      "relative w-20 h-20 rounded-xl overflow-hidden bg-muted border-2 transition-all flex-shrink-0",
                      activeImage === i ? "border-primary" : "border-transparent hover:border-border"
                    )}
                  >
                    <Image src={img} alt={`View ${i + 1}`} fill className="object-cover" sizes="80px"
                      placeholder="blur" blurDataURL={shimmerBase64(80, 80)} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details — staggered entrance */}
          <motion.div
            className="space-y-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
            }}
          >
            {[
              // Brand / Name
              <div key="name">
                <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mb-1">{product.brand}</p>
                <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight text-balance">{product.name}</h1>
              </div>,

              // Rating
              <div key="rating" className="flex items-center gap-3">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={cn("w-4 h-4", i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")} />
                  ))}
                </div>
                <span className="text-sm font-semibold text-foreground">{product.rating}</span>
                <span className="text-sm text-muted-foreground">{product.reviewCount} reviews</span>
              </div>,

              // Price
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

              // Description
              <p key="desc" className="text-base text-muted-foreground leading-relaxed">{product.description}</p>,

              // Color picker
              <div key="colors">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-foreground">Color: <span className="font-normal">{selectedColor.name}</span></p>
                </div>
                <div className="flex gap-3">
                  {product.colors.map((c) => (
                    <button key={c.id} onClick={() => setSelectedColor(c)} aria-label={c.name}
                      className={cn("w-8 h-8 rounded-full border-2 transition-all", selectedColor.id === c.id ? "border-primary scale-110 shadow-md" : "border-transparent hover:border-border")}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>,

              // Size picker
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

              // CTAs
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

              // Trust badges
              <div key="trust" className="grid grid-cols-3 gap-3 pt-2">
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

              // Attributes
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

              // URL annotation
              <div key="url" className="border border-dashed border-border rounded-xl p-4 bg-muted/50">
                <p className="text-xs font-mono text-muted-foreground">
                  <span className="text-foreground font-semibold">Canonical URL:</span>{" "}
                  /p/{product.slug}?variant={selectedVariant.id}&color={selectedColor.id}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Full PDP — back returns to preview state on PLP</p>
              </div>,
            ].filter(Boolean).map((child, i) => (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } },
                }}
              >
                {child}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>
    </motion.div>
  )
}
