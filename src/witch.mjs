import { cast, guardian } from './cast.mjs'
import { defs, star, e, rng, n, round } from './atelier.mjs'
import { first } from './mages.mjs'
import { rest } from './legends.mjs'
export { themes } from './cast.mjs'
const illustrations = [...first, ...rest]
const archive = new Map()
export function renderMage(id, animated = false, seed = 0) {
  const mage = cast[id]
  if (!archive.has(id)) {
    archive.set(id, '<defs>' + defs(mage) + '</defs>' + illustrations[id]())
  }
  // The address controls a small constellation, kept away from the face.
  const rand = rng(seed || 1)
  const stars = seed
    ? n(24, (i) => {
        const x = round(i % 2 ? rand() * 170 : 900 - rand() * 140),
          y = round(75 + rand() * 640)
        return i % 3 ? e(x, y, 2, mage.light) : star(x, y, round(7 + rand() * 11), 'glint', 4)
      })
    : ''
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="940" viewBox="0 0 900 940" stroke-linecap="round" stroke-linejoin="round" fill="none"><title>' +
    mage.name +
    '</title>' +
    archive.get(id) +
    (animated ? '<g class="stardust">' + stars + '</g>' : stars) +
    '</svg>'
  )
}
export function witch(type, animated = false, seed = 0) {
  return renderMage(guardian(type, seed).id, animated, seed)
}
