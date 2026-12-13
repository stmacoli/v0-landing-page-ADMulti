import Link from "next/link"
import { BrandLogo } from "./brand-logo"
import { Linkedin, Instagram, Twitter, Facebook } from "lucide-react"

const footerLinks = {
  services: [
    { label: "Gestão de T.I.", href: "#" },
    { label: "Segurança Digital", href: "#" },
    { label: "Cloud Computing", href: "#" },
    { label: "Consultoria", href: "#" }
  ],
  company: [
    { label: "Sobre Nós", href: "#sobre" },
    { label: "Equipe", href: "#" },
    { label: "Carreiras", href: "#" },
    { label: "Blog", href: "#" }
  ],
  support: [
    { label: "Central de Ajuda", href: "#" },
    { label: "Documentação", href: "#" },
    { label: "Status", href: "#" },
    { label: "Contato", href: "#contato" }
  ]
}

const socialLinks = [
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Facebook, href: "#", label: "Facebook" }
]

export function Footer() {
  return (
    <footer className="bg-[#08090F] text-white">
      <div className="container mx-auto px-4 md:px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <BrandLogo inverse />
            </Link>
            <p className="text-white/70 leading-relaxed mb-6 max-w-sm">
              Transformamos tecnologia em resultados. Soluções completas em 
              administração e T.I. para impulsionar seu negócio.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-lg bg-white/10 hover:bg-[#750097] flex items-center justify-center transition-colors"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-[family-name:var(--font-heading)] font-semibold text-lg mb-4">
              Serviços
            </h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link 
                    href={link.href}
                    className="text-white/70 hover:text-[#CA8BE5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-[family-name:var(--font-heading)] font-semibold text-lg mb-4">
              Empresa
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link 
                    href={link.href}
                    className="text-white/70 hover:text-[#CA8BE5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-[family-name:var(--font-heading)] font-semibold text-lg mb-4">
              Suporte
            </h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link 
                    href={link.href}
                    className="text-white/70 hover:text-[#CA8BE5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/60 text-sm">
            © {new Date().getFullYear()} ADMulti. Todos os direitos reservados.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="#" className="text-white/60 hover:text-[#CA8BE5] transition-colors">
              Termos de Uso
            </Link>
            <Link href="#" className="text-white/60 hover:text-[#CA8BE5] transition-colors">
              Política de Privacidade
            </Link>
            <Link href="#" className="text-white/60 hover:text-[#CA8BE5] transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
