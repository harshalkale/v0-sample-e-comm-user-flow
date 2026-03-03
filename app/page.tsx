import dynamic from "next/dynamic"

// PLPShell reads window.location directly — it must never SSR.
// With ssr:false the server sends no HTML for this component, so there is
// no server/client mismatch possible and no hydration double-render.
const PLPShell = dynamic(
  () => import("@/components/plp-shell").then((m) => m.PLPShell),
  { ssr: false }
)

export default function Page() {
  return <PLPShell />
}
