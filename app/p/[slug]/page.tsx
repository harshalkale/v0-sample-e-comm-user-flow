import { notFound } from "next/navigation"
import { PRODUCTS } from "@/lib/products"
import { PDPPageClient } from "./pdp-client"

interface Props {
  params: Promise<{ slug: string }>
}

export default async function PDPPage({ params }: Props) {
  const { slug } = await params
  const product = PRODUCTS.find((p) => p.slug === slug)
  if (!product) notFound()
  return <PDPPageClient product={product} />
}

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}
