"use client"

import { useRouter } from "next/navigation"
import { PDPView } from "@/components/pdp-view"
import type { Product } from "@/lib/products"

export function PDPPageClient({ product }: { product: Product }) {
  const router = useRouter()
  return <PDPView product={product} onBack={() => router.back()} />
}
