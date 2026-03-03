import { Suspense } from "react"
import { PLPShell } from "@/components/plp-shell"

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PLPShell />
    </Suspense>
  )
}
