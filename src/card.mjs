import { witch, themes } from './witch.mjs'
import { guardian } from './cast.mjs'
import { fmt, short, attributes } from './ink.mjs'
export const portrait = (type, seed) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(witch(type, false, seed))
export async function saveCard(s) {
  const hero = guardian(s.type, s.seed)
  const canvas = document.createElement('canvas')
  canvas.width = 1440
  canvas.height = 1800
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  const art = new Image()
  art.src = portrait(s.type, s.seed)
  await Promise.all([
    art.decode(),
    document.fonts.load('600 22px Arcane'),
    document.fonts.load('600 62px Display'),
  ])
  const bg = c.createRadialGradient(360, 320, 20, 360, 375, 500)
  ;[hero.mid, hero.deep, '#1c1339', '#0e0a21'].forEach((k, i) => bg.addColorStop(i / 3, k))
  c.fillStyle = bg
  c.fillRect(0, 0, 720, 900)
  c.lineWidth = 1.4
  c.strokeStyle = hero.light + '97'
  for (let r of [244, 255, 271]) {
    c.beginPath()
    c.arc(360, 330, r, 0, Math.PI * 2)
    c.stroke()
  }
  for (let i = 0; i < 360; i++) {
    c.fillStyle = i % 2 ? '#fff3c0' : '#efdcff'
    c.fillRect((i * 89) % 720, (i * 191) % 835, 1 + (i % 2), 1 + (i % 2))
  }
  c.drawImage(art, 41, 20, 638, 666)
  let shade = c.createLinearGradient(0, 384, 0, 614)
  shade.addColorStop(0, '#100b2100')
  shade.addColorStop(0.84, '#100b21ef')
  shade.addColorStop(1, '#100b21')
  c.fillStyle = shade
  c.fillRect(0, 384, 720, 516)
  const text = (str, x, y, font, color = '#fcf8ff') => {
    c.font = font
    c.fillStyle = color
    c.textAlign = 'center'
    c.fillText(str, x, y)
  }
  text('InkMage', 105, 70, '600 29px Display')
  text(s.rarity + '  ·  Level ' + s.level, 360, 497, '600 19px Arcane', hero.light)
  text(hero.name, 360, 555, '600 ' + (hero.name.length > 19 ? '52' : '60') + 'px Display')
  text(themes[s.type][0] + '  ·  ' + hero.spell, 360, 594, '600 18px Arcane', hero.light)
  text(short(s.address) + '   ·   ' + fmt(s.power) + ' power', 360, 634, '500 23px Body', '#eadcff')
  for (let i = 0; i < 4; i++) {
    const left = 133 + i * 151
    text(attributes[i], left, 700, '500 19px Body', '#bea9da')
    text(s.stats[i], left, 748, '600 36px Body')
  }
  text(
    (s.example ? 'Sample   ·   ' : '') + 'Ink Mainnet   ·   Block ' + fmt(s.block),
    360,
    832,
    '500 18px Body',
    '#c0b2de',
  )
  c.strokeStyle = '#e3bd84'
  c.strokeRect(21, 21, 678, 858)
  c.strokeStyle = hero.light + '77'
  c.strokeRect(28, 28, 664, 844)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw Error('Failed to create image')
  return {
    url: URL.createObjectURL(blob),
    name: 'InkMage_' + hero.firstName + '_' + s.address.slice(2, 8) + '.png',
  }
}
