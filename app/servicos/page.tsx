import type { Metadata } from "next"
import { Services } from "@/components/landing/services"
import { Contact } from "@/components/landing/contact"
export const metadata: Metadata = { title: "Serviços | ADMulti", description: "Conheça as áreas de atuação da ADMulti e encontre soluções digitais para sua empresa." }
export default function ServicesPage() {
  return <><Services /><Contact /></>
}
