import type { Metadata } from "next"
import { Services } from "@/components/landing/services"
import { Contact } from "@/components/landing/contact"

export const metadata: Metadata = { title: "Produtos e serviços | ADMulti", description: "Conheça ADMulti Webs, Links, NFC, Analytics e Support, além de soluções em automação, dados e sistemas sob demanda." }

export default function ServicesPage() {
  return <><Services asPage /><Contact /></>
}
