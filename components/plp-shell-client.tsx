"use client"

import dynamic from "next/dynamic"

// `ssr: false` must live inside a Client Component.
// PLPShell reads window.location on first render — disabling SSR means the
// server never renders it, so there is no hydration mismatch possible.
const PLPShell = dynamic(
  () => import("@/components/plp-shell").then((m) => m.PLPShell),
  { ssr: false }
)

export function PLPShellClient() {
  return <PLPShell />
}
