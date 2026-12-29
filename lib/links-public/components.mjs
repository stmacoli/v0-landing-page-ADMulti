// Typed, bounded components shared by the Core and the public renderer.
// All public content is data, never arbitrary HTML, CSS or embedded scripts.
import {linksSafeImage} from "./appearance.mjs";
const lcField=(key,label,max=240,required=false,mode="text")=>({key,label,max,required,mode});
const lcRows=(key,label,max,fields,required=true)=>({key,label,mode:"rows",max,fields,required});
const lcUrl=(key,label,required=false)=>lcField(key,label,2048,required,"url");
const lcName=lcField("name","Nome",120,true),lcDetail=lcField("detail","Descrição",400,false,"textarea");
const lcMenuRow=[lcField("group","Categoria",80),lcName,lcDetail,lcField("price","Preço",40)];
export const linksComponentDefinitions={
 text:{label:"Texto livre",tier:"basic",textRequired:true,fields:[]},
 about:{label:"Sobre o negócio",tier:"basic",textRequired:true,fields:[]},
 services:{label:"Lista de serviços",tier:"basic",fields:[lcRows("items","Serviços",12,[lcName,lcDetail])]},
 hours:{label:"Horários de atendimento",tier:"basic",textRequired:true,fields:[],hint:"Informe os horários em texto. Não calcula aberto/fechado."},
 contact:{label:"Contato e endereço",tier:"basic",fields:[lcField("address","Endereço",240),lcField("phone","Telefone",80),lcField("email","E-mail",160)]},
 notice:{label:"Aviso ou promoção",tier:"basic",textRequired:true,fields:[]},
 map:{label:"Mapa e localização",tier:"advanced",fields:[lcField("address","Endereço público",240,true),lcUrl("url","Link de mapas (opcional)")],hint:"Abre o endereço no Google Maps ou no destino informado. Não usa mapa incorporado nem API paga."},
 agenda:{label:"Agendamento",tier:"advanced",fields:[lcUrl("url","URL pública de agendamento",true),lcField("label","Texto do botão",120)],hint:"Direciona para ADMulti Agenda ou outro serviço disponível. Não registra reservas nesta página."},
 gallery:{label:"Galeria de fotos",tier:"advanced",fields:[lcRows("items","Fotos",4,[lcField("image","Imagem",18000,true,"image"),lcField("caption","Legenda",140)])],hint:"Até 4 fotos compactadas por seção, respeitando o limite de tamanho do projeto."},
 catalog:{label:"Catálogo",tier:"advanced",fields:[lcRows("items","Produtos",20,lcMenuRow)],hint:"Vitrine estática, sem estoque, carrinho ou pagamento integrado."},
 menu:{label:"Cardápio",tier:"advanced",fields:[lcRows("items","Itens do cardápio",20,lcMenuRow)],hint:"Até 20 itens por seção, com categoria, descrição e preço. Não recebe pedidos."},
 reviews:{label:"Avaliações e depoimentos",tier:"advanced",fields:[lcRows("items","Depoimentos",6,[lcField("name","Nome ou identificação autorizada",120,true),lcField("detail","Depoimento",400,true,"textarea")],false),lcUrl("url","Link de avaliações (opcional)")],hint:"Use avaliações reais e autorizadas. Não importa notas ou avaliações automaticamente."},
 video:{label:"Vídeo do YouTube",tier:"advanced",fields:[lcUrl("url","Link do vídeo no YouTube",true)],hint:"Incorporação com modo de privacidade aprimorada. A prévia privada não carrega o vídeo."},
 form:{label:"Formulário externo",tier:"advanced",fields:[lcUrl("url","URL pública do formulário",true),lcField("label","Texto do botão",120)],hint:"Direciona para um formulário externo; não coleta dados no Links."},
 vcard:{label:"Cartão de contato (vCard)",tier:"advanced",fields:[lcField("name","Nome de exibição",120,true),lcField("phone","Telefone profissional",80),lcField("email","E-mail profissional",160),lcUrl("url","Site")],hint:"Download de um arquivo de contato com dados públicos fornecidos pelo cliente."},
 pix:{label:"Informações Pix",tier:"advanced",fields:[lcField("beneficiary","Nome do recebedor",120,true),lcField("key","Chave Pix",180),lcField("copy_code","Pix copia e cola (opcional)",600,false,"textarea")],hint:"Dados estáticos informados pelo cliente; não valida, gera nem confirma pagamentos. Prefira uma chave comercial."},
 team:{label:"Equipe",tier:"advanced",fields:[lcRows("items","Profissionais",8,[lcName,lcField("detail","Cargo ou especialidade",240)])]},
 dynamic_hours:{label:"Horário dinâmico",tier:"advanced",fields:[{key:"week",label:"Horários da semana",mode:"week"}],hint:"Indica aberto/fechado pelo horário de São Paulo. Um intervalo por dia, sem feriados automáticos ou turno noturno."}
};
export const linksComponentDays=["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
export function linksSectionKind(section){return section?.kind===undefined||section.kind==="basic"?"text":section.kind;}
export function linksSectionTier(section){const kind=linksSectionKind(section);return typeof kind==="string"&&Object.hasOwn(linksComponentDefinitions,kind)?linksComponentDefinitions[kind].tier:"invalid";}
export function linksSectionCounts(pages){const out={basic:0,advanced:0};for(const p of pages)for(const s of p.sections||[]){const tier=linksSectionTier(s);if(tier!=="invalid")out[tier]++;}return out;}
export function linksTierCapacity(limits,pages,tier){const n=linksSectionCounts(pages);return limits.plan?Math.max(0,(tier==="basic"?limits.basic_sections:limits.advanced_sections)-n[tier]):Math.max(0,limits.sections-n.basic-n.advanced);}
const lcWeek=()=>linksComponentDays.map(()=>({open:false,start:"09:00",end:"18:00"}));
export function linksEmptyComponentRow(field){return Object.fromEntries(field.fields.map(f=>[f.key,""]));}
export function linksNewSection(kind){if(!Object.hasOwn(linksComponentDefinitions,kind))throw Error("Componente inválido.");const def=linksComponentDefinitions[kind];return {id:crypto.randomUUID(),title:kind==="text"?"":def.label,text:"",...(kind==="text"?{}:{kind,data:Object.fromEntries(def.fields.map(f=>[f.key,f.mode==="rows"?[]:f.mode==="week"?lcWeek():""]))})};}
function lcText(v,max,label,required=false){if(typeof v!=="string"||!v.isWellFormed()||v.includes("\x00")||v.trim().length>max||required&&!v.trim())throw Error(label+": informe até "+max+" caracteres.");return v.trim();}
export function linksComponentUrl(v,required=false){
 const raw=lcText(v,2048,"Endereço HTTPS",required);if(!raw)return "";
 if(/[\s\x00-\x1f\x7f\\]/.test(raw))throw Error("Endereço HTTPS inválido.");
 const has=/^https:\/\//i.test(raw);if(has&&!/^https:\/\/[^/?#]/i.test(raw)||!has&&(/^[a-z][a-z0-9+.-]*:/i.test(raw)||/^[/?#]/.test(raw)))throw Error("Informe um domínio ou endereço HTTPS.");
 const href=has?raw.replace(/^https:\/\//i,"https://"):"https://"+raw;try{const u=new URL(href);if(u.protocol!=="https:"||u.username||u.password||!u.hostname.includes(".")||href.length>2048)throw Error();return href;}catch{throw Error("Informe um endereço HTTPS público sem credenciais.");}
}
export function linksVideoId(url){
 try{const u=new URL(url),host=u.hostname.toLowerCase(),path=u.pathname.split("/").filter(Boolean);if(u.protocol!=="https:")return null;let id=null;if(host==="youtu.be")id=path[0];else if(["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com","youtube-nocookie.com"].includes(host))id=path[0]==="watch"?u.searchParams.get("v"):["shorts","embed","live"].includes(path[0])?path[1]:null;return /^[A-Za-z0-9_-]{11}$/.test(id||"")?id:null;}catch{return null}
}
function lcKeys(v,keys,label){if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k)))throw Error(label+" inválido ou incompleto.");}
function lcValidateField(f,v,ready){
 if(f.mode==="rows"){
  if(!Array.isArray(v)||v.length>f.max||ready&&f.required&&!v.length)throw Error(f.label+": informe "+(f.required?"de 1 a ":"até ")+f.max+" itens.");
  return v.map(row=>{lcKeys(row,f.fields.map(x=>x.key),f.label);return Object.fromEntries(f.fields.map(x=>[x.key,lcValidateField(x,row[x.key],ready)]));});
 }
 if(f.mode==="week"){
  if(!Array.isArray(v)||v.length!==7)throw Error("Configure os sete dias da semana.");
  const week=v.map(d=>{lcKeys(d,["open","start","end"],"Dia");if(typeof d.open!=="boolean"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.end)||d.open&&d.start>=d.end)throw Error("Horários inválidos. O encerramento deve ser após a abertura no mesmo dia.");return {open:d.open,start:d.start,end:d.end};});
  if(ready&&!week.some(d=>d.open))throw Error("Informe pelo menos um dia de atendimento.");return week;
 }
 if(f.mode==="url")return linksComponentUrl(v,ready&&f.required);
 if(f.mode==="image"){const image=linksSafeImage(v,"gallery");if(image===null||ready&&f.required&&!image)throw Error("Escolha a foto da galeria novamente.");return image;}
 return lcText(v,f.max,f.label,ready&&f.required);
}
export function linksValidateSection(section,ready=false){
 if(!section||typeof section!=="object"||typeof section.id!=="string"||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(section.id))throw Error("Seção inválida.");
 const kind=linksSectionKind(section);if(typeof kind!=="string"||!Object.hasOwn(linksComponentDefinitions,kind))throw Error("Escolha um tipo válido de seções básicas ou avançadas.");
 const def=linksComponentDefinitions[kind],title=lcText(section.title,120,"Título da seção",ready),body=lcText(section.text,1800,"Texto da seção",ready&&def.textRequired);
 if(kind==="text"){if(section.data!==undefined)throw Error("Texto livre não possui campos estruturados.");return {id:section.id,title,text:body};}
 lcKeys(section.data,def.fields.map(f=>f.key),"Dados da seção "+def.label);
 const data=Object.fromEntries(def.fields.map(f=>[f.key,lcValidateField(f,section.data[f.key],ready)]));
 if(kind==="video"&&data.url&&!linksVideoId(data.url))throw Error("Use um link válido de vídeo do YouTube.");
 if(ready&&kind==="contact"&&!data.address&&!data.phone&&!data.email)throw Error("Informe um contato ou endereço.");
 if(ready&&kind==="reviews"&&!data.items.length&&!data.url)throw Error("Informe um depoimento ou um link de avaliações.");
 if(ready&&kind==="vcard"&&!data.phone&&!data.email&&!data.url)throw Error("Informe telefone, e-mail ou site para o cartão.");
 if(ready&&kind==="pix"&&!data.key&&!data.copy_code)throw Error("Informe uma chave Pix ou um código copia e cola.");
 return {id:section.id,title,text:body,kind,data};
}
export function linksComponentOpenNow(week,now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now).map(p=>[p.type,p.value]));
 const day=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(parts.weekday),time=parts.hour+":"+parts.minute,d=week[day];return !!(d?.open&&time>=d.start&&time<d.end);
}
const lcEscape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function lcVcard(d){const escape=s=>String(s).replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");return "data:text/vcard;charset=utf-8,"+encodeURIComponent(["BEGIN:VCARD","VERSION:3.0","FN:"+escape(d.name),"N:"+escape(d.name)+";;;;",...(d.phone?["TEL;TYPE=WORK:"+escape(d.phone)]:[]),...(d.email?["EMAIL;TYPE=INTERNET:"+escape(d.email)]:[]),...(d.url?["URL:"+escape(d.url)]:[]),"END:VCARD",""].join("\r\n"));}
export function renderLinksComponent(section,{preview=false,now=new Date()}={}){
 let s;try{s=linksValidateSection(section,!preview)}catch(e){if(!preview)throw e;return '<section class="lc-section"><h2>'+lcEscape(section?.title||"Seção")+'</h2><p>Complete os campos para visualizar.</p></section>';}
 const kind=linksSectionKind(s),d=s.data||{},title=lcEscape(s.title||linksComponentDefinitions[kind].label),intro=s.text?'<p>'+lcEscape(s.text)+'</p>':"";
 const text=(value,label)=>value?'<p>'+ (label?'<strong>'+lcEscape(label)+': </strong>':'')+lcEscape(value)+'</p>':"";
 const action=(url,label,download=false)=>url?(preview?'<span class="lc-action">'+lcEscape(label)+'</span>':'<a class="lc-action" '+(download?'download="contato.vcf"':'target="_blank" rel="noopener noreferrer"')+' href="'+lcEscape(url)+'">'+lcEscape(label)+'</a>'):"";
 const list=(rows,price=false,groups=false)=>{let last=null;return '<div class="lc-list">'+rows.map(r=>{const group=groups&&r.group&&r.group!==last?'<h3 class="lc-group">'+lcEscape(r.group)+'</h3>':"";last=r.group;return group+'<div class="lc-row"><div><strong>'+lcEscape(r.name)+'</strong>'+text(r.detail)+'</div>'+(price&&r.price?'<strong class="lc-price">'+lcEscape(r.price)+'</strong>':"")+'</div>';}).join("")+'</div>';};
 let body="";
 if(["services","team","reviews","menu","catalog"].includes(kind)){body=list(d.items,["menu","catalog"].includes(kind),["menu","catalog"].includes(kind));if(kind==="reviews")body+=action(d.url,"Ver ou avaliar");}
 else if(kind==="contact")body=text(d.address,"Endereço")+text(d.phone,"Telefone")+text(d.email,"E-mail");
 else if(kind==="map")body=text(d.address)+action(d.url||(d.address?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(d.address):""),"Abrir mapa");
 else if(kind==="agenda"||kind==="form")body=action(d.url,d.label||(kind==="agenda"?"Agendar atendimento":"Abrir formulário"));
 else if(kind==="gallery")body='<div class="lc-gallery">'+d.items.map(r=>r.image?'<figure><img src="'+lcEscape(r.image)+'" alt="'+lcEscape(r.caption||"Foto da galeria")+'" loading="lazy">'+(r.caption?'<figcaption>'+lcEscape(r.caption)+'</figcaption>':"")+'</figure>':"").join("")+'</div>';
 else if(kind==="video"){const id=linksVideoId(d.url);if(id)body=(preview?'<div class="lc-video-placeholder">Vídeo do YouTube</div>':'<iframe class="lc-video" title="Vídeo do YouTube" loading="lazy" referrerpolicy="no-referrer" src="https://www.youtube-nocookie.com/embed/'+id+'" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe><small>Vídeo hospedado pelo YouTube; sujeito às condições do provedor.</small>')+action("https://www.youtube.com/watch?v="+id,"Assistir no YouTube");}
 else if(kind==="vcard")body=text(d.name)+text(d.phone)+text(d.email)+action(lcVcard(d),"Salvar contato",true);
 else if(kind==="pix")body=text(d.beneficiary,"Recebedor")+ (d.key?'<p><strong>Chave Pix</strong><span class="lc-copy">'+lcEscape(d.key)+'</span></p>':"")+(d.copy_code?'<p><strong>Pix copia e cola</strong><span class="lc-copy">'+lcEscape(d.copy_code)+'</span></p>':"")+'<small>Copie os dados no aplicativo do seu banco e confira o recebedor antes de pagar.</small>';
 else if(kind==="dynamic_hours"){const open=linksComponentOpenNow(d.week,now);body='<p class="lc-open">'+(open?"Aberto agora":"Fechado agora")+'</p><dl class="lc-hours">'+d.week.map((v,i)=>'<div><dt>'+linksComponentDays[i]+'</dt><dd>'+(v.open?lcEscape(v.start+" – "+v.end):"Fechado")+'</dd></div>').join("")+'</dl><small>Horário de Brasília; feriados podem variar.</small>';}
 return '<section class="lc-section"><h2>'+title+'</h2>'+intro+body+'</section>';
}
export const linksComponentCSS=".lc-section p{margin:0 0 8px}.lc-row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid currentColor;border-color:color-mix(in srgb,currentColor 18%,transparent)}.lc-row:last-child{border:0}.lc-row>div{min-width:0}.lc-row p{margin:3px 0;opacity:.85}.lc-price{white-space:normal;text-align:right;max-width:45%;flex-shrink:0}.lc-group{font-size:1rem;margin:14px 0 2px}.lc-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.lc-gallery figure{margin:0;min-width:0}.lc-gallery img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}.lc-gallery figcaption{font-size:.8rem;margin-top:4px;overflow-wrap:anywhere}.lc-action{display:block;margin-top:10px;text-align:center}.lc-video,.lc-video-placeholder{width:100%;aspect-ratio:16/9;border:0;border-radius:8px}.lc-video-placeholder{display:grid;place-items:center;border:1px dashed currentColor}.lc-copy{display:block;user-select:all;overflow-wrap:anywhere;padding:8px;border:1px solid currentColor;border-radius:6px;margin:4px 0}.lc-open{font-weight:700}.lc-hours{margin:8px 0}.lc-hours>div{display:flex;justify-content:space-between;gap:8px;padding:5px 0}.lc-hours dd{margin:0;text-align:right}.lc-section small{display:block;line-height:1.4;margin-top:8px}";
