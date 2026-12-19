import { Globe, Link2, Nfc, ChartNoAxesCombined, Headset } from "lucide-react"
import type { ProductSlug } from "@/lib/catalogo/produtos"

const icons = { webs: Globe, links: Link2, nfc: Nfc, analytics: ChartNoAxesCombined, support: Headset }

export function ProductIcon({ slug, size = 26, className = "" }: { slug: ProductSlug; size?: number; className?: string }) {
  const Icon = icons[slug]
  return <Icon size={size} strokeWidth={1.7} className={className} aria-hidden="true" />
}
