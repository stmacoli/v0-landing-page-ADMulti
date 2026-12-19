import type { Metadata } from "next"
import { ArrowUpRight, BarChart3, Eye, Fingerprint, LockKeyhole, MousePointerClick, Smartphone, Radio, QrCode, LogOut } from "lucide-react"
import { channels, pieces, periods, filtersFrom, type DashboardSummary, type Filters } from "@/lib/analytics/dashboard-model"
import { dashboardConfig, dashboardToken, getSummary } from "@/lib/analytics/dashboard-server"
import { login, logout } from "./actions"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "ADMulti Analytics | Painel privado", robots: { index: false, follow: false, noarchive: true } }
type Query = Record<string,string|string[]|undefined>
const fmt = (n: number) => n.toLocaleString("pt-BR")
const labels: Record<string,string> = { whatsapp: "WhatsApp", services: "Serviços", portfolio: "Portfólio", save_contact: "Salvar contato", home: "Página inicial", google_review: "Abrir avaliação Google", mobile: "Celular", desktop: "Computador", tablet: "Tablet", unknown: "Desconhecido", "/": "Página comercial", "/links": "ADMulti Links", "/servicos": "Serviços", "/portfolio": "Portfólio" }
const label = (key: string) => labels[key] ?? key
const shell = "rounded-2xl border border-border bg-card shadow-sm"
const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
const button = "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
function Brand() {
  return <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><BarChart3 size={23} aria-hidden/></div><div><div className="font-heading text-xl font-bold tracking-tight"><span className="text-brand">ADM</span>ulti <span className="font-normal">Analytics</span></div><p className="text-xs text-muted-foreground">Painel administrativo</p></div></div>
}
function SignIn({ error, configured }: { error: string | undefined; configured: boolean }) {
  return <main className="grid min-h-[85vh] place-items-center bg-muted/50 px-4 py-12"><section className={shell+" w-full max-w-md p-7 sm:p-9"}><Brand/><div className="mb-7 mt-9"><span className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-brand"><LockKeyhole size={14} aria-hidden/> Acesso restrito</span><h1 className="font-heading text-3xl font-bold">Bem-vindo</h1><p className="mt-2 text-sm text-muted-foreground">Entre com sua conta autorizada para consultar as métricas.</p></div>
    {!configured ? <p role="status" className="rounded-xl bg-muted p-4 text-sm">O painel ainda está em configuração.</p> :
    <form action={login} className="space-y-4"><label className="block space-y-2 text-sm font-medium">E-mail<input required type="email" name="email" autoComplete="username" className={field} maxLength={254}/></label><label className="block space-y-2 text-sm font-medium">Senha<input required type="password" name="password" autoComplete="current-password" className={field} maxLength={256}/></label>
    {error && <p role="alert" className="rounded-xl bg-muted p-3 text-sm text-destructive">{error==="credentials" || error==="1" ? "E-mail ou senha incorretos. Confira os dados digitados." : error==="permission" ? "A conta está autenticada, mas a autorização de acesso não está ativa." : "Não foi possível conectar ao serviço. Tente novamente em instantes."}</p>}<button className={button+" w-full"}>Entrar <ArrowUpRight size={16} aria-hidden/></button></form>}
    <p className="mt-6 text-xs text-muted-foreground">Os dados são privados, com acesso somente a contas autorizadas.</p></section></main>
}
function Metric({ name, value, detail, icon: Icon }: { name: string; value: number; detail: string; icon: typeof Eye }) {
  return <article className={shell+" p-5"}><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-medium text-muted-foreground">{name}</h2><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon size={18} aria-hidden/></span></div><div className="mt-3 font-heading text-3xl font-bold tabular-nums">{fmt(value)}</div><p className="mt-1 text-xs text-muted-foreground">{detail}</p></article>
}
function Bars({ values, empty }: { values: { name: string; count: number }[]; empty: string }) {
  const max = Math.max(1,...values.map(v=>v.count))
  return values.length ? <ul className="space-y-4">{values.map(v=><li key={v.name}><div className="mb-1.5 flex justify-between gap-3 text-sm"><span>{v.name}</span><span className="font-semibold tabular-nums">{fmt(v.count)}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width:(v.count/max*100)+"%"}}/></div></li>)}</ul> : <p className="text-sm text-muted-foreground">{empty}</p>
}
function DailyChart({ summary, filters }: { summary: DashboardSummary; filters: Filters }) {
  const local = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date())
  const part = (t: string) => Number(local.find(v=>v.type===t)?.value)
  const today = Date.UTC(part("year"),part("month")-1,part("day"))
  const daily = Array.from({length:filters.days},(_,index)=>{
    const day = new Date(today-(filters.days-index-1)*86400000).toISOString().slice(0,10)
    return summary.daily.find(row=>row.day===day) ?? {day,opens:0,views:0,clicks:0}
  })
  const largest = Math.max(1,...daily.flatMap(v=>[v.opens,v.views,v.clicks]))
  return <section className={shell+" p-5 sm:p-6"}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-heading text-lg font-semibold">Atividade diária</h2><div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span>● Acessos</span><span className="text-brand">● Visualizações</span><span>◉ Cliques</span></div></div>
    <div className="mt-5 flex h-44 items-end gap-px sm:gap-1" role="img" aria-label={"Gráfico diário dos últimos "+filters.days+" dias"}>{daily.map(v=><div key={v.day} className="group flex h-full min-w-0 flex-1 items-end justify-center gap-px" title={v.day+": "+v.opens+" acessos, "+v.views+" visualizações, "+v.clicks+" cliques"}>
      {[v.opens,v.views,v.clicks].map((x,i)=><div key={i} className={["w-1/3 rounded-t bg-foreground/60","w-1/3 rounded-t bg-primary","w-1/3 rounded-t border border-primary/80 bg-accent"][i]} style={{height:x?Math.max(2,x/largest*100)+"%":"1px",opacity:x?1:0.25}}/>)}</div>)}</div><div className="mt-3 flex justify-between border-t border-border pt-2 text-xs text-muted-foreground"><span>{daily[0].day.slice(5).split("-").reverse().join("/")}</span><span>{daily[daily.length-1].day.slice(5).split("-").reverse().join("/")}</span></div>
    <details className="mt-3 text-xs text-muted-foreground"><summary className="cursor-pointer">Ver valores diários</summary><ul className="mt-2 space-y-1">{daily.map(v=><li key={v.day}>{v.day}: {v.opens} acessos · {v.views} visualizações · {v.clicks} cliques</li>)}</ul></details></section>
}
export default async function AnalyticsDashboard({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams
  const cfg = dashboardConfig()
  const token = await dashboardToken()
  if (!token || !cfg) return <SignIn error={typeof query.error==="string" ? query.error : undefined} configured={!!cfg}/>
  const filters = filtersFrom(query)
  const response = await getSummary(token,filters)
  if (response.denied) return <SignIn error="permission" configured/>
  const data = response.data
  return <main className="min-h-screen bg-muted/50"><header className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8"><Brand/><form action={logout}><button type="submit" className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted"><LogOut size={16} aria-hidden/>Sair</button></form></div></header><div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-8">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="font-heading text-3xl font-bold tracking-tight">Visão geral</h1><p className="mt-1 text-sm text-muted-foreground">Desempenho dos links, cartões NFC e plaquinhas.</p></div><div className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-brand">Ambiente piloto · dados de teste</div></div>
    <form className={shell+" grid gap-3 p-4 sm:grid-cols-[1fr_1.5fr_1fr_auto] sm:items-end"} method="get" action="/admin/analytics"><label className="space-y-1.5 text-xs font-medium text-muted-foreground">Período<select className={field} name="days" defaultValue={filters.days}>{periods.map(n=><option key={n} value={n}>Últimos {n} dias</option>)}</select></label><label className="space-y-1.5 text-xs font-medium text-muted-foreground">Peça / cliente<select className={field} name="piece" defaultValue={filters.piece}>{Object.entries(pieces).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label className="space-y-1.5 text-xs font-medium text-muted-foreground">Origem<select className={field} name="channel" defaultValue={filters.channel}>{Object.entries(channels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><button type="submit" className={button}>Aplicar filtros</button></form>
    {!data ? <section role="alert" className={shell+" p-6"}><h2 className="font-heading text-lg font-semibold">Não foi possível consultar os dados</h2><p className="mt-2 text-sm text-muted-foreground">Tente novamente em instantes. Nenhum total estimado foi exibido.</p></section> : <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric name="Acessos por peça" value={data.totals.opens} detail="Aberturas de redirecionador" icon={Radio}/><Metric name="Visualizações" value={data.totals.views} detail="Páginas visualizadas" icon={Eye}/><Metric name="Cliques em links" value={data.totals.clicks} detail="Interações na página Links" icon={MousePointerClick}/><Metric name="Sessões autorizadas" value={data.totals.sessions} detail="Identificadores distintos, não pessoas" icon={Fingerprint}/></div>
    <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr]"><DailyChart summary={data} filters={filters}/><section className={shell+" p-5 sm:p-6"}><h2 className="mb-4 font-heading text-lg font-semibold">Ações registradas</h2><Bars values={data.actions.map(v=>({name:label(v.action),count:v.total}))} empty="Nenhuma ação registrada no período."/><p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground">Abrir a avaliação do Google não confirma que ela foi publicada; o mesmo vale para mensagens no WhatsApp.</p></section></div>
    <section className={shell+" overflow-hidden"}><div className="p-5 sm:p-6"><h2 className="font-heading text-lg font-semibold">Peças e origens</h2><p className="mt-1 text-xs text-muted-foreground">A origem corresponde ao endereço acessado, não comprova leitura física.</p></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-muted/60 text-xs text-muted-foreground"><tr>{["Peça / cliente","Origem","Acessos","Visualizações","Cliques"].map(h=><th key={h} scope="col" className="whitespace-nowrap px-5 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{data.origins.length?data.origins.map(v=><tr key={v.piece+v.channel} className="border-t border-border"><td className="min-w-[180px] px-5 py-4 font-medium">{pieces[v.piece]}</td><td className="whitespace-nowrap px-5 py-4"><span className="inline-flex items-center gap-1.5">{v.channel==="nfc"?<Radio size={15} aria-hidden/>:v.channel==="qr"?<QrCode size={15} aria-hidden/>:null}{channels[v.channel]}</span></td>{[v.opens,v.views,v.clicks].map((n,i)=><td key={i} className="px-5 py-4 tabular-nums">{fmt(n)}</td>)}</tr>):<tr><td colSpan={5} className="px-5 py-6 text-muted-foreground">Nenhum registro neste período.</td></tr>}</tbody></table></div></section>
    <div className="grid gap-4 md:grid-cols-2"><section className={shell+" p-5 sm:p-6"}><h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-semibold"><Smartphone size={18} aria-hidden/> Dispositivos dos acessos</h2><Bars values={data.devices.map(v=>({name:label(v.device_type),count:v.total}))} empty="Nenhum acesso por dispositivo."/></section><section className={shell+" p-5 sm:p-6"}><h2 className="mb-4 font-heading text-lg font-semibold">Páginas visualizadas</h2><Bars values={data.routes.map(v=>({name:label(v.route),count:v.total}))} empty="Nenhuma visualização registrada."/></section></div>
    </>}
    <p className="text-xs leading-relaxed text-muted-foreground">Dados agregados do Supabase. Horário de São Paulo. Eventos individuais são mantidos por até 90 dias. Sessões são opcionais; não identificamos visitantes pelo nome, telefone ou IP. Acessos, visualizações e cliques são métricas diferentes e não devem ser somados como visitantes.</p></div></main>
}
