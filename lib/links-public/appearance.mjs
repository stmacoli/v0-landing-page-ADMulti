// Shared, finite appearance schema for the private editor and public renderer.
// Only solid hex colors, known local font stacks and size-limited raster WebP are allowed.
export const linksAppearancePresets={
 lavender:{label:"Lavanda",background:"#F1E9FC",text:"#302044",primary:"#6740A6",button_text:"#FFFFFF",surface:"#FFFFFF"},
 light:{label:"Claro",background:"#F6F6F7",text:"#292930",primary:"#292930",button_text:"#FFFFFF",surface:"#FFFFFF"},
 dark:{label:"Escuro",background:"#24232B",text:"#FFFFFF",primary:"#BFABF0",button_text:"#252039",surface:"#33323D"},
 green:{label:"Verde",background:"#E8F5EE",text:"#193B2C",primary:"#276548",button_text:"#FFFFFF",surface:"#FFFFFF"},
 ocean:{label:"Oceano",background:"#E9F3FA",text:"#16344C",primary:"#185B82",button_text:"#FFFFFF",surface:"#FFFFFF"},
 sand:{label:"Areia",background:"#FBF3E6",text:"#493520",primary:"#805023",button_text:"#FFFFFF",surface:"#FFFFFF"},
 rose:{label:"Rosé",background:"#FCEFF1",text:"#542937",primary:"#923D57",button_text:"#FFFFFF",surface:"#FFFFFF"},
 graphite:{label:"Grafite",background:"#F0F2F4",text:"#202B35",primary:"#394D5C",button_text:"#FFFFFF",surface:"#FFFFFF"}
};
export const linksAppearanceColors={background:"Fundo",primary:"Cor dos botões",text:"Texto principal",button_text:"Texto dos botões",surface:"Fundo das seções"};
export const linksFontOptions={
 system:{label:"Padrão do dispositivo",css:"system-ui, sans-serif"},
 sans:{label:"Arial",css:"Arial, Helvetica, sans-serif"},
 serif:{label:"Georgia",css:"Georgia, 'Times New Roman', serif"},
 soft:{label:"Trebuchet",css:"'Trebuchet MS', Arial, sans-serif"},
 mono:{label:"Monoespaçada",css:"'Courier New', monospace"}
};
export const linksButtonStyles={rounded:"Arredondado",pill:"Pílula",outline:"Contorno"};
export const linksLayouts={list:"Lista vertical",grid:"Grade de botões"};
export const linksImageLimits={logo:{chars:24000,width:256,height:256},cover:{chars:60000,width:720,height:360},gallery:{chars:18000,width:480,height:360}};
const linksHexPattern=/^#[0-9a-fA-F]{6}$/;
export function linksNormalizeHex(v){if(typeof v!=="string")return null;let s=v.trim();if(/^[0-9a-fA-F]{6}$/.test(s))s="#"+s;return linksHexPattern.test(s)?s.toUpperCase():null;}
export function linksDefaultAppearance(preset="lavender"){
 const {label,...colors}=Object.hasOwn(linksAppearancePresets,preset)?linksAppearancePresets[preset]:linksAppearancePresets.lavender;
 return {...colors,font:"system",logo:"",cover:"",button_style:"rounded",layout:"list"};
}
export function linksAppearancePermissions(limits={}){
 return {cover:!limits.plan||limits.cover===true,layout:!limits.plan||limits.custom_layout===true};
}
// Validate the WebP container and bounded dimensions, not only the MIME suffix.
export function linksSafeImage(value,kind){
 const limit=linksImageLimits[kind];if(!limit||typeof value!=="string"||value.length>limit.chars)return null;
 if(value==="")return "";
 const prefix="data:image/webp;base64,";
 if(!value.startsWith(prefix)||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value.slice(prefix.length)))return null;
 try{
  const s=atob(value.slice(prefix.length)),b=Uint8Array.from(s,x=>x.charCodeAt(0)),t=(i,n)=>s.slice(i,i+n),u24=i=>b[i]+b[i+1]*256+b[i+2]*65536,u32=i=>u24(i)+b[i+3]*16777216;
  if(b.length<30||t(0,4)!=="RIFF"||t(8,4)!=="WEBP"||u32(4)+8!==b.length)return null;
  let w,h,chunk=t(12,4);
  if(u32(16)+20>b.length)return null;
  if(chunk==="VP8X"){if((b[20]&2)!==0)return null;w=u24(24)+1;h=u24(27)+1;}
  else if(chunk==="VP8L"){if(b[20]!==47)return null;const bits=u32(21);w=1+(bits&16383);h=1+((bits>>>14)&16383);}
  else if(chunk==="VP8 "){if(b[23]!==157||b[24]!==1||b[25]!==42)return null;w=(b[26]+256*b[27])&16383;h=(b[28]+256*b[29])&16383;}
  else return null;
  if(!w||!h||w>limit.width||h>limit.height)return null;
  return value;
 }catch{return null;}
}
export function linksValidateAppearance(input,limits=null){
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Aparência inválida.");
 const allowed=Object.keys(linksDefaultAppearance());
 if(Object.keys(input).length!==allowed.length||allowed.some(k=>!Object.hasOwn(input,k)))throw Error("Configuração visual incompleta.");
 const result={};
 for(const [key,label] of Object.entries(linksAppearanceColors)){const c=linksNormalizeHex(input[key]);if(!c)throw Error(label+": use uma cor hexadecimal de seis dígitos (ex.: #6740A6).");result[key]=c;}
 if(!Object.hasOwn(linksFontOptions,input.font)||!Object.hasOwn(linksButtonStyles,input.button_style)||!Object.hasOwn(linksLayouts,input.layout))throw Error("Fonte ou layout não permitido.");
 for(const kind of ["logo","cover"]){const image=linksSafeImage(input[kind],kind);if(image===null)throw Error((kind==="logo"?"Logo":"Capa")+": imagem WebP inválida ou acima do limite. Selecione novamente.");result[kind]=image;}
 if(limits){const p=linksAppearancePermissions(limits);if(result.cover&&!p.cover)throw Error("A imagem de capa não está incluída neste plano.");if(!p.layout&&(input.button_style!=="rounded"||input.layout!=="list"))throw Error("Layout diferenciado não incluído neste plano.");}
 return {...result,font:input.font,button_style:input.button_style,layout:input.layout};
}
function linksColorLuminance(color){
 const c=linksNormalizeHex(color);if(!c)return null;
 const values=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
 return .2126*values[0]+.7152*values[1]+.0722*values[2];
}
export function linksContrastRatio(a,b){const x=linksColorLuminance(a),y=linksColorLuminance(b);if(x===null||y===null)return null;return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function linksAppearanceWarnings(value){
 const pairs=[["text","background","Texto sobre o fundo"],["text","surface","Texto sobre as seções"],...(value.button_style==="outline"?[["primary","background","Botões com contorno"]]:[["button_text","primary","Texto dos botões"]])];
 return pairs.filter(([a,b])=>{const ratio=linksContrastRatio(value[a],value[b]);return ratio!==null&&ratio<4.5;}).map(([, ,label])=>label+": contraste abaixo de 4,5:1.");
}
export function linksPreviewAppearance(page){
 const def=linksDefaultAppearance(page.theme),a=page.appearance;if(!a)return def;
 for(const key of Object.keys(linksAppearanceColors))def[key]=linksNormalizeHex(a[key])||def[key];
 for(const [key,options] of [["font",linksFontOptions],["button_style",linksButtonStyles],["layout",linksLayouts]])if(Object.hasOwn(options,a[key]))def[key]=a[key];
 for(const kind of ["logo","cover"])def[kind]=linksSafeImage(a[kind],kind)||"";
 return def;
}
