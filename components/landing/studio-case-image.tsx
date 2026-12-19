import { studioCase } from "@/lib/site/cases"

const base = "/case-media/studio-zileide-rocha/home-v1"
const srcSet = [480, 768, 1200, 1600].map(width => `${base}-${width}.webp ${width}w`).join(", ")
const listingSizes = "(min-width: 1152px) 548px, (min-width: 768px) calc(55vw - 85px), calc(100vw - 68px)"
const detailSizes = "(min-width: 1152px) 526px, (min-width: 1024px) calc(50vw - 50px), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)"

// Pre-compressed, versioned static assets: no image transformation service or external proxy.
export function StudioCaseImage({ detail = false, className = "" }: { detail?: boolean; className?: string }) {
  return (
    <img
      src={`${base}-768.webp`}
      srcSet={srcSet}
      sizes={detail ? detailSizes : listingSizes}
      alt={studioCase.screenshotAlt}
      width={1910}
      height={943}
      loading={detail ? "eager" : "lazy"}
      fetchPriority={detail ? "high" : "auto"}
      decoding="async"
      className={`h-auto w-full border border-border shadow-sm ${className}`}
    />
  )
}
