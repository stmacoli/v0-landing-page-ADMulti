export const mainNavigation = [
  { label: "Início", href: "/" },
  { label: "Produtos", href: "/servicos" },
  { label: "Cases", href: "/cases" },
  { label: "Sobre", href: "/sobre" },
] as const

export const contactPath = "/contato"
export const portfolioPath = "/portfolio/"
export const privacyPath = "/privacidade"

export function normalizedPath(path: string) {
  return path.replace(/\/+$/, "") || "/"
}

export function isCurrentPage(path: string, href: string) {
  return normalizedPath(path) === normalizedPath(href)
}

export function isActiveSection(path: string, href: string) {
  const current = normalizedPath(path)
  const section = normalizedPath(href)
  return current === section || (section !== "/" && current.startsWith(section + "/"))
}
