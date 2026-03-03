"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { Star, Heart } from "lucide-react"
import type { Product } from "@/lib/products"
import { shimmerBase64 } from "@/lib/shimmer"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  onPreview: (product: Product) => void
  isPreviewTarget?: boolean
  cardRef?: (el: HTMLDivElement | null) => void
}

export function ProductCard({
  product,
  onPreview,
  isPreviewTarget,
  cardRef,
}: ProductCardProps) {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <motion.div
      ref={cardRef}
      layoutId={`card-root-${product.id}`}
      className={cn(
        "group relative bg-card rounded-xl overflow-hidden cursor-pointer",
        "border border-border hover:border-muted-foreground/20 hover:shadow-md",
        isPreviewTarget && "ring-2 ring-primary ring-offset-2"
      )}
      onClick={() => onPreview(product)}
      role="button"
      tabIndex={0}
      aria-label={`Preview ${product.name}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onPreview(product)
        }
      }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <motion.div layoutId={`card-image-${product.id}`} className="absolute inset-0">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            placeholder="blur"
            blurDataURL={shimmerBase64(400, 500)}
          />
        </motion.div>

        {/* Badge */}
        {product.badge && (
          <span
            className={cn(
              "absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full z-10",
              product.badge === "Sale" && "bg-accent text-accent-foreground",
              product.badge === "New" && "bg-primary text-primary-foreground",
              product.badge === "Popular" && "bg-muted text-muted-foreground"
            )}
          >
            {product.badge === "Sale" && discount ? `-${discount}%` : product.badge}
          </span>
        )}

        {/* Wishlist */}
        <button
          className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-card/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-card"
          aria-label={`Save ${product.name}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Heart className="w-3.5 h-3.5 text-foreground" strokeWidth={1.5} />
        </button>

        {/* Color swatches */}
        {product.colors.length > 1 && (
          <div className="absolute bottom-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c.id}
                className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-sm"
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
          {product.brand}
        </p>
        <h3 className="text-sm font-semibold text-foreground leading-snug mb-1 text-balance line-clamp-2">
          {product.name}
        </h3>

        <div className="flex items-center gap-1 mb-2">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-3 h-3",
                  i < Math.floor(product.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-muted text-muted"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-foreground">${product.price}</span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">
              ${product.originalPrice}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
