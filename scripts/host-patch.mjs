/** Apply or reverse the attributable Host adapter in an explicitly selected checkout. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
const patchFile = path.join(root, 'patches', 'host.patch')
const metadata = JSON.parse(fs.readFileSync(path.join(root, 'patches', 'host.json'), 'utf8'))

/** Inspect, apply, or remove only this package's recorded Host patch. */
export function hostPatch(operation = 'check') {
  if (!['check', 'apply', 'remove'].includes(operation)) throw new Error('Unknown Host patch operation')
  const selected = process.env.DSH_CHECKOUT
  if (!selected || !path.isAbsolute(selected)) throw new Error('Set DSH_CHECKOUT to an absolute Harness checkout')
  const checkout = fs.realpathSync(selected)
  const patchSha256 = createHash('sha256').update(fs.readFileSync(patchFile)).digest('hex')
  const receiptFile = path.join(checkout, '.dsh-build', 'external-patches', 'dsh-spawn-agent.json')
  const git = args => {
    const result = spawnSync('git', ['-C', checkout, ...args], { encoding: 'utf8' })
    if (result.error) throw result.error
    return result
  }
  const requireGit = args => {
    const result = git(args)
    if (result.status !== 0) throw new Error(result.stderr.trim() || `git ${args[0]} failed`)
    return result.stdout.trim()
  }
  if (fs.realpathSync(requireGit(['rev-parse', '--show-toplevel'])) !== checkout) {
    throw new Error('DSH_CHECKOUT must name the selected Git worktree root')
  }
  requireGit(['merge-base', '--is-ancestor', metadata.upstreamRevision, 'HEAD'])
  const receipt = fs.existsSync(receiptFile) ? JSON.parse(fs.readFileSync(receiptFile, 'utf8')) : undefined
  if (receipt && (receipt.checkout !== checkout || receipt.patchSha256 !== patchSha256
    || receipt.upstreamRevision !== metadata.upstreamRevision || receipt.package !== metadata.package)) {
    throw new Error(`Host patch receipt does not match this adapter: ${receiptFile}`)
  }
  const present = git(['apply', '--reverse', '--check', patchFile]).status === 0
  const applicable = git(['apply', '--check', patchFile]).status === 0
  if (!present && !applicable) throw new Error('Host patch conflicts with this checkout; preserve local changes and adapt the patch')
  if (receipt && !present) throw new Error(`Recorded Host patch is absent or changed; inspect ${receiptFile}`)
  if (operation === 'apply' && !present) {
    fs.mkdirSync(path.dirname(receiptFile), { recursive: true })
    requireGit(['apply', patchFile])
    try {
      fs.writeFileSync(receiptFile, JSON.stringify({
        package: metadata.package,
        checkout,
        upstreamRevision: metadata.upstreamRevision,
        patchSha256,
        appliedAt: new Date().toISOString(),
      }, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
    } catch (error) {
      requireGit(['apply', '--reverse', patchFile])
      throw error
    }
    return { status: 'applied', owned: true, checkout, receipt: receiptFile }
  }
  if (operation === 'remove' && present) {
    if (!receipt) throw new Error('Host patch is present without this package receipt; removal will not claim or reverse it')
    requireGit(['apply', '--reverse', patchFile])
    fs.unlinkSync(receiptFile)
    return { status: 'removed', owned: false, checkout }
  }
  return { status: present ? 'present' : 'applicable', owned: receipt !== undefined, checkout,
    upstreamRevision: metadata.upstreamRevision, dependencies: metadata.dependencies }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [operation, ...extra] = process.argv.slice(2)
  if (extra.length) throw new Error('Usage: node scripts/host-patch.mjs [check|apply|remove]')
  console.log(JSON.stringify(hostPatch(operation), null, 2))
}
