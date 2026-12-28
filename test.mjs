import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, buildMage, load, valid, clean, duel, holderAt, spans, endpoints } from './src/ink.mjs'
import { themes, witch } from './src/witch.mjs'
const example = examples[0],
  address = example.address
test('Public wallet format is normalized without using a wallet provider', () => {
  assert.equal(clean(' ' + address.toUpperCase() + ' '), address)
  for (const bad of [
    '',
    '0x',
    '0x' + 'f'.repeat(64),
    '0x' + '0'.repeat(40),
    '0x' + 'g'.repeat(40),
    '<a>',
  ])
    assert.throws(() => clean(bad))
})
test('Displayed results are reproducible and derived from the pinned Ink readings', () => {
  const types = new Set()
  for (const e of examples) {
    assert.ok(valid(e))
    assert.equal(e.block, 64959326)
    assert.equal(e.example, true)
    const s = buildMage(e)
    assert.deepEqual(s, buildMage(JSON.parse(JSON.stringify(e))))
    assert.ok(s.level >= 1 && s.level <= 100)
    assert.ok(s.stats.every((n) => n >= 0 && n <= 100))
    assert.equal(s.power, s.stats.reduce((a, b) => a + b) * 25)
    types.add(s.type)
  }
  assert.equal(types.size, 6)
})
test('No activity starts at level one. Invalid data cannot create a character.', () => {
  assert.equal(buildMage({ ...example, counts: [0, 0, 0, 0] }).level, 1)
  for (const counts of [
    [1, 2, 2, 0],
    [1, 1, 0],
    [1, 1, 0, -10],
    [null, 0, 0, 0],
  ])
    assert.throws(() => buildMage({ ...example, counts }))
})
test('The six class illustrations are self contained and distinct', () => {
  const arts = themes.map((_, i) => witch(i, true, 998))
  assert.equal(new Set(arts).size, 6)
  arts.forEach((svg) => {
    assert.match(svg, /^<svg/)
    assert.doesNotMatch(svg, /NaN|undefined|<image|<script/)
  })
})
test('Duels are symmetric, with a power tie breaker and an exact draw', () => {
  const a = buildMage(examples[0]),
    b = buildMage(examples[1])
  assert.equal(duel(a, b).winner, -duel(b, a).winner)
  assert.equal(duel(a, a).winner, 0)
  assert.equal(
    duel({ stats: [96, 92, 10, 10], power: 5200 }, { stats: [50, 50, 50, 50], power: 5000 }).winner,
    1,
  )
})
function stub(t, fn) {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    let reply = fn(url, JSON.parse(init.body))
    return { ok: true, json: async () => reply }
  })
}
test('Failover checks chain ID and handles unordered replies, using only public reads', async (t) => {
  const head = '0x' + example.block.toString(16)
  const calls = []
  stub(t, (host, reqs) => {
    calls.push(host)
    if (host === endpoints[0]) throw Error('offline')
    const results =
      reqs.length === 2
        ? ['0xdef1', head]
        : [
            { timestamp: '0x' + example.stamp.toString(16) },
            '0x',
            ...example.counts.map((n) => '0x' + n.toString(16)),
          ]
    if (reqs.length > 2) {
      assert.deepEqual(
        reqs.map((r) => r.method),
        ['eth_getBlockByNumber', 'eth_getCode', ...spans.map(() => 'eth_getTransactionCount')],
      )
      assert.deepEqual(
        reqs.slice(2).map((r) => +r.params[1]),
        spans.map((n) => example.block - n),
      )
    }
    return reqs.map((q, i) => ({ id: q.id, result: results[i] })).reverse()
  })
  assert.deepEqual((await load(address)).counts, example.counts)
  assert.deepEqual(calls, [endpoints[0], endpoints[1], endpoints[1]])
})
test('Never use a sample when the RPC returns a foreign network', async (t) => {
  stub(t, () => [
    { id: 0, result: '0x1' },
    { id: 1, result: '0x44' },
  ])
  await assert.rejects(load(address), /could not be reached/)
})
test('Optional ERC721 balance check is read only and uses the chosen block', async (t) => {
  let request
  stub(t, (_, batch) => {
    request = batch[0]
    return [{ id: 0, result: '0x' + '1'.padStart(64, '0') }]
  })
  assert.equal(await holderAt(endpoints[0], address, '0x45', undefined, examples[1].address), true)
  assert.equal(request.method, 'eth_call')
  assert.equal(request.params[1], '0x45')
  assert.ok(request.params[0].data.endsWith(address.slice(2)))
})

import { cast, guardian } from './src/cast.mjs'
import { renderMage } from './src/witch.mjs'
import { spell } from './src/scene.mjs'

test('Every family and portrait has a matching Ink sample and distinct drawing', () => {
  assert.equal(cast.length, 12)
  assert.equal(examples.length, 12)
  assert.deepEqual(
    new Set(cast.map((h) => h.family)),
    new Set([
      'Ursula',
      'Manbavaran',
      'Cavendish',
      'Holbrooke',
      'Blytonbury',
      'Hanbridge',
      'Badcock',
      'Callistis',
    ]),
  )
  const paths = new Set()
  for (const [i, h] of cast.entries()) {
    const { type, seed } = buildMage(examples[i])
    assert.equal(guardian(type, seed), h)
    const svg = renderMage(i, true, seed)
    assert.equal(svg, witch(type, true, seed))
    assert.doesNotMatch(svg, /undefined|NaN|Infinity|<script|<image/)
    assert.ok(svg.includes('<title>' + h.name + '</title>'))
    paths.add([...svg.matchAll(/<path d="([^"]+)/g)].map((a) => a[1]).join(' '))
    for (const ref of svg.matchAll(/url\(#(\w+)\)/g)) assert.ok(svg.includes('id="' + ref[1] + '"'))
  }
  assert.equal(paths.size, 12)
})
test('Every projected relic stays in front of its mage, at rest and at either pointer extreme', (t) => {
  globalThis.devicePixelRatio = 1
  t.after(() => {
    delete globalThis.devicePixelRatio
  })
  const noOp = () => {}
  const context = new Proxy(
    {
      createRadialGradient: () => ({ addColorStop: noOp }),
      createLinearGradient(x, y, u, v) {
        assert.ok(y > 160 && v > 160 && y < 1100 && v < 1100, 'invalid projection ' + [x, y, u, v])
        return { addColorStop: noOp }
      },
      lineTo(x, y) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), 'invalid projection ' + x + ',' + y)
      },
    },
    {
      get(obj, k) {
        return obj[k] ?? noOp
      },
    },
  )
  const render = spell({ clientWidth: 900, getContext: () => context })
  for (const h of cast)
    for (const t of [0, 1.6, 3.5, 5.2]) render(t, Math.sign(Math.sin(t)), Math.cos(t), 0.3, h.relic)
})
