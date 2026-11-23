import { describe, it, expect } from 'vitest'
import { eggRevealed, revealedEggs, eggHint, EGGS } from '../shared/world/easterEgg'
import { landmarkOf, landmarkPos } from '../shared/world/landmarks'

const posOf = (id: string) => {
  const l = landmarkOf(id)
  return l ? landmarkPos(l) : { x: 0, y: 0 }
}

describe('easterEgg — 天气/时辰/地点三重彩蛋', () => {
  it('彩蛋表非空且条件字段齐备', () => {
    expect(EGGS.length).toBeGreaterThan(0)
    for (const e of EGGS) {
      expect(e.id.length).toBeGreaterThan(0)
      expect(e.weather.length).toBeGreaterThan(0)
      expect(e.shichen.length).toBeGreaterThan(0)
      expect(e.revealText.length).toBeGreaterThan(0)
    }
  })

  it('齐条件才揭示：差一个条件都不算', () => {
    const egg = EGGS[0]
    const p = posOf(egg.landmarkId)
    const base = { x: p.x, y: p.y, weather: egg.weather, shichen: egg.shichen, seen: [] }
    expect(eggRevealed(egg.id, base)).toBe(true)
    expect(eggRevealed(egg.id, { ...base, weather: 'nope' })).toBe(false)
    expect(eggRevealed(egg.id, { ...base, shichen: 'nope' })).toBe(false)
    expect(eggRevealed(egg.id, { ...base, x: 0, y: 0 })).toBe(false)
    expect(eggRevealed(egg.id, { ...base, seen: [egg.id] })).toBe(false)
  })

  it('坏输入不抛错：非有限坐标 / 非数组 seen', () => {
    expect(eggRevealed(EGGS[0].id, { x: NaN, y: 0, weather: EGGS[0].weather, shichen: EGGS[0].shichen, seen: [] })).toBe(false)
    expect(eggRevealed(EGGS[0].id, { x: 0, y: 0, weather: EGGS[0].weather, shichen: EGGS[0].shichen, seen: null })).toBe(false)
    expect(revealedEggs({ x: NaN, y: NaN, weather: '', shichen: '', seen: null })).toEqual([])
  })

  it('提示指向未揭示彩蛋，全部揭示后为空', () => {
    expect(eggHint([]).length).toBeGreaterThan(0)
    expect(eggHint(EGGS.map((e) => e.id))).toBe('')
  })
})
