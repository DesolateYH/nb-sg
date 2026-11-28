import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  HABITS, habitOf, habitSeed, habitLine, isHabit, habitCount,
} from '../shared/npc/npcHabit'

describe('NPC 习惯', () => {
  it('每人由 id 稳定派生一条习惯', () => {
    for (const n of NPCS) {
      const h = habitOf(n.id)!
      expect(h.length).toBeGreaterThan(0)
      expect(habitOf(n.id)).toBe(h)
      expect(HABITS).toContain(h)
    }
  })

  it('habitSeed 非负整数且稳定', () => {
    for (const n of NPCS) {
      const s = habitSeed(n.id)
      expect(Number.isInteger(s)).toBe(true)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBe(habitSeed(n.id))
    }
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(habitOf(bad)).toBe('')
      expect(habitSeed(bad)).toBe(0)
      expect(habitLine(bad)).toBe('')
      expect(isHabit(bad, HABITS[0])).toBe(false)
      expect(habitCount(bad)).toBe(0)
    }
  })

  it('isHabit 只认习惯名录里的句子', () => {
    expect(isHabit('huolang', habitOf('huolang')!)).toBe(true)
    expect(isHabit('huolang', 'nope')).toBe(false)
    expect(isHabit('huolang', 42)).toBe(false)
  })

  it('habitCount 是习惯名录长度', () => {
    expect(habitCount('huolang')).toBe(HABITS.length)
  })

  it('habitLine 含习惯词', () => {
    expect(habitLine('huolang')).toContain(habitOf('huolang')!)
  })
})
