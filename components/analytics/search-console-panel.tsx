import { Search } from "lucide-react"
import type { SearchRow, SearchState } from "@/lib/analytics/search-console-model"

const shell="rounded-2xl border border-border bg-card shadow-sm"
const num=(v:number)=>v.toLocaleString("pt-BR")
const decimal=(v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:2})
const day=(v:string)=>v.split("-").reverse().join("/")
const device:Record<string,string>={DESKTOP:"Computador",MOBILE:"Celular",TABLET:"Tablet"}
export function searchConsoleStatus(state:SearchState){
  if(state.status==="connected")return state.data.totals?"API conectada":"API conectada · sem dados consolidados no período"
  if(state.status==="not-production")return "Somente produção"
  if(state.status==="unavailable")return "Consulta indisponível"
  return "Aguardando autorização da API"
}
function Breakdown({title,rows,devices=false}:{title:string;rows:SearchRow[];devices?:boolean}){
  return <section className={shell+" overflow-hidden"}><h3 className="p-5 font-heading text-lg font-semibold">{title}</h3>{rows.length?<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-muted/70 text-xs text-muted-foreground"><tr>{[devices?"Dispositivo":"Resultado","Cliques","Impressões","CTR","Posição"].map(t=><th scope="col" key={t} className="whitespace-nowrap px-4 py-3">{t}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.key} className="border-t border-border"><td className="min-w-[140px] max-w-[300px] break-all px-4 py-3 font-medium">{devices?(device[r.key]??r.key):r.key}</td><td className="px-4 py-3 tabular-nums">{num(r.clicks)}</td><td className="px-4 py-3 tabular-nums">{num(r.impressions)}</td><td className="px-4 py-3 tabular-nums">{r.impressions?decimal(r.ctr*100)+"%":"—"}</td><td className="px-4 py-3 tabular-nums">{r.impressions?decimal(r.position):"—"}</td></tr>)}</tbody></table></div>:<p className="px-5 pb-5 text-sm text-muted-foreground">Nenhuma linha de dados disponível.</p>}</section>
}
export function SearchConsolePanel({state}:{state:SearchState}){
  return <section className="space-y-4" aria-label="Google Search Console"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 font-heading text-xl font-bold"><Search size={21} aria-hidden/> Pesquisa orgânica no Google</h2><p className="mt-1 text-sm text-muted-foreground">Google Search Console · admulti.com.br</p></div><span className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-brand">{searchConsoleStatus(state)}</span></div>
    {state.status!=="connected"?<div className={shell+" p-5 text-sm text-muted-foreground"}>{state.status==="not-configured"?"A propriedade do site está verificada. Falta autorizar a consulta automática ao Google Search Console.":state.status==="not-production"?"Os dados reais do Google não são acessados em ambientes de teste.":"Não foi possível consultar o Google neste momento. Nenhum valor estimado será exibido."}</div>:<>
      <p className="text-xs text-muted-foreground">{day(state.data.startDate)} a {day(state.data.endDate)} · dias completos no fuso do Pacífico; dados consolidados pelo Google podem ter atraso. Os filtros de peça e origem não se aplicam.</p>
      {state.data.totals?<><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
        {name:"Cliques no Google",value:num(state.data.totals.clicks),detail:"Cliques nos resultados orgânicos"},
        {name:"Impressões",value:num(state.data.totals.impressions),detail:"Exibições nos resultados de pesquisa"},
        {name:"CTR",value:state.data.totals.impressions?decimal(state.data.totals.ctr*100)+"%":"—",detail:"Cliques ÷ impressões"},
        {name:"Posição média",value:state.data.totals.impressions?decimal(state.data.totals.position):"—",detail:"Posição média nos resultados"},
      ].map(v=><article key={v.name} className={shell+" p-5"}><h3 className="text-sm font-medium text-muted-foreground">{v.name}</h3><p className="mt-3 font-heading text-3xl font-bold tabular-nums">{v.value}</p><p className="mt-1 text-xs text-muted-foreground">{v.detail}</p></article>)}</div>
      <div className={shell+" p-5"}><h3 className="font-heading text-lg font-semibold">Desempenho diário</h3>{state.data.daily.length?<><div className="mt-3 max-h-72 overflow-auto"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-card text-xs text-muted-foreground"><tr>{["Dia","Cliques","Impressões"].map(v=><th scope="col" key={v} className="px-3 py-2">{v}</th>)}</tr></thead><tbody>{state.data.daily.map(r=><tr key={r.key} className="border-t border-border"><td className="px-3 py-2">{day(r.key)}</td><td className="px-3 py-2 tabular-nums">{num(r.clicks)}</td><td className="px-3 py-2 tabular-nums">{num(r.impressions)}</td></tr>)}</tbody></table></div><p className="mt-3 text-xs text-muted-foreground">Dias sem dados são omitidos pelo Google.</p></>:<p className="mt-3 text-sm text-muted-foreground">Sem dias consolidados.</p>}</div>
      <div className="grid gap-4 lg:grid-cols-2"><Breakdown title="Principais termos de pesquisa" rows={state.data.queries}/><Breakdown title="Principais páginas na pesquisa" rows={state.data.pages}/></div><Breakdown title="Dispositivos na pesquisa" rows={state.data.devices} devices/>
      <p className="text-xs leading-relaxed text-muted-foreground">O Google pode omitir consultas de baixo volume e limitar as linhas de detalhamento. Os totais vêm da consulta agregada, não da soma das tabelas. Os indicadores não identificam pessoas, não medem conversões e não devem ser somados aos cliques do site, NFC ou QR Code.</p></>:<p className={shell+" p-5 text-sm text-muted-foreground"}>O Google ainda não retornou dados consolidados para esse período. Isso não significa zero acessos.</p>}
    </>}
  </section>
}
