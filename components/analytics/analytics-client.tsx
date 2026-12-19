"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  getAttribution, normalizeRoute, isAction, isUuid, UNKNOWN,
  type Attribution, type Action, type ClientEvent, type Route,
} from "@/lib/analytics/model"

type Mode = "aggregate" | "journey" | "off"
const SESSION_KEY = "admulti.analytics.session.v1"
const MODE_KEY = "admulti.analytics.mode.v1"
const TTL = 30 * 60 * 1000
type LocalSession = { id: string; expires: number; attribution: Attribution }

function browserBlocksMetrics() {
  return navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}
function readOptOut() {
  return document.cookie.split(";").some(cookie => cookie.trim() === "am_analytics=off")
}
function saveOptOut(off: boolean) {
  document.cookie = "am_analytics=" + (off ? "off; Max-Age=31536000" : "; Max-Age=0") +
    "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "")
}
function safeStorage<T>(operation: () => T, fallback: T): T {
  try { return operation() } catch { return fallback }
}

function send(event: ClientEvent) {
  const url = "/api/analytics/events"
  const payload = JSON.stringify(event)
  if (navigator.sendBeacon) {
    try {
      const queued = navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }))
      if (queued) return
    } catch { /* fall through to keepalive */ }
  }
  void fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: payload, keepalive: true, credentials: "same-origin",
  }).catch(() => {})
}

export function AnalyticsClient({ enabled }: { enabled: boolean }) {
  const pathname = usePathname()
  const [mode, setMode] = useState<Mode>("aggregate")
  const [browserBlocked, setBrowserBlocked] = useState(false)
  const modeRef = useRef<Mode>("aggregate")
  const current = useRef<{ attribution: Attribution; expires: number }>({ attribution: UNKNOWN, expires: 0 })
  const local = useRef<LocalSession | null>(null)
  const lastPage = useRef<string | null>(null)
  const ready = useRef(false)

  function restore() {
    if (ready.current) return
    ready.current = true
    const blocked = browserBlocksMetrics()
    setBrowserBlocked(blocked)
    const choice = safeStorage(() => sessionStorage.getItem(MODE_KEY), null)
    const initial = blocked || readOptOut() ? "off" : choice === "journey" ? "journey" : "aggregate"
    modeRef.current = initial
    setMode(initial)
    if (initial === "journey") {
      const cached = safeStorage<LocalSession | null>(() => JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"), null)
      if (cached && isUuid(cached.id) && cached.expires > Date.now()) {
        const attribution = cached.attribution
        const restored = attribution?.piece && attribution?.channel
          ? getAttribution(new URLSearchParams({ am_piece: attribution.piece, am_channel: attribution.channel })) : null
        local.current = { id: cached.id, expires: cached.expires, attribution: restored ?? UNKNOWN }
        current.current = { attribution: restored ?? UNKNOWN, expires: cached.expires }
      }
    }
  }

  function activeAttribution(): Attribution {
    return current.current.expires > Date.now() ? current.current.attribution : UNKNOWN
  }

  function sessionId(attribution: Attribution): string | null {
    if (modeRef.current !== "journey") return null
    const now = Date.now()
    if (!local.current || local.current.expires <= now) {
      local.current = { id: crypto.randomUUID(), expires: now + TTL, attribution }
    } else {
      local.current = { id: local.current.id, expires: now + TTL, attribution }
    }
    safeStorage(() => sessionStorage.setItem(SESSION_KEY, JSON.stringify(local.current)), undefined)
    return local.current.id
  }

  function record(kind: ClientEvent["kind"], route: Route, action: Action | null) {
    if (!enabled || modeRef.current === "off" || browserBlocksMetrics() || readOptOut()) return
    const attribution = activeAttribution()
    if (attribution.piece) current.current.expires = Date.now() + TTL
    send({
      id: crypto.randomUUID(), kind, route, action, ...attribution,
      session: sessionId(attribution),
    })
  }

  useEffect(() => {
    if (!enabled) return
    restore()
    const route = normalizeRoute(pathname || "/")
    if (!route) return
    const attribution = getAttribution(new URLSearchParams(location.search))
    if (attribution) {
      current.current = { attribution, expires: Date.now() + TTL }
    }
    const key = location.pathname + "|" + (attribution?.piece || "") + "|" + (attribution?.channel || "")
    if (lastPage.current !== key) {
      lastPage.current = key
      record("page_view", route, null)
    }
    // Record on navigation only, not rerenders or metric preference changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, enabled])

  useEffect(() => {
    if (!enabled) return
    function click(event: MouseEvent) {
      if (!event.isTrusted || (event.type === "auxclick" && event.button !== 1)) return
      const target = event.target instanceof Element ? event.target.closest("a[data-am-action]") : null
      const action = target?.getAttribute("data-am-action")
      if (!isAction(action) || normalizeRoute(location.pathname) !== "/links") return
      record("link_click", "/links", action)
    }
    document.addEventListener("click", click, true)
    document.addEventListener("auxclick", click, true)
    return () => {
      document.removeEventListener("click", click, true)
      document.removeEventListener("auxclick", click, true)
    }
    // The event handler reads current settings from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  function choose(next: Mode) {
    if (browserBlocked || browserBlocksMetrics()) return
    modeRef.current = next
    setMode(next)
    saveOptOut(next === "off")
    if (next === "journey") {
      safeStorage(() => sessionStorage.setItem(MODE_KEY, "journey"), undefined)
    } else {
      local.current = null
      safeStorage(() => { sessionStorage.removeItem(MODE_KEY); sessionStorage.removeItem(SESSION_KEY) }, undefined)
    }
    if (next === "off") current.current = { attribution: UNKNOWN, expires: 0 }
  }

  if (!enabled) return null
  return (
    <section id="preferencias-de-metricas" aria-label="Preferências de métricas da ADMulti" className="scroll-mt-24 border-t border-border bg-background px-5 py-3 text-xs text-muted-foreground">
      <details className="mx-auto max-w-3xl">
        <summary className="min-h-11 cursor-pointer py-3 text-center underline underline-offset-2">Privacidade das métricas ADMulti</summary>
        <div className="mt-3 space-y-2 leading-relaxed">
          <p>Registramos visualizações, endereços de cartões e botões acessados, além do país e tipo de dispositivo, quando disponíveis. Os eventos individuais são mantidos por até 90 dias. A coleta própria não guarda seu IP, nome, telefone, URL de referência ou texto digitado.</p>
          <p>Você pode autorizar um identificador aleatório temporário nesta aba para analisar a sequência de ações. Ele expira após 30 minutos sem atividade. As métricas básicas funcionam sem esse identificador.</p>
          <p>Esta preferência controla a coleta própria da ADMulti. Serviços externos, incluindo a plataforma de hospedagem e o Google, têm suas próprias políticas.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Escolher coleta de métricas">
            {([{ value: "aggregate", label: "Somente métricas básicas" }, { value: "journey", label: "Autorizar sequência de ações" }, { value: "off", label: "Desativar métricas ADMulti" }] as const).map(option => (
              <button key={option.value} type="button" aria-pressed={mode === option.value} disabled={browserBlocked}
                onClick={() => choose(option.value)} className="min-h-11 rounded-md border border-border px-3 py-2 aria-pressed:border-primary aria-pressed:font-semibold disabled:opacity-50">
                {option.label}
              </button>
            ))}
          </div>
          {browserBlocked && <p>Seu navegador solicitou que a coleta própria seja desativada.</p>}
        </div>
      </details>
    </section>
  )
}
