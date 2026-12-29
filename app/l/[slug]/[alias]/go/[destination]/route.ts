import {GET as baseGet,HEAD as baseHead} from "../../../go/[destination]/route"
export const dynamic="force-dynamic"
type Context={params:Promise<{slug:string;alias:string;destination:string}>}
function mapped(c:Context){return {params:c.params.then(({slug,alias,destination})=>({slug:slug+"/"+alias,destination}))}}
export function GET(r:Request,c:Context){return baseGet(r,mapped(c))}
export function HEAD(r:Request,c:Context){return baseHead(r,mapped(c))}
