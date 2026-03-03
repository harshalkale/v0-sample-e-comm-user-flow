"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { motion, AnimatePresence, LayoutGroup } from "framer-motion"
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import { MobilePreview } from "@/components/mobile-preview"
import { DesktopCarousel } from "@/components/desktop-carousel"
import { PDPView } from "@/components/pdp-view"
import {
  PRODUCTS,
  CATEGORIES,
  SORT_OPTIONS,
  getProductById,
  type Product,
} from "@/lib/products"
import { cn } from "@/lib/utils"

// ─── URL State ───────────────────────────────────────────────────────────────

type AppView = "plp" | "preview" | "pdp"

interface UrlState {
  view: AppView
  category: string
  sort: string
  previewProductId: string | null
  previewIndex: number
  pdpSlug: string | null
  pdpVariant: string | null
  pdpColor: string | null
}

function parseUrl(url: string): UrlState {
  // Parse both pathname and search from a full URL string (or just path+search)
  let pathname: string
  let params: URLSearchParams
  try {
    // Works for both absolute and relative URLs
    const u = new URL(url, "http://x")
    pathname = u.pathname
    params = u.searchParams
  } catch {
    pathname = "/"
    params = new URLSearchParams()
  }

  const pdpMatch = pathname.match(/^\/p\/(.+)$/)
  if (pdpMatch) {
    return {
      view: "pdp",
      category: "all",
      sort: "popular",
      previewProductId: null,
      previewIndex: 0,
      pdpSlug: pdpMatch[1],
      pdpVariant: params.get("variant"),
      pdpColor: params.get("color"),
    }
  }

  const previewOpen = params.get("previewOpen") === "1"
  const previewProductId = params.get("previewProductId")
  return {
    view: previewOpen && previewProductId ? "preview" : "plp",
    category: params.get("category") ?? "all",
    sort: params.get("sort") ?? "popular",
    previewProductId: previewProductId ?? null,
    previewIndex: params.has("previewIndex") ? Number(params.get("previewIndex")) : 0,
    pdpSlug: null,
    pdpVariant: null,
    pdpColor: null,
  }
}

// ─── Sorting ─────────────────────────────────────────────────────────────────

function sortProducts(products: Product[], sort: string): Product[] {
  const copy = [...products]
  if (sort === "price-asc") return copy.sort((a, b) => a.price - b.price)
  if (sort === "price-desc") return copy.sort((a, b) => b.price - a.price)
  if (sort === "newest") return copy.sort((a, b) => (a.badge === "New" ? -1 : b.badge === "New" ? 1 : 0))
  return copy.sort((a, b) => b.reviewCount - a.reviewCount)
}

// ─── History helpers ──────────────────────────────────────────────────────────

function historyPush(url: string) {
  window.history.pushState(null, "", url)
}

function historyReplace(url: string) {
  window.history.replaceState(null, "", url)
}

function buildPLPUrl(category: string, sort: string): string {
  const p = new URLSearchParams()
  if (category !== "all") p.set("category", category)
  if (sort !== "popular") p.set("sort", sort)
  const qs = p.toString()
  return qs ? `/?${qs}` : "/"
}

function buildPreviewUrl(productId: string, index: number, category: string, sort: string): string {
  const p = new URLSearchParams()
  if (category !== "all") p.set("category", category)
  if (sort !== "popular") p.set("sort", sort)
  p.set("previewOpen", "1")
  p.set("previewProductId", productId)
  p.set("previewIndex", String(index))
  return `/?${p.toString()}`
}

// ─── Main component ───────────────────────────────────────────────────────────

export function PLPShell() {
  // This component only runs in the browser (ssr:false in page.tsx).
  // State is initialised directly from window.location — no isMounted guard needed.
  const [urlState, setUrlState] = useState<UrlState>(() => parseUrl(window.location.href))
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  const [searchQuery, setSearchQuery] = useState("")
  const [showSortMenu, setShowSortMenu] = useState(false)

  // Card refs for returning focus
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const lastPreviewedId = useRef<string | null>(null)

  // Listen for browser back/forward and window resize
  useEffect(() => {
    const sync = () => setUrlState(parseUrl(window.location.href))
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener("popstate", sync)
    window.addEventListener("resize", checkMobile)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener("resize", checkMobile)
    }
  }, [])

  // Lock body scroll when preview or PDP is open
  useEffect(() => {
    document.body.style.overflow = urlState.view !== "plp" ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [urlState.view])

  // Restore focus to originating card when preview closes
  useEffect(() => {
    if (urlState.view === "plp" && lastPreviewedId.current) {
      setTimeout(() => {
        cardRefs.current.get(lastPreviewedId.current!)?.focus()
      }, 50)
    }
  }, [urlState.view])

  // ── Filtered / sorted products ──
  const filtered = PRODUCTS.filter((p) => {
    const catOk = urlState.category === "all" || p.category === urlState.category
    const searchOk =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase())
    return catOk && searchOk
  })
  const products = sortProducts(filtered, urlState.sort)

  // ── Navigation callbacks (all use History API — no Next.js router) ──

  const openPreview = useCallback(
    (product: Product) => {
      lastPreviewedId.current = product.id
      const index = products.findIndex((p) => p.id === product.id)
      const url = buildPreviewUrl(product.id, index === -1 ? 0 : index, urlState.category, urlState.sort)
      historyPush(url)
      setUrlState(parseUrl(url))
    },
    [products, urlState.category, urlState.sort]
  )

  const closePreview = useCallback(() => {
    const url = buildPLPUrl(urlState.category, urlState.sort)
    historyPush(url)
    setUrlState(parseUrl(url))
  }, [urlState.category, urlState.sort])

  const handleCarouselIndexChange = useCallback(
    (index: number) => {
      const product = products[index]
      if (!product) return
      const url = buildPreviewUrl(product.id, index, urlState.category, urlState.sort)
      historyReplace(url)
      setUrlState(parseUrl(url))
    },
    [products, urlState.category, urlState.sort]
  )

  // Navigate to PDP — shallow-routes the URL only. The DesktopCarousel sheet
  // handles its own "full" mode expansion in-place, so we never unmount the PLP.
  // On mobile the MobilePreview calls this and we do a full inline swap.
  const navigateToPDP = useCallback((product: Product) => {
    const url = `/p/${product.slug}?variant=${product.variants[0]?.id ?? ""}&color=${product.colors[0]?.id ?? ""}`
    historyPush(url)
    // Only swap to PDP view on mobile — desktop sheet handles it internally
    if (isMobile) {
      setUrlState(parseUrl(url))
    }
  }, [isMobile])

  const handleCategoryChange = useCallback(
    (cat: string) => {
      const url = buildPLPUrl(cat, urlState.sort)
      historyPush(url)
      setUrlState(parseUrl(url))
    },
    [urlState.sort]
  )

  const handleSortChange = useCallback(
    (sort: string) => {
      setShowSortMenu(false)
      const url = buildPLPUrl(urlState.category, sort)
      historyPush(url)
      setUrlState(parseUrl(url))
    },
    [urlState.category]
  )

  // Back from PDP inline view (mobile only — desktop uses sheet's own back button)
  const handlePDPBack = useCallback(() => {
    window.history.back()
  }, [])

  // ── Derive active preview product ──
  const previewProduct = urlState.previewProductId
    ? getProductById(urlState.previewProductId) ?? null
    : null

  const previewIndex =
    urlState.previewIndex ??
    (previewProduct ? products.findIndex((p) => p.id === previewProduct.id) : 0)

  // ── PDP view (inline, when PLPShell is mounted on /p/[slug]) ──
  const pdpProduct = urlState.pdpSlug
    ? PRODUCTS.find((p) => p.slug === urlState.pdpSlug) ?? null
    : null

  // PDP is rendered inline — no full page navigation, instant shared-element transition
  if (urlState.view === "pdp" && pdpProduct) {
    return (
      <LayoutGroup>
        <PDPView
          product={pdpProduct}
          onBack={handlePDPBack}
          sourceImageLayoutId={`card-image-${pdpProduct.id}`}
        />
      </LayoutGroup>
    )
  }

  const currentSort = SORT_OPTIONS.find((s) => s.id === urlState.sort) ?? SORT_OPTIONS[0]

  // ── Current URL for annotation ──
  const annotatedUrl =
    urlState.view === "preview" && previewProduct
      ? buildPreviewUrl(previewProduct.id, previewIndex, urlState.category, urlState.sort)
      : buildPLPUrl(urlState.category, urlState.sort)

  return (
    <LayoutGroup>
    <div className="min-h-screen bg-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="h-14 flex items-center justify-between gap-4">
            {/* Logo */}
            <a href="/" className="text-base font-bold tracking-tight text-foreground flex-shrink-0">
              SHOP
            </a>

            {/* Search */}
            <div className="flex-1 max-w-sm relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 text-sm bg-secondary rounded-full border border-border focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent placeholder:text-muted-foreground"
                aria-label="Search products"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort (desktop) */}
            <div className="hidden md:block relative">
              <button
                onClick={() => setShowSortMenu((v) => !v)}
                className="flex items-center gap-2 h-9 px-3 text-sm bg-secondary rounded-full border border-border hover:bg-muted transition-colors"
                aria-expanded={showSortMenu}
                aria-haspopup="listbox"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
                {currentSort.label}
                <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform", showSortMenu && "rotate-180")} />
              </button>
              {showSortMenu && (
                <div className="absolute right-0 top-11 w-48 bg-card border border-border rounded-xl shadow-lg py-1 z-50" role="listbox">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      role="option"
                      aria-selected={urlState.sort === opt.id}
                      onClick={() => handleSortChange(opt.id)}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm transition-colors",
                        urlState.sort === opt.id
                          ? "text-foreground font-semibold bg-secondary"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-1 pb-3 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={cn(
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                  urlState.category === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                aria-current={urlState.category === cat.id ? "page" : undefined}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── PLP Content ── */}
      <main
        className={cn(
          "max-w-7xl mx-auto px-4 py-6 transition-all duration-300",
          urlState.view === "preview" && "pointer-events-none"
        )}
        id="main-content"
      >
        {/* Results count + URL annotation */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{products.length}</span> products
          </p>
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground bg-muted/60 px-3 py-1.5 rounded-full border border-dashed border-border max-w-lg truncate">
            <span className="text-muted-foreground/60">URL:</span>
            <span className="truncate">{annotatedUrl}</span>
          </div>
        </div>

        {/* Product Grid */}
        {products.length > 0 ? (
          <div
            className={cn(
              "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4",
              urlState.view === "preview" && "blur-[1px] scale-[0.99] transition-all duration-300"
            )}
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPreview={openPreview}
                isPreviewTarget={previewProduct?.id === product.id}
                cardRef={(el) => {
                  if (el) cardRefs.current.set(product.id, el)
                  else cardRefs.current.delete(product.id)
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <p className="text-lg font-semibold text-foreground">No products found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
            <button
              onClick={() => { setSearchQuery(""); handleCategoryChange("all") }}
              className="mt-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded-xl hover:opacity-90"
            >
              Clear filters
            </button>
          </div>
        )}
      </main>

      {/* ── Preview Overlays ── */}
      <AnimatePresence>
        {urlState.view === "preview" && previewProduct && (
          <>
            {isMobile && (
              <MobilePreview
                product={previewProduct}
                allProducts={products}
                onClose={closePreview}
                onNavigateToPDP={navigateToPDP}
              />
            )}
            {!isMobile && (
              <DesktopCarousel
                products={products}
                initialIndex={previewIndex}
                onClose={closePreview}
                onNavigateToPDP={navigateToPDP}
                onIndexChange={handleCarouselIndexChange}
              />
            )}
          </>
        )}
      </AnimatePresence>

      {/* Sort backdrop */}
      {showSortMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowSortMenu(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Interaction Guide annotation ── */}
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-xs z-30 pointer-events-none">
        <div className="bg-card/95 backdrop-blur-sm border border-dashed border-border rounded-2xl p-4 shadow-lg text-xs text-muted-foreground space-y-1.5">
          <p className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2">Interaction Guide</p>
          <p><span className="text-foreground">Click any card</span> — opens preview overlay</p>
          <p className="md:hidden"><span className="text-foreground">Swipe down</span> — closes preview</p>
          <p className="hidden md:block"><span className="text-foreground">← → arrows / keyboard</span> — navigate preview</p>
          <p><span className="text-foreground">&quot;View Details&quot;</span> — pushes to canonical PDP URL</p>
          <p><span className="text-foreground">Browser back</span> — reverses each step</p>
          <p><span className="text-foreground">ESC</span> — closes overlay</p>
        </div>
      </div>
    </div>
    </LayoutGroup>
  )
}
