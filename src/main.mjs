import { gsap } from 'gsap'
import { guardian, cast } from './cast.mjs'
import { renderMage, themes } from './witch.mjs'
import { spell, sky } from './scene.mjs'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const shapes = {
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  mute: 'M11 5 6 9H3v6h3l5 4z M16 9l6 6m0-6-6 6',
  volume: 'M11 5 6 9H3v6h3l5 4z M15 9q3 3 0 6 M18 5q7 7 0 14',
  left: 'm14 6-6 6 6 6',
  right: 'm10 6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M6 6l12 12M18 6 6 18',
  wallet:
    'M20 8V7q0-2-2-2H5Q2 5 2 8v10q0 2 2 2h15q2 0 2-2V9H5Q2 9 2 7 M20 12h-5q-3 2 0 4h5 M6 5l10-3 1 3',
  paste: 'M8 5H6Q4 5 4 7v12q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2 M8 7V4q0-1 1-1h6q1 0 1 1v3z M8 12h8M8 16h6',
  shield: 'M12 2Q8 5 4 5v7q0 6 8 10 8-4 8-10V5q-4 0-8-3ZM9 12l2 2 4-5',
  wand: 'M3 18 15 6l3 3L6 21H3ZM12 9l3 3M6 2v6M3 5h6M18 14v6M15 17h6M20 2v3M18.5 3.5h3',
  dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3z M7.5 7.5h.5 M16 7.5h.5 M12 12h.5 M7.5 16.5h.5 M16 16.5h.5',
  download: 'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',
  share: 'M3 4h5l13 16h-5zM3 20l7.5-8M14 10l6-6',
}
function icon(key, size = 20) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    shapes[key] +
    '"/></svg>'
  )
}
all('[data-icon]').forEach(
  (el) => (el.innerHTML = icon(el.dataset.icon, el.dataset.icon === 'wallet' ? 22 : 20)),
)
let current = 0,
  px = 0,
  py = 0,
  flashStart = -5000,
  reduced = matchMedia('(prefers-reduced-motion: reduce)')
const draw = spell($('#spell'))
const titleFor = (s) => guardian(s.type, s.seed).name
const themeFor = (h) =>
  '--light:' + h.light + ';--tone:' + h.mid + ';--ink:' + h.deep + ';--hue:' + h.hue + 'deg'
function showClass(index, seed = 0) {
  current = (index + cast.length) % cast.length
  const h = cast[current]
  $('#heroName').textContent = h.name
  $('#className').textContent = themes[h.type][0]
  $('#world').style.cssText = themeFor(h)
  $('#world').toggleAttribute('data-bright', [2, 5, 8, 10, 11].includes(h.id))
  $('#identity').title = h.spell + ' · Browse all characters'
  $('#doll').innerHTML = renderMage(h.id, true, seed)
  const hero = $('#doll > svg')
  if (!reduced.matches) {
    gsap.killTweensOf('#spell')
    gsap.fromTo(
      hero,
      { opacity: 0.18, scale: 0.94 },
      { opacity: 1, scale: 1, duration: 0.53, ease: 'power2.out', clearProps: 'opacity,transform' },
    )
    gsap.fromTo(
      '#spell',
      { opacity: 0.1, scale: 0.68 },
      { opacity: 1, scale: 1, duration: 0.65, ease: 'back.out(1.35)', clearProps: 'opacity,transform' },
    )
  }
  draw(reduced.matches ? 0 : performance.now() / 1000, px, py, 0, h.relic)
}
function browse(index) {
  if (busy || mage) return
  showClass(index)
  chime()
}
function seal() {
  let glyphs = '',
    n = 60
  for (let i = 0; i < n; i++)
    glyphs +=
      '<g transform="rotate(' +
      (i * 360) / n +
      ' 400 400)"><path d="M400 0V9 M395 17V31L405 18V30L396 25M402 41V48" transform="translate(0 3)"/>' +
      (i % 5 ? '' : '<path d="M395 58L400 48L405 58L400 68Z"/>') +
      '</g>'
  return (
    '<svg viewBox="0 0 800 800" fill="none" stroke="#d3b6ff" stroke-width="1.5">' +
    [399, 389, 360, 353, 339, 266].map((r) => '<circle cx="400" cy="400" r="' + r + '"/>').join('') +
    glyphs +
    '<path d="M400 62L692 569H108ZM400 738L108 231H692Z"/></svg>'
  )
}
$('#halo').innerHTML = seal()
showClass(0)

let last = 0
function animate(now) {
  if (!document.hidden && !$('#panel').open && (now - last > 32 || last === 0)) {
    last = now
    const phase = Math.max(0, Math.min((now - flashStart) / 1200, 1))
    draw(reduced.matches ? 0 : now / 1000, px, py, Math.sin(phase * Math.PI), cast[current].relic)
  }
  if (!reduced.matches) requestAnimationFrame(animate)
}
function resize() {
  document.getElementById('address').placeholder =
    innerWidth < 410 || (innerWidth > 760 && innerWidth < 1000)
      ? 'Wallet address (0x...)'
      : 'Enter your wallet address (0x...)'
  sky($('#sky'))
  if (reduced.matches) draw(0, 0, 0, 0, cast[current].relic)
}
new ResizeObserver(resize).observe($('#world'))
resize()
animate(0)
reduced.addEventListener('change', () => {
  if (!reduced.matches) animate(0)
  else draw(0, 0, 0, 0, cast[current].relic)
})
window.addEventListener('pointermove', (e) => {
  if (reduced.matches || e.pointerType !== 'mouse') return
  px = (e.clientX / innerWidth) * 2 - 1
  py = 1 - (e.clientY / innerHeight) * 2
  $('#doll').style.setProperty('--x', px * 6 + 'px')
  $('#doll').style.setProperty('--y', -py * 4 + 'px')
  $('#doll').style.setProperty('--yaw', px * 4 + 'deg')
  $('#doll').style.setProperty('--pitch', py * 2.5 + 'deg')
  $('#halo').style.translate = -px * 7 + 'px ' + py * 5 + 'px'
})
$('#prev').onclick = () => browse(current - 1)
$('#next').onclick = () => browse(current + 1)

import {
  clean,
  load,
  valid,
  examples,
  buildMage,
  reasons,
  duel,
  attributes,
  fmt,
  short,
  spans,
} from './ink.mjs'
import { saveCard, portrait } from './card.mjs'
const panel = $('#panel'),
  content = $('#content'),
  form = $('#summon'),
  address = $('#address'),
  error = $('#error')
let mage = null,
  duelIndex = 0,
  toastTimer,
  sound = false,
  ctx = null,
  busy = false,
  history = []
try {
  history = JSON.parse(localStorage.getItem('inkMages') || '[]')
    .filter(valid)
    .filter((s) => !s.example)
    .slice(0, 50)
} catch {}
function remember(s) {
  if (s.example) return
  history = [s, ...history.filter((t) => t.address !== s.address)].slice(0, 50)
  try {
    localStorage.setItem('inkMages', JSON.stringify(history))
  } catch {}
}
function toast(msg) {
  $('#toast').textContent = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3200)
}
// A single synthesised glass impact, enabled only on request.
function chime() {
  if (!sound || !ctx) return
  const now = ctx.currentTime
  for (let ratio of [1, 2.73, 4.1]) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.frequency.value = 620 * ratio
    gain.gain.setValueAtTime(0.035 / ratio, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1 / Math.sqrt(ratio))
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(now + 1.2)
  }
}
$('#sound').onclick = async () => {
  try {
    if (!ctx) ctx = new AudioContext()
    await ctx.resume()
    sound = !sound
    chime()
    let b = $('#sound')
    b.setAttribute('aria-pressed', sound)
    b.title = sound ? 'Mute sound' : 'Enable sound'
    b.setAttribute('aria-label', b.title)
    b.innerHTML = icon(sound ? 'volume' : 'mute')
  } catch {
    toast('Sound is unavailable in this browser.')
  }
}
function menu(open) {
  $('#nav').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', open)
  $('#menu').innerHTML = icon(open ? 'close' : 'menu')
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('header') && $('#nav').classList.contains('open')) menu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false)
})
function modal(title, html) {
  $('#panelTitle').textContent = title
  content.innerHTML = html
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
$('#close').onclick = () => panel.close()
panel.addEventListener('close', () => {
  if (!panel.open) content.replaceChildren()
})
panel.addEventListener('click', (e) => {
  if (e.target === panel) {
    const b = panel.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      panel.close()
  }
})
function reset() {
  if (busy) return
  const next = mage?.example ? (current + 1) % cast.length : 0
  mage = null
  $('#intro').hidden = false
  $('#result').hidden = true
  $('#carousel').hidden = false
  error.textContent = ''
  address.value = ''
  showClass(next)
  window.scrollTo(0, 0)
}
function display(snapshot) {
  mage = buildMage(snapshot)
  const s = mage,
    cls = themes[s.type][0]
  const hero = guardian(s.type, s.seed)
  showClass(hero.id, s.seed)
  $('#intro').hidden = true
  $('#result').hidden = false
  $('#carousel').hidden = true
  flashStart = performance.now()
  chime()
  const text =
    (s.example ? 'I tried an InkMage sample. It’s a level ' : 'My InkMage is a level ') +
    s.level +
    ' ' +
    cls +
    ' named ' +
    hero.name +
    ' with ' +
    fmt(s.power) +
    ' power. What magic is hiding in your Ink wallet?'
  const intent =
    'https://twitter.com/intent/tweet?text=' +
    encodeURIComponent(
      text + (/^https:$/.test(location.protocol) ? ' ' + location.origin + location.pathname : ''),
    )
  const activity = s.counts[0]
    ? reasons[s.type]
    : 'No outgoing activity found. Your mage starts at level one.'
  $('#result').innerHTML =
    `<div class="row"><span class="tag">${s.rarity}</span><span class="eyebrow">Level ${s.level}</span>${s.wizart ? '<span class="tag">Wizarts holder</span>' : ''}</div>
 <h2 tabindex="-1">${hero.firstName} <span>${hero.family}</span></h2><div class="signature">${cls} · ${hero.spell}</div>
 <div class="row"><a class="address" href="https://explorer.inkonchain.com/address/${s.address}" target="_blank" rel="noopener noreferrer">${short(s.address)}</a><b>${fmt(s.power)} power</b></div>
 <p class="description">${activity}</p>
 <div class="stats">${s.stats.map((n, i) => `<div><div class="attr"><span>${attributes[i]}</span><strong>${n}</strong></div><div class="track"><span style="width:${n}%"></span></div></div>`).join('')}</div>
 <p class="info">${s.example ? 'Sample snapshot' : 'Ink Mainnet'} · Block ${fmt(s.block)}<br>Wallet nonce ${fmt(s.counts[0])} · Recent increase ${fmt(s.counts[0] - s.counts[1])}</p>
 <div class="actions"><button id="save" class="primary">${icon('download', 18)}Save card</button><a href="${intent}" rel="noopener noreferrer" class="secondary" target="_blank">${icon('share', 18)}Share on X</a></div>
 <div class="row"><button class="back" id="again">Summon another</button><button id="fight" class="back">Enter arena</button><button id="details" class="back">View data</button></div>`
  $('#again').onclick = reset
  $('#fight').onclick = arena
  $('#save').onclick = async (e) => {
    let btn = e.currentTarget
    btn.disabled = true
    try {
      const card = await saveCard(s)
      modal(
        'Mage card',
        '<img id="cardPreview" alt="Your InkMage character and stats"><a id="getCard" class="primary">' +
          icon('download') +
          'Download PNG</a><p class="info" style="text-align:center">1440 × 1800 pixels · On mobile, hold the image to save it.</p>',
      )
      const link = $('#getCard')
      $('#cardPreview').src = link.href = card.url
      link.download = card.name
      panel.addEventListener('close', () => URL.revokeObjectURL(card.url), { once: true })
    } catch {
      toast('Could not export this card. Try a different browser.')
    } finally {
      btn.disabled = false
    }
  }
  $('#details').onclick = () =>
    modal(
      'Ink activity',
      `<p>${s.example ? 'Sample saved on' : 'Data as of'} ${new Date(s.stamp * 1000).toUTCString()}.</p><p class="info">${s.address}</p><h3>Wallet nonce</h3>${s.counts.map((n, i) => `<div class="entry"><span>Block ${fmt(s.block - spans[i])}</span><b>${fmt(n)}</b></div>`).join('')}<p class="info">The nonce usually counts outgoing transactions. Other account operations can increase it. Each checkpoint uses a block number.</p><a class="secondary" href="https://explorer.inkonchain.com/address/${s.address}" rel="noopener noreferrer" target="_blank">Open Ink explorer</a>`,
    )
  window.scrollTo(0, 0)
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
async function summon(sample) {
  if (busy) return
  error.textContent = ''
  try {
    if (!sample) clean(address.value)
    busy = true
    $('#world').classList.add('busy')
    $('main').inert = $('header').inert = $('footer').inert = true
    $('.casting b').textContent = sample ? 'Summoning a sample mage' : 'Reading Ink activity'
    const [data] = await Promise.all([sample || load(address.value), sleep(reduced.matches ? 0 : 800)])
    remember(data)
    display(data)
  } catch (e) {
    error.textContent = e.message
  } finally {
    busy = false
    $('#world').classList.remove('busy')
    $('main').inert = $('header').inert = $('footer').inert = false
    if (error.textContent) address.focus()
    else $('#result h2')?.focus({ preventScroll: true })
  }
}
form.onsubmit = (e) => {
  e.preventDefault()
  summon()
}
address.oninput = () => (error.textContent = '')
$('#sample').onclick = () => summon(examples[current])
$('#paste').onclick = async () => {
  address.focus()
  try {
    const text = await navigator.clipboard.readText()
    address.value = clean(text)
    error.textContent = ''
  } catch {
    error.textContent = 'Paste a public wallet address directly into the field.'
  }
}
$('#network').onclick = () =>
  modal(
    'Ink Mainnet',
    `<p>InkMage reads public account activity on Ink. It never asks for a signature, key, or wallet connection.</p><div class="entry"><span>Chain ID</span><b>57073</b></div><div class="entry"><span>Network</span><b>Ink Mainnet</b></div><p class="info">Live lookups send the public address to Ink RPC providers. Sample wallets work offline. This project is independent of Ink and Wizarts.</p><a class="secondary" href="https://explorer.inkonchain.com" rel="noopener noreferrer" target="_blank">Open Ink explorer</a>`,
  )
function gallery() {
  const cards = cast
    .map(
      (h) =>
        `<button class="tile" style="${themeFor(h)}" data-id="${h.id}" aria-pressed="${h.id === current}" title="Preview ${h.name} · ${h.spell}">
  <img src="${'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderMage(h.id))}" alt="" draggable="false">
  <span class="caption"><strong>${h.firstName} <span>${h.family}</span></strong><small>${themes[h.type][0]}</small></span></button>`,
    )
    .join('')
  modal(
    'Characters',
    '<p class="galleryhint">Pick a character to preview their magic. Your Ink activity decides your class.</p><div class="gallery">' +
      cards +
      '</div>',
  )
  if (!reduced.matches)
    gsap.from('.tile', {
      opacity: 0,
      y: 12,
      duration: 0.24,
      stagger: 0.024,
      clearProps: 'opacity,transform',
    })
  all('.tile').forEach(
    (el) =>
      (el.onclick = () => {
        panel.close()
        if (mage) {
          mage = null
          $('#intro').hidden = false
          $('#result').hidden = true
          $('#carousel').hidden = false
        }
        browse(+el.dataset.id)
        window.scrollTo(0, 0)
        $('#identity').focus({ preventScroll: true })
      }),
  )
}
document.addEventListener('keydown', (event) => {
  if (
    panel.open ||
    busy ||
    mage ||
    event.target.closest('input,textarea') ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    browse(current + (event.key === 'ArrowRight' ? 1 : -1))
  }
})
function guide() {
  modal(
    'Grimoire',
    `<p>Enter a regular Ink wallet address to summon its character. Choose a character in Characters, then try a sample wallet to see the matching profile offline.</p>
 <h3>What shapes a mage?</h3>
 <p>The app compares an account’s nonce at the current block and at three earlier checkpoints, 604,800, 2,592,000 and 15,552,000 blocks back. This measures changes in outgoing activity. It does not measure wealth or prove ownership.</p>
 <h3>The six classes</h3>
 <p>The first matching class wins. Your address selects one of its two guardians. The same address keeps its guardian while its class stays the same. Swipe the illustration or use the arrow keys to preview them.</p>
 ${['Activity before the oldest checkpoint plus a recent return.', 'At least 100 new increments in the latest window, matching or exceeding all previous activity.', 'Older activity with a quiet latest window.', 'Activity by the latest checkpoint that started after the middle checkpoint.', 'Activity between the oldest and middle checkpoints.', 'All remaining wallets, including new arrivals.'].map((t, i) => `<div class="entry"><div class="pair"><img width="46" alt="" src="${portrait(i)}"><img width="46" alt="" src="${portrait(i, 256)}"></div><div><b>${themes[i][0]}</b><small>${cast[i].name} and ${cast[i + 6].name}</small><p class="info">${t}</p></div></div>`).join('')}
 <h3>Level and rarity</h3><p>Total activity raises your level on a logarithmic scale. Each active historical checkpoint adds five levels, up to level 100. Rare starts at 24, Epic at 45, Legendary at 65 and Mythic at 85.</p>
 <h3>Power and duels</h3><p>Recent activity favors attack. Older activity boosts defense. Insight and stamina reward activity across multiple periods. Your address adds a small fixed variation to each stat. Power is the sum of all four stats multiplied by 25.</p>
 <h3>Privacy</h3><p>Up to 50 live results are saved in this browser. Remove them in Leaderboard. Sample snapshots are stored with the app. Cards and battles have no monetary value.</p>`,
  )
}
function ranking(example = !history.length) {
  const list = (example ? examples : history).map(buildMage).sort((a, b) => b.power - a.power)
  modal(
    'Leaderboard',
    `<p>${example ? 'Twelve public wallets compared at the same Ink block.' : 'Recent mages saved in this browser, ranked by power.'}</p>
 <div class="tabs"><button id="myrank" aria-pressed="${!example}">This device</button><button id="demos" aria-pressed="${example}">Samples</button></div>
 ${list.map((s, i) => `<button class="entry ranked"><span>${i + 1}</span><img width="44" height="46" alt="" src="${portrait(s.type, s.seed)}"><div><b>${titleFor(s)}</b><small>${themes[s.type][0]} · ${short(s.address)}</small></div><b>${fmt(s.power)}</b></button>`).join('') || '<p class="info">Summon a wallet to add your first entry.</p>'}
 ${!example && list.length ? '<button class="back" id="clear">Clear saved mages</button>' : ''}`,
  )
  $('#myrank').onclick = () => ranking(false)
  $('#demos').onclick = () => ranking(true)
  if ($('#clear'))
    $('#clear').onclick = () => {
      $('#clear').textContent = 'Confirm removal'
      $('#clear').onclick = () => {
        history = []
        try {
          localStorage.removeItem('inkMages')
        } catch {}
        ranking(false)
      }
    }
  all('.ranked').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        panel.close()
        display(list[i])
      }),
  )
}
function arena() {
  modal(
    'Mage Arena',
    `<p>Compare two wallets in four rounds. Each stronger stat wins a round. Total power breaks a tie.</p>
 <form id="battle">
 ${[1, 2].map((n) => `<label class="input">${icon('wallet')}<input aria-label="Wallet ${n}" id="fighter${n}" placeholder="Wallet ${n} address" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="120"></label>`).join('')}
 <div id="battleError" role="alert" class="error"></div>
 <button type="submit" class="primary">Start duel</button>
 <button class="sample" type="button" id="exampleBattle">${icon('dice')}Try a sample duel</button></form>`,
  )
  if (mage) $('#fighter1').value = mage.address
  const target = $('#battle')
  $('#exampleBattle').onclick = () => {
    const first = duelIndex++ % examples.length
    match(examples[first], examples[(first + 2) % examples.length])
  }
  target.onsubmit = async (e) => {
    e.preventDefault()
    const msg = $('#battleError'),
      btn = $('#battle .primary')
    msg.textContent = ''
    try {
      const a = clean($('#fighter1').value),
        b = clean($('#fighter2').value)
      if (a === b) throw Error('Choose two different wallets.')
      btn.disabled = true
      $('#exampleBattle').disabled = true
      btn.textContent = 'Reading Ink activity'
      const data = await Promise.all([load(a), load(b)])
      if (!panel.open || !target.isConnected) return
      data.forEach(remember)
      match(...data)
    } catch (err) {
      msg.textContent = err.message
    } finally {
      btn.disabled = false
      if (target.isConnected) $('#exampleBattle').disabled = false
      btn.textContent = 'Start duel'
    }
  }
}
function match(left, right) {
  const a = buildMage(left),
    b = buildMage(right),
    { winner, rounds, scores } = duel(a, b)
  const win = winner > 0 ? a : b
  const winnerName =
    titleFor(a) === titleFor(b) ? short(win.address) : guardian(win.type, win.seed).firstName
  modal(
    winner ? winnerName + ' wins' : 'Draw',
    `<p>${left.example ? 'Sample duel' : 'Duel result'} · ${scores[0]} to ${scores[1]}${scores[0] === scores[1] && winner ? ' · Decided by power' : ''}</p>
 <div class="duel">${[a, b].map((s) => `<div class="${winner && s === win ? 'victor' : ''}" style="${themeFor(guardian(s.type, s.seed))}"><img src="${portrait(s.type, s.seed)}" alt=""><strong>${titleFor(s)}</strong><small>${themes[s.type][0]}</small><small>${short(s.address)}</small><b>${fmt(s.power)}</b></div>`).join('')}</div>
 ${rounds.map((d, i) => `<div class="entry" style="justify-content:space-between"><strong style="color:${d > 0 ? '#efcb82' : 'inherit'}">${a.stats[i]}</strong>${attributes[i]}<strong style="color:${d < 0 ? '#efcb82' : 'inherit'}">${b.stats[i]}</strong></div>`).join('')}
 <button id="more" class="primary">New duel</button>`,
  )
  if (!reduced.matches) {
    const duelAnim = gsap
      .timeline()
      .from('.duel > div', { scale: 0.75, opacity: 0, duration: 0.35, ease: 'back.out(1.3)' })
      .from('#content .entry', { opacity: 0, y: 10, duration: 0.18, stagger: 0.14 })
    if (winner) duelAnim.from('.victor', { scale: 0.96, repeat: 1, yoyo: true, duration: 0.17 })
  }
  $('#more').onclick = arena
  chime()
}
all('[data-go]').forEach(
  (el) =>
    (el.onclick = () => {
      menu(false)
      const view = el.dataset.go
      if (view === 'gallery') gallery()
      if (view === 'rank') ranking()
      if (view === 'guide') guide()
      if (view === 'arena') arena()
      if (view === 'summon') reset()
    }),
)

let touchStart = null
$('#stage').addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && !busy) touchStart = [e.clientX, e.clientY]
})
$('#stage').addEventListener('pointercancel', () => {
  touchStart = null
})
$('#stage').addEventListener('pointerup', (e) => {
  if (touchStart && !mage) {
    const dx = e.clientX - touchStart[0],
      dy = e.clientY - touchStart[1]
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) browse(current + (dx < 0 ? 1 : -1))
  }
  touchStart = null
})
