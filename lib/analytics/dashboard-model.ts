export const periods = [7, 30, 90] as const
export const pieces = { all: "Todas as peças", "adm-001": "ADMulti · Cartão 001", "szr-google-001": "Studio Zileide Rocha · Placa 001", unattributed: "Sem atribuição" } as const
export const channels = { all: "Todas as origens", nfc: "NFC", qr: "QR Code", unknown: "Desconhecida" } as const
export type Filters = { days: typeof periods[number]; piece: keyof typeof pieces; channel: keyof typeof channels }
export type Totals = { opens: number; views: number; clicks: number; sessions: number; review_opens: number }
type Counts = Pick<Totals, "opens" | "views" | "clicks">
export type DashboardSummary = {
  totals: Totals
  daily: (Counts & { day: string })[]
  origins: (Counts & { piece: Exclude<keyof typeof pieces, "all">; channel: Exclude<keyof typeof channels, "all"> })[]
  actions: { action: string; total: number }[]
  devices: { device_type: string; total: number }[]
  routes: { route: string; total: number }[]
}
function hasKey<T extends object>(record: T, value: unknown): value is keyof T {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(record, value)
}
export function filtersFrom(query: Record<string, string | string[] | undefined>): Filters {
  const days = typeof query.days === "string" ? Number(query.days) : 30
  return { days: periods.includes(days as Filters["days"]) ? days as Filters["days"] : 30, piece: hasKey(pieces, query.piece) ? query.piece : "all", channel: hasKey(channels, query.channel) ? query.channel : "all" }
}
export function isSummary(data: unknown): data is DashboardSummary {
  if (!data || typeof data !== "object") return false
  const d = data as DashboardSummary
  const count = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0
  const counts = (v: Counts) => !!v && [v.opens, v.views, v.clicks].every(count)
  if (!counts(d.totals) || !count(d.totals.sessions) || !count(d.totals.review_opens)) return false
  if (!Array.isArray(d.daily) || !d.daily.every(v => counts(v) && typeof v.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.day))) return false
  if (!Array.isArray(d.origins) || !d.origins.every(v => counts(v) && hasKey(pieces, v.piece) && hasKey(channels, v.channel))) return false
  return Array.isArray(d.actions) && d.actions.every(v => v && typeof v.action === "string" && count(v.total))
    && Array.isArray(d.devices) && d.devices.every(v => v && typeof v.device_type === "string" && count(v.total))
    && Array.isArray(d.routes) && d.routes.every(v => v && typeof v.route === "string" && count(v.total))
}

// PostgREST scalar JSON can be returned directly, as a serialized scalar,
// or in a singleton row envelope depending on the API/proxy configuration.
export function parseDashboardSummary(input: unknown): DashboardSummary | null {
  let value = input
  for (let depth = 0; depth < 5; depth++) {
    if (isSummary(value)) return value
    if (typeof value === "string") {
      if (value.length > 1_000_000) return null
      try { value = JSON.parse(value) } catch { return null }
      continue
    }
    if (Array.isArray(value)) {
      if (value.length !== 1) return null
      value = value[0]
      continue
    }
    if (!value || typeof value !== "object") return null
    const record = value as Record<string, unknown>
    if ("totals" in record) break
    const keys = ["admulti_analytics_summary", "summary", "result", "data"].filter(k => Object.prototype.hasOwnProperty.call(record,k))
    if (keys.length !== 1) return null
    value = record[keys[0]]
  }
  // Some Postgres API adapters serialize bigint counts as decimal strings.
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const normalize = (row: unknown, fields: string[]) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return row
    const copy: Record<string,unknown> = {...row}
    for (const field of fields) {
      const n = copy[field]
      if (typeof n === "string" && /^\d+$/.test(n)) copy[field] = Number(n)
    }
    return copy
  }
  const counts = ["opens","views","clicks"]
  const rows = (key: string, fields: string[]) => Array.isArray(record[key]) ? (record[key] as unknown[]).map(row=>normalize(row,fields)) : record[key]
  const normalized = {
    totals:normalize(record.totals,[...counts,"sessions","review_opens"]),
    daily:rows("daily",counts), origins:rows("origins",counts),
    actions:rows("actions",["total"]), devices:rows("devices",["total"]), routes:rows("routes",["total"])
  }
  return isSummary(normalized) ? normalized : null
}
