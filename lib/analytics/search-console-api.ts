import {SEARCH_CONSOLE_PROPERTY,SEARCH_CONSOLE_SCOPE,parseSearchData,searchRange,type SearchConfig,type SearchData,type SearchPeriod} from "./search-console-model.ts"

// All URLs are fixed Google endpoints, and the scope used by the impersonated identity is read-only.
// The Vercel OIDC token is exchanged for temporary credentials; nothing is stored in the browser.
async function jsonPost(url:string,body:unknown,signal:AbortSignal,request:typeof fetch,token?:string):Promise<unknown>{
  const r=await request(url,{method:"POST",cache:"no-store",redirect:"error",signal,headers:{"Content-Type":"application/json",Accept:"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body)})
  if(!r.ok)throw new Error("Google API request failed: "+r.status)
  return r.json()
}
const readToken=(v:unknown,key:string):string=>{
  const token=v&&typeof v==="object"?(v as Record<string,unknown>)[key]:null
  if(typeof token!=="string"||!token||token.length>16384||/\s/.test(token))throw new Error("Invalid temporary credential")
  return token
}
export async function loadSearchData(config:SearchConfig,oidc:string,days:SearchPeriod,request:typeof fetch=fetch,now=new Date()):Promise<SearchData>{
  const signal=AbortSignal.timeout(8000)
  const wif=await jsonPost("https://sts.googleapis.com/v1/token",{
    grantType:"urn:ietf:params:oauth:grant-type:token-exchange",audience:config.audience,
    scope:"https://www.googleapis.com/auth/cloud-platform",requestedTokenType:"urn:ietf:params:oauth:token-type:access_token",
    subjectToken:oidc,subjectTokenType:"urn:ietf:params:oauth:token-type:jwt"
  },signal,request)
  const access=await jsonPost("https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/"+encodeURIComponent(config.serviceAccount)+":generateAccessToken",{scope:[SEARCH_CONSOLE_SCOPE],lifetime:"600s"},signal,request,readToken(wif,"access_token"))
  const token=readToken(access,"accessToken")
  const range=searchRange(days,now)
  const endpoint="https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(SEARCH_CONSOLE_PROPERTY)+"/searchAnalytics/query"
  const specs=[{dimensions:[],rowLimit:1},{dimensions:["query"],rowLimit:10},{dimensions:["page"],rowLimit:10},{dimensions:["device"],rowLimit:3},{dimensions:["date"],rowLimit:90}]
  const results=await Promise.all(specs.map(spec=>jsonPost(endpoint,{...range,type:"web",dataState:"final",...spec},signal,request,token)))
  const data=parseSearchData(range,results)
  if(!data)throw new Error("Invalid Search Console response")
  return data
}
