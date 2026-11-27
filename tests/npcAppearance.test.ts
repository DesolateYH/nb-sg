import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  appearanceOf, appearanceLine, appearanceSeed, distinctappearances, stableAppearance,
} from '../shared/npc/npcAppearance'

describe('NPC 外貌描写', () => {
  it('每名 NPC 都有外貌，字段非空且确定', () => {
    for (const n of NPCS) {
      const a = appearanceOf(n.id)!
      expect(a.build.length).toBeGreaterThan(0)
      expect(a.feature.length).toBeGreaterThan(0)
      expect(a.clothing.length).toBeGreaterThan(0)
      expect(Number.isInteger(a.color)).toBe(true)
    }
  })

  it('同一 id 多次调用得到相同外貌（稳定）', () => {
    expect(stableAppearance('huolang')).toBe(true)
    expect(appearanceOf('huolang')).toEqual(appearanceOf('huolang'))
  })

  it('未知 id / 原型链键 / 非字符串给 null', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(appearanceOf(bad)).toBeNull()
      expect(appearanceLine(bad)).toBe('')
      expect(appearanceSeed(bad)).toBe(0)
    }
  })

  it('appearanceSeed 为非负整数，同 id 同值', () => {
    for (const n of NPCS) {
      const s = appearanceSeed(n.id)
      expect(Number.isInteger(s)).toBe(true)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBe(appearanceSeed(n.id))
    }
  })

  it('三名 NPC 的外貌互不相同', () => {
    expect(distinctappearances()).toBe(NPCS.length)
  })

  it('appearanceLine 含姓名与体貌，未知给空串', () => {
    const line = appearanceLine('tiejiang')
    expect(line).toContain(NPCS.find((n) => n.id === 'tiejiang')!.name)
    expect(appearanceLine('nope')).toBe('')
  })
})
