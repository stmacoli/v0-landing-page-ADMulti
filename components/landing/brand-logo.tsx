type BrandLogoProps = {
  inverse?: boolean
  className?: string
}

export function BrandLogo({ inverse = false, className = "" }: BrandLogoProps) {
  return (
    <span className={`inline-flex whitespace-nowrap font-[family-name:var(--font-heading)] text-2xl font-bold leading-none tracking-[-0.055em] ${className}`} aria-label="ADMulti">
      <span className={inverse ? "text-[#CA8BE5]" : "text-brand"}>ADM</span>
      <span className={inverse ? "text-white" : "text-foreground"}>ulti</span>
    </span>
  )
}
