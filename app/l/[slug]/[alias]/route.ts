import {GET as baseGet,HEAD as baseHead} from "../route"
export const dynamic="force-dynamic"
type Context={params:Promise<{slug:string;alias:string}>}
function mapped(c:Context){return {params:c.params.then(({slug,alias})=>({slug:slug+"/"+alias}))}}
export function GET(r:Request,c:Context){return baseGet(r,mapped(c))}
export function HEAD(r:Request,c:Context){return baseHead(r,mapped(c))}
