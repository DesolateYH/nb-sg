import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FOODS, foodOf, foodLine, foodTaste, isSweetTooth, foodIds } from '../shared/social/npcFood'

describe('NPC 食物偏好', () => {
  it('每人都有食物偏好', () => {
    for (const p of NPC_PROFILES) {
      const f = foodOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.taste.length).toBeGreaterThan(0)
    }
  })

  it('foodOf 返回副本，未知给 null', () => {
    const f = foodOf('huolang')!
    f.text = '污染'
    expect(foodOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(foodOf(bad)).toBeNull()
      expect(foodLine(bad)).toBe('')
      expect(foodTaste(bad)).toBe('')
      expect(isSweetTooth(bad)).toBe(false)
    }
  })

  it('foodIds 覆盖全部', () => {
    expect(foodIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('foodTaste / isSweetTooth 一致', () => {
    for (const p of NPC_PROFILES) expect(foodTaste(p.id)).toBe(foodOf(p.id)!.taste)
    const sweet = NPC_PROFILES.find((p) => foodTaste(p.id) === 'sweet')!
    expect(isSweetTooth(sweet.id)).toBe(true)
    expect(isSweetTooth('nope')).toBe(false)
  })

  it('foodLine 含食物文字', () => {
    expect(foodLine('huolang')).toContain(foodOf('huolang')!.text)
  })
})
