import { metadataFor } from "@/lib/site/seo"
import { Services } from "@/components/landing/services"
import { Contact } from "@/components/landing/contact"

export const metadata = metadataFor("/servicos")

export default function ServicesPage() {
  return <><Services asPage /><Contact /></>
}
