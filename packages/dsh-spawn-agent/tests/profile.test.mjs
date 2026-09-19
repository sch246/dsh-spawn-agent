/** Profile membership follows manifest, root lock importer and Bundle records. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const packageDir = path.join(root, 'packages/dsh-spawn-agent')
const packageName = '@dsh-external/dsh-spawn-agent'
assert.ok(process.env.DSH_CHECKOUT && path.isAbsolute(process.env.DSH_CHECKOUT), 'Set DSH_CHECKOUT to the prepared Host checkout')

function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'spawn-profile-test-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const dshHome = path.join(home, 'dsh')
  const directory = path.join(dshHome, 'profiles/probe')
  const installed = path.join(directory, 'node_modules', packageName)
  function records({ dependency = false, lock = false, bundle = false } = {}) {
    fs.mkdirSync(directory, { recursive: true })
    const specifier = `link:${packageDir}`
    fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({
      dependencies: dependency ? { [packageName]: specifier } : {},
      dsh: { profile: { bundles: bundle ? [packageName] : [] } },
    }))
    fs.writeFileSync(path.join(directory, 'pnpm-lock.yaml'), JSON.stringify({
      importers: { '.': { dependencies: lock ? { [packageName]: { specifier, version: specifier } } : {} } },
    }))
  }
  function link(target) {
    fs.mkdirSync(path.dirname(installed), { recursive: true })
    fs.symlinkSync(target, installed, process.platform === 'win32' ? 'junction' : 'dir')
  }
  function inspect(operation = 'inspect') {
    const result = spawnSync(process.execPath, [path.join(root, 'scripts/profile.mjs'), operation], {
      env: { ...process.env, HOME: home, DSH_HOME: dshHome, DSH_PROFILE: 'probe' },
      encoding: 'utf8',
    })
    assert.equal(result.error, undefined)
    assert.equal(result.signal, null)
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout)
  }
  return { home, dshHome, records, link, inspect }
}

test('unflagged operations leave an absent Home uncreated', t => {
  const f = fixture(t)
  for (const operation of ['setup', 'inspect', 'remove']) assert.equal(f.inspect(operation).status, 'absent')
  assert.equal(fs.existsSync(f.dshHome), false)
})

for (const broken of [false, true]) test(`unreferenced ${broken ? 'broken' : 'resolvable'} link is an absent membership warning`, t => {
  const f = fixture(t)
  f.records()
  f.link(broken ? path.join(f.home, 'missing-package') : packageDir)
  const state = f.inspect()
  assert.equal(state.status, 'absent')
  assert.equal(state.residualEntry, true)
  assert.equal(state.warnings.length, 1)
  assert.equal(state.resolved, broken ? null : fs.realpathSync(packageDir))
})

for (const record of ['dependency', 'lock', 'bundle']) test(`a stale ${record} record is inconsistent even with a resolvable link`, t => {
  const f = fixture(t)
  f.records({ [record]: true })
  f.link(packageDir)
  const state = f.inspect()
  assert.equal(state.status, 'inconsistent')
  assert.equal(state.residualEntry, false)
})

test('matching package records and resolution identify the installed candidate', t => {
  const f = fixture(t)
  f.records({ dependency: true, lock: true, bundle: true })
  f.link(packageDir)
  const state = f.inspect()
  assert.equal(state.status, 'installed')
  assert.equal(state.lockMatches, true)
  assert.equal(state.bundleCount, 1)
})
