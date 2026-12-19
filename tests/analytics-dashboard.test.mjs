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
