import { wizartsAddress } from './collection.mjs'
import examples from './examples.json' with { type: 'json' }
export { examples }
export const endpoints = ['https://rpc-gel.inkonchain.com', 'https://rpc-qnd.inkonchain.com']
export const spans = [0, 604800, 2592000, 15552000]
export const attributes = ['Attack', 'Defense', 'Insight', 'Stamina']
export const fmt = (n) => n.toLocaleString('en-US')
export const short = (a) => a.slice(0, 6) + '…' + a.slice(-4)
export function clean(value) {
  const a = String(value).trim().toLowerCase()
  if (!/^0x[0-9a-f]{40}$/.test(a) || /^0x0{40}$/.test(a))
    throw Error('Enter a public address with 0x followed by 40 hex characters.')
  return a
}
export function valid(s) {
  return !!(
    s &&
    typeof s.address === 'string' &&
    /^0x[0-9a-f]{40}$/.test(s.address) &&
    !/^0x0{40}$/.test(s.address) &&
    [s.block, s.stamp].every((n) => Number.isSafeInteger(n) && n > 0) &&
    Array.isArray(s.counts) &&
    s.counts.length === 4 &&
    s.counts.every((n, i, a) => Number.isSafeInteger(n) && n >= 0 && (!i || n <= a[i - 1]))
  )
}
async function batch(host, queries, signal) {
  const r = await fetch(host, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify(
      queries.map(([method, ...params], id) => ({ jsonrpc: '2.0', id, method, params })),
    ),
  })
  if (!r.ok) throw Error('Unavailable')
  const data = await r.json()
  return queries.map((_, id) => {
    const entry = data.find((e) => e.id === id)
    if (entry?.result == null) throw Error('Missing data')
    return entry.result
  })
}
export async function load(raw) {
  const address = clean(raw)
  for (let host of endpoints) {
    const ctrl = new AbortController(),
      t = setTimeout(() => ctrl.abort(), 8500)
    try {
      const [chain, head] = await batch(host, [['eth_chainId'], ['eth_blockNumber']], ctrl.signal)
      if (+chain !== 57073 || !Number.isSafeInteger(+head)) throw Error('Wrong network')
      const refs = spans.map((n) => '0x' + Math.max(0, +head - n).toString(16))
      const [headInfo, code, ...ns] = await batch(
        host,
        [
          ['eth_getBlockByNumber', head, false],
          ['eth_getCode', address, head],
          ...refs.map((b) => ['eth_getTransactionCount', address, b]),
        ],
        ctrl.signal,
      )
      if (typeof code !== 'string' || !ns.every((n) => /^0x[0-9a-f]+$/i.test(n)))
        throw Error('Incomplete response')
      if (code !== '0x' && !/^0xef0100[0-9a-f]{40}$/i.test(code)) throw Error('contract')
      const snapshot = { address, block: +head, stamp: +headInfo.timestamp, counts: ns.map((n) => +n) }
      if (!valid(snapshot)) throw Error('Invalid data')
      if (wizartsAddress)
        snapshot.wizart = await holderAt(host, address, head, ctrl.signal, wizartsAddress)
      return snapshot
    } catch (e) {
      if (e.message === 'contract')
        throw Error('Use a regular wallet address. Contract wallets use a different activity counter.')
    } finally {
      clearTimeout(t)
    }
  }
  throw Error('Ink could not be reached. Retry with an internet connection or try a sample wallet.')
}
export function buildMage(s) {
  if (!valid(s)) throw Error('Invalid snapshot')
  const address = clean(s.address)
  const seed = [...address.slice(2)].reduce((a, c) => (a * 31 + parseInt(c, 16)) >>> 0, 17)
  const [n, w, m, h] = s.counts,
    recent = n - w,
    prior = w - m,
    middle = m - h
  const curve = (x, rate) => Math.log10(1 + x) * rate
  const cap = (x, max = 100) => Math.min(max, Math.floor(x))
  const stat = (base, j) => cap(6 + base + ((seed >>> (j * 6)) % 11))
  const stats = [
    stat(curve(recent, 15) + curve(n, 5), 0),
    stat(curve(m, 11) + curve(n, 6) + (h > 0 ? 14 : 0), 1),
    stat(curve(n, 14) + [recent, prior, middle, h].filter(Boolean).length * 6, 2),
    stat(curve(prior, 10) + curve(recent, 6) + curve(middle, 7), 3),
  ]
  const power = stats.reduce((a, b) => a + b) * 25
  const level = n === 0 ? 1 : cap(1 + curve(n, 16) + [w, m, h].filter(Boolean).length * 5)
  const rarity =
    level >= 85
      ? 'Mythic'
      : level >= 65
        ? 'Legendary'
        : level >= 45
          ? 'Epic'
          : level >= 24
            ? 'Rare'
            : 'Common'
  const type =
    h && recent
      ? 0
      : recent >= 100 && recent >= w
        ? 1
        : m > 0 && !recent
          ? 2
          : w > 0 && !m
            ? 3
            : middle > 0
              ? 4
              : 5
  return {
    address,
    wizart: s.wizart === true,
    block: s.block,
    stamp: s.stamp,
    example: s.example === true,
    counts: s.counts,
    type,
    stats,
    level,
    power,
    rarity,
    seed,
  }
}
export const reasons = [
  'An old spell stirs. Your wallet was active early and returned in the latest window.',
  'A burst of recent activity fuels your fire magic.',
  'An older wallet rests between tides. Its recent window is quiet.',
  'Your magic took root between the two most recent checkpoints.',
  'A steady trail of earlier activity feeds your forest magic.',
  'Your first steps on Ink cast a little sunlight.',
]
export function duel(a, b) {
  const scores = [0, 0]
  const rounds = a.stats.map((v, i) => {
    const delta = v - b.stats[i]
    if (delta !== 0) scores[delta > 0 ? 0 : 1]++
    return Math.sign(delta)
  })
  const winner = Math.sign(scores[0] - scores[1] || a.power - b.power)
  return { scores, rounds, winner }
}

export async function holderAt(host, owner, block, signal, contract) {
  try {
    const data = '0x70a08231' + clean(owner).slice(2).padStart(64, '0')
    const [raw] = await batch(host, [['eth_call', { to: clean(contract), data }, block]], signal)
    if (/^0x[0-9a-f]{64}$/i.test(raw)) return BigInt(raw) > 0n
  } catch {}
  return null
}
