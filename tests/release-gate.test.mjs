import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../next.config.mjs'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

test('production builds keep the test and TypeScript release gates active', () => {
  assert.equal(manifest.scripts.prebuild, 'npm test')
  assert.equal(manifest.scripts.build, 'next build')
  assert.equal(manifest.scripts.check, 'npm run typecheck && npm test')
  assert.notEqual(config.typescript?.ignoreBuildErrors, true)
})
