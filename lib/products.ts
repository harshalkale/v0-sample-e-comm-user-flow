export type ProductColor = {
  id: string
  name: string
  hex: string
}

export type ProductVariant = {
  id: string
  size: string
  stock: number
}

export type Product = {
  id: string
  slug: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  image: string
  images: string[]
  category: string
  badge?: "New" | "Sale" | "Popular"
  colors: ProductColor[]
  variants: ProductVariant[]
  shortDescription: string
  description: string
  attributes: { label: string; value: string }[]
  material: string
  fit: string
}

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    slug: "minimal-white-runner",
    name: "Minimal White Runner",
    brand: "Stride Studio",
    price: 129,
    rating: 4.8,
    reviewCount: 342,
    image: "/products/sneaker-white.jpg",
    images: ["/products/sneaker-white.jpg", "/products/canvas-sneaker-navy.jpg"],
    category: "shoes",
    badge: "Popular",
    colors: [
      { id: "white", name: "White", hex: "#F5F5F0" },
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
    ],
    variants: [
      { id: "v-38", size: "38", stock: 5 },
      { id: "v-39", size: "39", stock: 8 },
      { id: "v-40", size: "40", stock: 2 },
      { id: "v-41", size: "41", stock: 6 },
      { id: "v-42", size: "42", stock: 0 },
    ],
    shortDescription: "Effortless all-day comfort meets clean silhouette.",
    description:
      "The Minimal White Runner combines a cloud-soft EVA midsole with breathable mesh upper for all-day wear. Designed for those who value clean lines and serious comfort.",
    attributes: [
      { label: "Material", value: "Mesh upper, rubber sole" },
      { label: "Fit", value: "True to size" },
      { label: "Weight", value: "280g per shoe" },
      { label: "Sole", value: "Non-marking rubber" },
    ],
    material: "Premium mesh upper",
    fit: "True to size",
  },
  {
    id: "p2",
    slug: "tan-leather-tote",
    name: "Tan Leather Tote",
    brand: "Maison Carry",
    price: 285,
    originalPrice: 340,
    rating: 4.9,
    reviewCount: 128,
    image: "/products/leather-bag.jpg",
    images: ["/products/leather-bag.jpg"],
    category: "bags",
    badge: "Sale",
    colors: [
      { id: "tan", name: "Tan", hex: "#C9A97A" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    variants: [
      { id: "v-os", size: "One Size", stock: 10 },
    ],
    shortDescription: "Full-grain leather. Hand-stitched. Made to last decades.",
    description:
      "Crafted from full-grain vegetable-tanned leather, this tote develops a rich patina over time. Interior features a zip pocket, two slip pockets, and fits a 15\" laptop.",
    attributes: [
      { label: "Material", value: "Full-grain leather" },
      { label: "Dimensions", value: "38 × 30 × 12 cm" },
      { label: "Strap drop", value: "24 cm" },
      { label: "Closure", value: "Magnetic snap" },
    ],
    material: "Full-grain leather",
    fit: "One Size",
  },
  {
    id: "p3",
    slug: "camel-wool-overcoat",
    name: "Camel Wool Overcoat",
    brand: "Northern Cloth",
    price: 495,
    rating: 4.7,
    reviewCount: 89,
    image: "/products/wool-coat.jpg",
    images: ["/products/wool-coat.jpg"],
    category: "outerwear",
    badge: "New",
    colors: [
      { id: "camel", name: "Camel", hex: "#C19A6B" },
      { id: "charcoal", name: "Charcoal", hex: "#36454F" },
    ],
    variants: [
      { id: "v-xs", size: "XS", stock: 3 },
      { id: "v-s", size: "S", stock: 4 },
      { id: "v-m", size: "M", stock: 5 },
      { id: "v-l", size: "L", stock: 2 },
      { id: "v-xl", size: "XL", stock: 1 },
    ],
    shortDescription: "Double-faced wool. Relaxed silhouette. Timeless cut.",
    description:
      "Woven from 100% Italian wool in a double-faced construction, this overcoat offers exceptional warmth without bulk. Fully lined in TENCEL™ for a smooth, static-free drape.",
    attributes: [
      { label: "Material", value: "100% Italian wool" },
      { label: "Fit", value: "Oversized" },
      { label: "Length", value: "Mid-calf" },
      { label: "Lining", value: "TENCEL™" },
    ],
    material: "100% Italian wool",
    fit: "Oversized — size down",
  },
  {
    id: "p4",
    slug: "white-linen-shirt",
    name: "White Linen Shirt",
    brand: "Plain Works",
    price: 98,
    rating: 4.6,
    reviewCount: 211,
    image: "/products/linen-shirt.jpg",
    images: ["/products/linen-shirt.jpg"],
    category: "tops",
    colors: [
      { id: "white", name: "White", hex: "#F8F8F5" },
      { id: "ecru", name: "Ecru", hex: "#E8DCC8" },
      { id: "sage", name: "Sage", hex: "#8CAE88" },
    ],
    variants: [
      { id: "v-xs", size: "XS", stock: 6 },
      { id: "v-s", size: "S", stock: 8 },
      { id: "v-m", size: "M", stock: 10 },
      { id: "v-l", size: "L", stock: 7 },
      { id: "v-xl", size: "XL", stock: 4 },
    ],
    shortDescription: "100% linen. Naturally breathable. Zero-effort style.",
    description:
      "Cut from stonewashed European linen, this relaxed shirt gets softer with every wash. Features a mandarin collar, hidden placket, and a slightly boxy fit.",
    attributes: [
      { label: "Material", value: "100% stonewashed linen" },
      { label: "Fit", value: "Relaxed" },
      { label: "Collar", value: "Mandarin" },
      { label: "Care", value: "Machine washable" },
    ],
    material: "100% stonewashed linen",
    fit: "Relaxed — true to size",
  },
  {
    id: "p5",
    slug: "canvas-sneaker-navy",
    name: "Canvas Low Navy",
    brand: "Stride Studio",
    price: 89,
    rating: 4.5,
    reviewCount: 178,
    image: "/products/canvas-sneaker-navy.jpg",
    images: ["/products/canvas-sneaker-navy.jpg", "/products/sneaker-white.jpg"],
    category: "shoes",
    colors: [
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
      { id: "white", name: "White", hex: "#F5F5F0" },
    ],
    variants: [
      { id: "v-38", size: "38", stock: 4 },
      { id: "v-39", size: "39", stock: 9 },
      { id: "v-40", size: "40", stock: 6 },
      { id: "v-41", size: "41", stock: 3 },
    ],
    shortDescription: "Classic canvas. Vulcanized sole. Ready for anything.",
    description:
      "A modern take on the classic canvas sneaker. Features a vulcanized rubber sole for flexibility and a cushioned insole for all-day comfort.",
    attributes: [
      { label: "Material", value: "Canvas upper, rubber sole" },
      { label: "Fit", value: "True to size" },
      { label: "Closure", value: "Lace-up" },
      { label: "Sole", value: "Vulcanized rubber" },
    ],
    material: "Washed canvas upper",
    fit: "True to size",
  },
  {
    id: "p6",
    slug: "tort-sunglasses",
    name: "Tortoise Sunglasses",
    brand: "Clear View",
    price: 145,
    originalPrice: 180,
    rating: 4.7,
    reviewCount: 94,
    image: "/products/sunglasses.jpg",
    images: ["/products/sunglasses.jpg"],
    category: "accessories",
    badge: "Sale",
    colors: [
      { id: "tort", name: "Tortoiseshell", hex: "#8B4513" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    variants: [
      { id: "v-os", size: "One Size", stock: 15 },
    ],
    shortDescription: "Handmade acetate. UV400 lenses. Timeless silhouette.",
    description:
      "Crafted from hand-polished Italian acetate with spring-loaded hinges for a perfect fit. Features UV400 polarized lenses for full sun protection.",
    attributes: [
      { label: "Frame", value: "Italian acetate" },
      { label: "Lens", value: "UV400 polarized" },
      { label: "Frame width", value: "142 mm" },
      { label: "Lens height", value: "48 mm" },
    ],
    material: "Italian acetate",
    fit: "Medium fit",
  },
  {
    id: "p7",
    slug: "sage-cashmere-sweater",
    name: "Sage Cashmere Crew",
    brand: "Soft Form",
    price: 220,
    rating: 4.9,
    reviewCount: 156,
    image: "/products/cashmere-sweater.jpg",
    images: ["/products/cashmere-sweater.jpg"],
    category: "tops",
    badge: "New",
    colors: [
      { id: "sage", name: "Sage", hex: "#8CAE88" },
      { id: "oat", name: "Oat", hex: "#E8DCC8" },
      { id: "navy", name: "Navy", hex: "#1B2A4A" },
    ],
    variants: [
      { id: "v-xs", size: "XS", stock: 2 },
      { id: "v-s", size: "S", stock: 5 },
      { id: "v-m", size: "M", stock: 7 },
      { id: "v-l", size: "L", stock: 4 },
    ],
    shortDescription: "Grade A cashmere. Relaxed crew. Cloud-soft weight.",
    description:
      "Knitted from Grade A Mongolian cashmere, this crew-neck sweater offers exceptional softness and warmth. The relaxed fit makes it perfect for layering over collared shirts.",
    attributes: [
      { label: "Material", value: "100% Grade A cashmere" },
      { label: "Fit", value: "Relaxed" },
      { label: "Weight", value: "4-ply fine knit" },
      { label: "Care", value: "Dry clean or hand wash" },
    ],
    material: "100% Grade A cashmere",
    fit: "Relaxed — true to size",
  },
  {
    id: "p8",
    slug: "indigo-denim-jacket",
    name: "Indigo Denim Jacket",
    brand: "Raw Blue",
    price: 185,
    rating: 4.6,
    reviewCount: 203,
    image: "/products/denim-jacket.jpg",
    images: ["/products/denim-jacket.jpg"],
    category: "outerwear",
    colors: [
      { id: "indigo", name: "Indigo", hex: "#3B4F7A" },
      { id: "light", name: "Light Wash", hex: "#8EA8C3" },
    ],
    variants: [
      { id: "v-xs", size: "XS", stock: 3 },
      { id: "v-s", size: "S", stock: 6 },
      { id: "v-m", size: "M", stock: 8 },
      { id: "v-l", size: "L", stock: 5 },
      { id: "v-xl", size: "XL", stock: 2 },
    ],
    shortDescription: "Selvedge denim. Classic trucker fit. Wears in beautifully.",
    description:
      "Made from 12oz selvedge denim with YKK brass buttons and a classic trucker cut. Pre-washed for softness while retaining natural fade potential.",
    attributes: [
      { label: "Material", value: "12oz selvedge denim" },
      { label: "Fit", value: "Classic trucker" },
      { label: "Hardware", value: "YKK brass buttons" },
      { label: "Wash", value: "Pre-washed indigo" },
    ],
    material: "12oz selvedge denim",
    fit: "Regular — true to size",
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug)
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}

export function getProductsByCategory(category: string): Product[] {
  if (category === "all") return PRODUCTS
  return PRODUCTS.filter((p) => p.category === category)
}

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "shoes", label: "Shoes" },
  { id: "tops", label: "Tops" },
  { id: "outerwear", label: "Outerwear" },
  { id: "bags", label: "Bags" },
  { id: "accessories", label: "Accessories" },
]

export const SORT_OPTIONS = [
  { id: "popular", label: "Most Popular" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
]
