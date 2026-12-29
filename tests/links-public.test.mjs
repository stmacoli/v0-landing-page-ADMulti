import {test} from "node:test";
import assert from "node:assert/strict";
import {parsePublishedPage,renderPublishedPage,safeHref,destinationHref} from "../lib/links-public/render.mjs";
const page={id:"550e8400-e29b-41d4-a716-446655440000",slug:"teste",format:"page",theme:"lavender",title:"<script>alert(1)</script>",description:"A & B",links:[{id:"550e8400-e29b-41d4-a716-446655440001",label:'<button>"',href:"https://example.com/?a=1&b=2",tracked:true}],sections:[]};
test("render escapes user content and constructs only registered routes",()=>{assert.ok(parsePublishedPage(page,"teste"));const html=renderPublishedPage(page);assert.ok(!html.includes("<script>"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("A &amp; B"));assert.equal(destinationHref(page,page.links[0]),"https://links.admulti.com.br/teste/go/"+page.links[0].id);assert.equal(parsePublishedPage({...page,links:[{...page.links[0],href:"javascript:alert(1)"}]},"teste"),null);assert.equal(safeHref("https://user:password@example.com"),null);assert.equal(parsePublishedPage(page,"other"),null)});

test("namespace and alias render distinct tracked paths",()=>{const alias={...page,slug:"empresa/instagram"};assert.ok(parsePublishedPage(alias,"empresa/instagram"));assert.equal(destinationHref(alias,alias.links[0]),"https://links.admulti.com.br/empresa/instagram/go/"+alias.links[0].id);assert.equal(parsePublishedPage({...alias,slug:"empresa/alias/outro"},"empresa/alias/outro"),null)});

test("custom appearance uses validated colors and avoids external or SVG images",async()=>{
 const {linksDefaultAppearance}=await import("../lib/links-public/appearance.mjs");
 const appearance={...linksDefaultAppearance("ocean"),font:"serif",layout:"grid",button_style:"pill"};
 const styled={...page,appearance},parsed=parsePublishedPage(styled,"teste");
 assert.ok(parsed);const html=renderPublishedPage(parsed);assert.ok(html.includes("background:#E9F3FA"));assert.ok(html.includes("Georgia"));assert.ok(html.includes("grid-template-columns:repeat"));assert.ok(html.includes("border-radius:999px"));assert.ok(!html.includes("<script>"));
 assert.equal(parsePublishedPage({...styled,appearance:{...appearance,background:"red;display:none"}},"teste"),null);
 assert.equal(parsePublishedPage({...styled,appearance:{...appearance,logo:"data:image/svg+xml;base64,PHN2Zz4="}},"teste"),null);
});

test("structured menu, video and map coexist with legacy text without unsafe HTML",()=>{
 const sections=[
  {id:"550e8400-e29b-41d4-a716-446655440002",title:"Menu",text:"",kind:"menu",data:{items:[{group:"Bebidas",name:"<script>",detail:"Suco",price:"R$ 10"}]}},
  {id:"550e8400-e29b-41d4-a716-446655440003",title:"Vídeo",text:"",kind:"video",data:{url:"https://youtu.be/abcdefghijk"}},
  {id:"550e8400-e29b-41d4-a716-446655440004",title:"Localização",text:"",kind:"map",data:{address:"São Paulo",url:""}},
  {id:"550e8400-e29b-41d4-a716-446655440005",title:"Aviso",text:"Texto livre"}
 ];
 const parsed=parsePublishedPage({...page,sections},"teste");assert.ok(parsed);const html=renderPublishedPage(parsed);assert.ok(html.includes("R$ 10"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(!html.includes("<script>"));assert.ok(html.includes("youtube-nocookie.com/embed/abcdefghijk"));assert.ok(html.includes("google.com/maps/search/"));assert.ok(html.includes("Texto livre"));
 assert.equal(parsePublishedPage({...page,sections:[{...sections[1],data:{url:"https://evil.example/watch?v=abcdefghijk"}}]},"teste"),null);
});
