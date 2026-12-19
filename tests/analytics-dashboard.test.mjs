import { test } from "node:test"
import assert from "node:assert/strict"
import { filtersFrom, isSummary } from "../lib/analytics/dashboard-model.ts"
test("dashboard filters enforce only bounded known values",()=>{
  assert.deepEqual(filtersFrom({days:"7",piece:"adm-001",channel:"nfc"}),{days:7,piece:"adm-001",channel:"nfc"})
  assert.deepEqual(filtersFrom({days:"999",piece:"__proto__",channel:["nfc"]}),{days:30,piece:"all",channel:"all"})
})
test("summary rejects invalid counts and malformed data",()=>{
  const summary={totals:{opens:3,views:0,clicks:0,sessions:0,review_opens:1},daily:[],origins:[],actions:[],devices:[],routes:[]}
  assert.ok(isSummary(summary))
  assert.equal(isSummary({...summary, totals:{...summary.totals,opens:-1}}),false)
  assert.equal(isSummary({...summary, origins:[{piece:"unauthorized",channel:"nfc",opens:2,views:0,clicks:0}]}),false)
  assert.equal(isSummary({...summary, daily:[{day:"invalid",opens:1,views:0,clicks:0}]}),false)
})

import { parseDashboardSummary } from "../lib/analytics/dashboard-model.ts"
test("valid RPC response remains usable through common scalar and singleton envelopes",()=>{
  const summary={totals:{opens:3,views:0,clicks:0,sessions:0,review_opens:1},daily:[{day:"2026-12-19",opens:3,views:0,clicks:0}],origins:[{piece:"adm-001",channel:"nfc",opens:1,views:0,clicks:0}],actions:[{action:"google_review",total:1}],devices:[],routes:[]}
  for(const value of [summary,JSON.stringify(summary),[{admulti_analytics_summary:summary}],{summary}, {result:JSON.stringify(summary)}]) assert.deepEqual(parseDashboardSummary(value),summary)
  assert.deepEqual(parseDashboardSummary({...summary,totals:{...summary.totals,opens:"3"}}),summary)
  assert.equal(parseDashboardSummary({error:"denied"}),null)
  assert.equal(parseDashboardSummary([summary,summary]),null)
  assert.equal(parseDashboardSummary({...summary,totals:{...summary.totals,opens:"-1"}}),null)
})
