import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, BarChart3, Eye, Fingerprint, Globe, LockKeyhole, LogOut, MousePointerClick, Radio } from "lucide-react"
import { channels, periods, type DashboardSummary } from "@/lib/analytics/dashboard-model"
import { client, clientFilters, clientPieces, type ClientFilters, type Behavior } from "@/lib/analytics/client-model"
import { clientToken, getClientSummary } from "@/lib/analytics/client-server"
import { dashboardConfig } from "@/lib/analytics/dashboard-server"
import { getSearchConsole } from "@/lib/analytics/search-console-server"
import { SearchConsolePanel, searchConsoleStatus } from "@/components/analytics/search-console-panel"

export const dynamic="force-dynamic"
export const metadata:Metadata={title:"ADMulti Analytics | Área do cliente",robots:{index:false,follow:false,noarchive:true}}
type Query=Record<string,string|string[]|undefined>
const shell="rounded-2xl border border-border bg-card shadow-sm"
const field="block w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:ring-primary/30"
const button="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
const fmt=(n:number)=>n.toLocaleString("pt-BR")
const names:Record<string,string>={whatsapp:"WhatsApp",services:"Serviços",portfolio:"Portfólio",save_contact:"Salvar contato",home:"Página inicial",google_review:"Abrir avaliação Google",email:"E-mail",contact:"Página de contato",cases:"Cases",client_website:"Site do cliente",direct:"Direto / sem referência",internal:"Navegação interna",google:"Google",instagram:"Instagram",facebook:"Facebook",linkedin:"LinkedIn",other_search:"Outras buscas",other_campaign:"Outra campanha",referral:"Outros sites",nfc:"NFC",qr:"QR Code",unclassified:"Sem classificação (registros anteriores)",mobile:"Celular",desktop:"Computador",tablet:"Tablet",unknown:"Desconhecido","/":"Página inicial","/links":"Links","/servicos":"Serviços","/portfolio":"Portfólio"}
const label=(value:string)=>names[value]??value
const duration=(seconds:number|null)=>seconds===null?"—":seconds<60?seconds+" s":Math.floor(seconds/60)+" min "+seconds%60+" s"
const percentage=(n:number,total:number)=>total?Math.round(100*n/total)+"%":"—"
function Brand(){
  return <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><BarChart3 size={23} aria-hidden/></span><div><div className="font-heading text-xl font-bold"><span className="text-brand">ADM</span>ulti <span className="font-normal">Analytics</span></div><p className="text-xs text-muted-foreground">Área do cliente</p></div></div>
}
function SignIn({error,configured}:{error?:string;configured:boolean}){
  return <main className="grid min-h-[85vh] place-items-center bg-muted/50 px-4 py-12"><section className={shell+" w-full max-w-md p-7 sm:p-9"}><Brand/><div className="mb-7 mt-9"><p className="mb-2 flex items-center gap-2 text-xs font-medium text-brand"><LockKeyhole size={15} aria-hidden/> Acesso da empresa</p><h1 className="font-heading text-3xl font-bold">Bem-vindo</h1><p className="mt-2 text-sm text-muted-foreground">Consulte as métricas da sua empresa com sua conta autorizada.</p></div>
    {!configured?<p role="status" className="rounded-xl bg-muted p-4 text-sm">O portal ainda está em configuração.</p>:<form action="/cliente/analytics/session" method="post" className="space-y-4">
      <label className="block space-y-2 text-sm font-medium">E-mail<input className={field} type="email" name="email" autoComplete="username" maxLength={254} required/></label>
      <label className="block space-y-2 text-sm font-medium">Senha<input className={field} type="password" name="password" autoComplete="current-password" maxLength={256} required/></label>
      {error&&<p role="alert" className="rounded-xl bg-muted p-3 text-sm text-destructive">{error==="credentials"?"E-mail ou senha incorretos.":error==="permission"?"Seu acesso à empresa não está autorizado ou expirou.":"Não foi possível consultar o serviço. Tente novamente."}</p>}
      <button className={button+" w-full"} type="submit">Entrar <ArrowUpRight size={16} aria-hidden/></button>
    </form>}
    <p className="mt-6 text-xs text-muted-foreground">Os indicadores são privados e limitados à empresa autorizada.</p><Link className="mt-3 inline-block text-xs text-brand underline" href="/">Voltar ao site</Link></section></main>
}
function Metric({name,value,detail,icon:Icon}:{name:string;value:number;detail:string;icon:typeof Eye}){
  return <article className={shell+" p-5"}><div className="flex items-center justify-between gap-2"><h2 className="text-sm font-medium text-muted-foreground">{name}</h2><span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon size={18} aria-hidden/></span></div><div className="mt-3 font-heading text-3xl font-bold tabular-nums">{fmt(value)}</div><p className="mt-1 text-xs text-muted-foreground">{detail}</p></article>
}
function Bars({title,values,empty}:{title:string;values:{name:string;count:number}[];empty:string}){
  const max=Math.max(1,...values.map(v=>v.count))
  return <section className={shell+" p-5 sm:p-6"}><h2 className="mb-4 font-heading text-lg font-semibold">{title}</h2>{values.length?<ul className="space-y-4">{values.map(v=><li key={v.name}><div className="mb-1.5 flex justify-between gap-3 text-sm"><span>{v.name}</span><span className="font-semibold tabular-nums">{fmt(v.count)}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{width:v.count/max*100+"%"}}/></div></li>)}</ul>:<p className="text-sm text-muted-foreground">{empty}</p>}</section>
}
function Activity({summary,filters}:{summary:DashboardSummary;filters:ClientFilters}){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date())
  const part=(v:string)=>Number(parts.find(p=>p.type===v)?.value)
  const now=Date.UTC(part("year"),part("month")-1,part("day"))
  const series=Array.from({length:filters.days},(_,i)=>{
    const day=new Date(now-(filters.days-1-i)*86400000).toISOString().slice(0,10)
    return summary.daily.find(v=>v.day===day)??{day,opens:0,views:0,clicks:0}
  })
  const max=Math.max(1,...series.flatMap(v=>[v.opens,v.views,v.clicks]))
  return <section className={shell+" p-5 sm:p-6"}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-heading text-lg font-semibold">Atividade diária</h2><div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span>● Acessos</span><span className="text-brand">● Visualizações</span><span>◉ Cliques</span></div></div>
    <div role="img" aria-label={"Atividade diária dos últimos "+filters.days+" dias"} className="mt-5 flex h-40 items-end gap-px sm:gap-1">{series.map(v=><div key={v.day} className="flex h-full min-w-0 flex-1 items-end justify-center gap-px" title={v.day+": "+v.opens+" acessos, "+v.views+" visualizações, "+v.clicks+" cliques"}>{[v.opens,v.views,v.clicks].map((n,i)=><span key={i} className={["w-1/3 rounded-t bg-foreground/60","w-1/3 rounded-t bg-primary","w-1/3 rounded-t border border-primary/80 bg-accent"][i]} style={{height:n?Math.max(2,n/max*100)+"%":"1px",opacity:n?1:0.25}}/>)}</div>)}</div><div className="mt-3 flex justify-between border-t border-border pt-2 text-xs text-muted-foreground"><span>{series[0].day.slice(5).split("-").reverse().join("/")}</span><span>{series[series.length-1].day.slice(5).split("-").reverse().join("/")}</span></div><details className="mt-3 text-xs text-muted-foreground"><summary className="cursor-pointer">Ver valores diários</summary><ul className="mt-2 space-y-1">{series.map(v=><li key={v.day}>{v.day}: {v.opens} acessos · {v.views} visualizações · {v.clicks} cliques</li>)}</ul></details></section>
}
function WebsiteBehavior({behavior}:{behavior?:Behavior}){
  if(!behavior)return <section className={shell+" p-5"}><h2 className="font-heading text-lg font-semibold">Comportamento no site</h2><p className="mt-2 text-sm text-muted-foreground">Indicadores adicionais indisponíveis no momento.</p></section>
  const e=behavior.engagement
  return <section className="space-y-4">
    <div><h2 className="font-heading text-xl font-bold">Comportamento no site</h2><p className="mt-1 text-sm text-muted-foreground">Origem estimada das visitas e engajamento das navegações autorizadas.</p></div>
    <div className="grid gap-4 sm:grid-cols-3">
      <article className={shell+" p-5"}><p className="text-sm text-muted-foreground">Tempo visível médio</p><p className="mt-2 font-heading text-2xl font-bold tabular-nums">{duration(e.avg_visible_seconds)}</p><p className="mt-1 text-xs text-muted-foreground">Aproximado, até 10 min por amostra</p></article>
      <article className={shell+" p-5"}><p className="text-sm text-muted-foreground">Atingiram 75% da rolagem</p><p className="mt-2 font-heading text-2xl font-bold tabular-nums">{percentage(e.reached_75,e.samples)}</p><p className="mt-1 text-xs text-muted-foreground">Das amostras autorizadas</p></article>
      <article className={shell+" p-5"}><p className="text-sm text-muted-foreground">Amostras de engajamento</p><p className="mt-2 font-heading text-2xl font-bold tabular-nums">{fmt(e.samples)}</p><p className="mt-1 text-xs text-muted-foreground">Uma medição por página autorizada</p></article>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Bars title="Origem do tráfego · visualizações" values={behavior.traffic.filter(v=>v.views>0).map(v=>({name:label(v.source),count:v.views}))} empty="Ainda não há visualizações no período."/>
      <Bars title="Origem do tráfego · cliques" values={behavior.traffic.filter(v=>v.clicks>0).map(v=>({name:label(v.source),count:v.clicks}))} empty="Ainda não há cliques no período."/>
    </div>
    <section className={shell+" overflow-hidden"}><div className="p-5"><h3 className="font-heading text-lg font-semibold">Engajamento por página</h3><p className="mt-1 text-xs text-muted-foreground">Sem medição autorizada, mostramos traços em vez de inventar médias.</p></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-muted/70 text-xs text-muted-foreground"><tr>{["Página","Amostras","Tempo médio","75% rolado"].map(v=><th key={v} scope="col" className="whitespace-nowrap px-4 py-3">{v}</th>)}</tr></thead><tbody>{behavior.pages.length?behavior.pages.map(v=><tr key={v.route} className="border-t border-border"><td className="min-w-[180px] break-words px-4 py-3 font-medium">{label(v.route)}</td><td className="px-4 py-3 tabular-nums">{fmt(v.samples)}</td><td className="whitespace-nowrap px-4 py-3">{duration(v.avg_visible_seconds)}</td><td className="px-4 py-3">{percentage(v.reached_75,v.samples)}</td></tr>):<tr><td colSpan={4} className="px-4 py-6 text-muted-foreground">Aguardando navegações autorizadas.</td></tr>}</tbody></table></div></section>
    <p className="text-xs leading-relaxed text-muted-foreground">A origem é classificada por referências/campanhas reconhecidas e não identifica pessoas; acessos diretos podem incluir aplicativos que omitem a referência. Tempo de página visível não comprova atenção. A coleta de engajamento termina na primeira saída ou ocultação, e os dados anteriores não são reconstruídos.</p>
  </section>
}
export default async function ClientAnalytics({searchParams}:{searchParams:Promise<Query>}){
  const query=await searchParams
  const cfg=dashboardConfig()
  const token=await clientToken()
  if(!token||!cfg)return <SignIn configured={!!cfg} error={typeof query.error==="string"?query.error:undefined}/>
  const filters=clientFilters(query)
  const response=await getClientSummary(token,filters)
  if(response.denied)return <SignIn configured error="permission"/>
  const data=response.data?.summary
  // Do not render even tenant-specific context until the membership check succeeds.
  if(!data)return <main className="grid min-h-[85vh] place-items-center bg-muted/50 px-4"><section role="alert" className={shell+" max-w-md space-y-4 p-7"}><Brand/><h1 className="font-heading text-xl font-bold">Não foi possível consultar os dados</h1><p className="text-sm text-muted-foreground">Tente novamente em instantes. Nenhum valor estimado será exibido.</p><Link className={button} href="/cliente/analytics">Tentar novamente</Link><form action="/cliente/analytics/session" method="post"><input name="intent" value="logout" type="hidden"/><button className="text-sm text-brand underline" type="submit">Sair</button></form></section></main>
  const searchConsole=await getSearchConsole(response.data!.client.code,filters.days)
  return <main className="min-h-screen bg-muted/50"><header className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-8"><Brand/><form action="/cliente/analytics/session" method="post"><input name="intent" value="logout" type="hidden"/><button className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-muted" type="submit"><LogOut size={16} aria-hidden/>Sair</button></form></div></header><div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-8">
    <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-medium text-brand">{client.code}</p><h1 className="mt-1 font-heading text-3xl font-bold tracking-tight">{client.name}</h1><p className="mt-1 text-sm text-muted-foreground">Indicadores dos seus links e do seu site.</p></div><div className="self-start rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-brand">{process.env.ADMULTI_ANALYTICS_ENVIRONMENT==="production"?"Produção · dados reais":"Prévia · dados de teste"}</div></div>
    <form className={shell+" grid gap-3 p-4 sm:grid-cols-[1fr_1.4fr_1fr_auto] sm:items-end"} method="get" action="/cliente/analytics">
      <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Período<select className={field} name="days" defaultValue={filters.days}>{periods.map(n=><option key={n} value={n}>Últimos {n} dias</option>)}</select></label>
      <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Peça<select className={field} name="piece" defaultValue={filters.piece}>{Object.entries(clientPieces).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Origem<select className={field} name="channel" defaultValue={filters.channel}>{Object.entries(channels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <button className={button} type="submit">Aplicar filtros</button>
    </form>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric name="Acessos por peça" value={data.totals.opens} detail="Aberturas de QR Code ou NFC" icon={Radio}/><Metric name="Visualizações" value={data.totals.views} detail="Páginas monitoradas" icon={Eye}/><Metric name="Cliques em links" value={data.totals.clicks} detail="Interações comerciais no site e links" icon={MousePointerClick}/><Metric name="Sessões autorizadas" value={data.totals.sessions} detail="Identificadores distintos, não pessoas" icon={Fingerprint}/></div>
    <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr]"><Activity summary={data} filters={filters}/><Bars title="Ações registradas" values={data.actions.map(v=>({name:label(v.action),count:v.total}))} empty="Nenhuma ação registrada no período."/></div>
    <section className={shell+" overflow-hidden"}><div className="p-5 sm:p-6"><h2 className="font-heading text-lg font-semibold">Peças e origens</h2><p className="mt-1 text-xs text-muted-foreground">A origem indica o endereço acessado, não comprova a leitura física.</p></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-muted/70 text-xs text-muted-foreground"><tr>{["Peça","Origem","Acessos","Visualizações","Cliques"].map(v=><th key={v} scope="col" className="whitespace-nowrap px-5 py-3 font-medium">{v}</th>)}</tr></thead><tbody>{data.origins.length?data.origins.map(v=><tr key={v.piece+v.channel} className="border-t border-border"><td className="min-w-[160px] px-5 py-4 font-medium">{v.piece==="adm-001"?clientPieces["adm-001"]:clientPieces.unattributed}</td><td className="whitespace-nowrap px-5 py-4">{channels[v.channel]}</td>{[v.opens,v.views,v.clicks].map((n,i)=><td key={i} className="px-5 py-4 tabular-nums">{fmt(n)}</td>)}</tr>):<tr><td colSpan={5} className="px-5 py-6 text-muted-foreground">Nenhum registro no período selecionado.</td></tr>}</tbody></table></div></section>
    <div className="grid gap-4 md:grid-cols-2"><Bars title="Dispositivos dos acessos" values={data.devices.map(v=>({name:label(v.device_type),count:v.total}))} empty="Nenhum acesso registrado."/><Bars title="Páginas visualizadas" values={data.routes.map(v=>({name:label(v.route),count:v.total}))} empty="Nenhuma visualização registrada."/></div>
    <WebsiteBehavior behavior={response.data?.behavior}/>
    <SearchConsolePanel state={searchConsole}/>
    <section className={shell+" flex flex-col gap-4 p-5 sm:p-6"}><h2 className="flex items-center gap-2 font-heading text-lg font-semibold"><Globe size={19} aria-hidden/>Fontes de dados</h2><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-border p-4"><p className="font-medium">ADMulti · Site e links</p><p className="mt-1 text-xs text-brand">Coleta própria conectada</p></div><div className="rounded-xl border border-border p-4"><p className="font-medium">Google Search Console</p><p className="mt-1 text-xs text-muted-foreground">{searchConsoleStatus(searchConsole)}</p></div>{["Google Business Profile","Google Analytics 4","Instagram"].map(source=><div key={source} className="rounded-xl border border-border p-4"><p className="font-medium">{source}</p><p className="mt-1 text-xs text-muted-foreground">Não conectado</p></div>)}</div></section>
    <p className="text-xs leading-relaxed text-muted-foreground">Dados agregados no horário de São Paulo, com retenção dos eventos individuais de até 90 dias. Cliques não comprovam mensagens enviadas ou conversões. <Link href="/privacidade" className="underline">Privacidade e métricas</Link></p>
  </div></main>
}
