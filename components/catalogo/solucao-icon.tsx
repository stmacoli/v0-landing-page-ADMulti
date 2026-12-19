import { MapPin, Globe, Server, Mail, Search, CreditCard, ScanLine, KeyRound } from "lucide-react"

const icons = { map: MapPin, globe: Globe, server: Server, mail: Mail, search: Search, card: CreditCard, stand: ScanLine, key: KeyRound }

export function SolucaoIcon({ name, size = 26 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name]
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />
}
