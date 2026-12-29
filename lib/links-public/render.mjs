import {linksValidateSection,renderLinksComponent,linksComponentCSS} from "./components.mjs";
import {linksValidateAppearance,linksDefaultAppearance,linksFontOptions} from "./appearance.mjs";
// Only public content from the published snapshot is rendered. Never interpolate HTML from clients.
export const validSlug = value => typeof value === "string" && value.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(value);
export const validId = value => typeof value === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
export function safeHref(value){
 if(typeof value!=="string"||value.length>2048||/[\s\x00-\x1f]/.test(value))return null;
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname.includes(".")?u.href:null}catch{return null}
}
const escapeText=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const themes={lavender:["#f1e9fc","#302044","#6740a6","#ffffff"],light:["#f6f6f7","#292930","#292930","#ffffff"],dark:["#24232b","#ffffff","#bfabf0","#252039"],green:["#e8f5ee","#193b2c","#276548","#ffffff"]};
export function parsePublishedPage(value,slug){
 if(!value||typeof value!=="object"||value.slug!==slug||!validSlug(slug)||!validId(value.id)||!["page","redirect"].includes(value.format)||!Object.hasOwn(themes,value.theme)||typeof value.title!=="string"||typeof value.description!=="string"||!Array.isArray(value.links)||!Array.isArray(value.sections)||!value.links.length)return null;
 if(value.links.some(l=>!l||!validId(l.id)||typeof l.label!=="string"||typeof l.tracked!=="boolean"||!safeHref(l.href)))return null;
 let sections;try{sections=value.sections.map(s=>linksValidateSection(s,true))}catch{return null;}
 if(value.format==="redirect"&&(value.links.length!==1||value.sections.length!==0||value.appearance!==undefined))return null;
 if(value.appearance!==undefined){try{return {...value,sections,appearance:linksValidateAppearance(value.appearance)}}catch{return null}}
 return {...value,sections};
}
export function destinationHref(page,link){return link.tracked?"https://links.admulti.com.br/"+page.slug+"/go/"+link.id:safeHref(link.href)}
function renderLegacyPage(page){
 const [bg,ink,button,buttonInk]=themes[page.theme], title=escapeText(page.title),description=escapeText(page.description);
 const actions=page.links.map(l=>'<a rel="noreferrer noopener" href="'+escapeText(destinationHref(page,l))+'">'+escapeText(l.label)+'</a>').join("");
 const sections=page.sections.map(s=>'<section><h2>'+escapeText(s.title)+'</h2><p>'+escapeText(s.text)+'</p></section>').join("");
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><style> *{box-sizing:border-box}body{margin:0;background:'+bg+';color:'+ink+';font:16px/1.55 system-ui,sans-serif}main{max-width:540px;margin:auto;padding:40px 20px;min-height:100vh}header{text-align:center;margin-bottom:28px}h1{font-size:clamp(1.8rem,6vw,2.6rem);line-height:1.15;margin:16px 0 8px}p{white-space:pre-wrap;overflow-wrap:anywhere}nav{display:grid;gap:12px}a{background:'+button+';color:'+buttonInk+';text-align:center;display:block;padding:15px 18px;border-radius:14px;text-decoration:none;font-weight:650;overflow-wrap:anywhere}a:focus-visible{outline:3px solid currentColor;outline-offset:3px}section{border:1px solid currentColor;border-radius:14px;padding:16px;margin-top:18px}section h2{margin:0 0 6px;font-size:1.2rem}section p{margin:0}footer{text-align:center;margin-top:32px;font-size:.8rem;opacity:.75}</style></head><body><main><header><h1>'+title+'</h1><p>'+description+'</p></header><nav aria-label="Links">'+actions+'</nav>'+sections+'<footer>ADMulti Links</footer></main></body></html>';
}
export function renderPublishedPage(page){
 if(page.appearance===undefined&&!page.sections.some(s=>s.kind))return renderLegacyPage(page);
 // Never interpolate unvalidated CSS or image data, even when invoked independently.
 const a=page.appearance===undefined?linksDefaultAppearance(page.theme):linksValidateAppearance(page.appearance),title=escapeText(page.title),description=escapeText(page.description),outline=a.button_style==="outline";
 const actions=page.links.map(l=>'<a rel="noreferrer noopener" href="'+escapeText(destinationHref(page,l))+'">'+escapeText(l.label)+'</a>').join("");
 const sections=page.sections.map(s=>renderLinksComponent(s)).join("");
 const cover=a.cover?'<img class="cover" src="'+escapeText(a.cover)+'" alt="" width="720" height="360">':"",logo=a.logo?'<img class="logo" src="'+escapeText(a.logo)+'" alt="Logotipo" width="256" height="256">':"";
 const font=linksFontOptions[a.font].css,bg=a.background,ink=a.text,button=outline?"transparent":a.primary,buttonInk=outline?a.primary:a.button_text,border=outline?a.primary:"transparent",radius=a.button_style==="pill"?"999px":"14px",grid=a.layout==="grid"?"grid-template-columns:repeat(2,minmax(0,1fr));":"";
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><style>*{box-sizing:border-box}body{margin:0;background:'+bg+';color:'+ink+';font:16px/1.55 '+font+'}main{max-width:540px;margin:auto;padding:28px 20px;min-height:100vh}header{text-align:center;margin-bottom:24px}header img{display:block;margin:0 auto 14px}.cover{width:100%;height:clamp(120px,36vw,220px);object-fit:cover;border-radius:14px}.logo{width:92px;height:92px;object-fit:contain}h1{font-size:clamp(1.8rem,6vw,2.6rem);line-height:1.15;margin:16px 0 8px}p{white-space:pre-wrap;overflow-wrap:anywhere}nav{display:grid;'+grid+'gap:12px}a{background:'+button+';color:'+buttonInk+';border:2px solid '+border+';text-align:center;display:block;padding:13px 16px;border-radius:'+radius+';text-decoration:none;font-weight:650;overflow-wrap:anywhere;min-height:46px}a:focus-visible{outline:3px solid currentColor;outline-offset:3px}section{background:'+a.surface+';border:1px solid currentColor;border-radius:14px;padding:16px;margin-top:18px}section h2{margin:0 0 6px;font-size:1.2rem}section p{margin:0}footer{text-align:center;margin-top:32px;font-size:.8rem;opacity:.75}@media(max-width:340px){nav{grid-template-columns:1fr}}'+linksComponentCSS+'</style></head><body><main><header>'+cover+logo+'<h1>'+title+'</h1><p>'+description+'</p></header><nav aria-label="Links">'+actions+'</nav>'+sections+'<footer>ADMulti Links</footer></main></body></html>';
}
export const publicHeaders={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Content-Security-Policy":"default-src 'none'; img-src data:; frame-src https://www.youtube-nocookie.com; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
