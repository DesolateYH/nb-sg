import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  MOOD_PHASES, moodAt, moodValue, moodSwing, isCheerful, moodClockLine,
} from '../shared/behavior/moodClock'

describe('NPC 心情时钟', () => {
  it('心情时段覆盖一天且分值互异', () => {
    expect(MOOD_PHASES.length).toBeGreaterThanOrEqual(3)
    const vals = MOOD_PHASES.map((p) => p.value)
    expect(new Set(vals).size).toBe(vals.length)
  })

  it('moodAt 按 tick 落段，周期边界正确', () => {
    const day = MOOD_PHASES.reduce((s, p) => s + p.ticks, 0)
    for (const p of NPC_PROFILES) {
      expect(moodAt(p.id, 0)).toBe(MOOD_PHASES[0].id)
      expect(moodAt(p.id, day)).toBe(moodAt(p.id, 0))
    }
  })

  it('坏 tick / 未知 NPC 退化', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(moodAt('huolang', bad)).toBe(MOOD_PHASES[0].id)
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(moodAt(bad, 0)).toBe('')
      expect(moodValue(bad, 0)).toBe(0)
      expect(moodSwing(bad, 0, 1)).toBe(0)
      expect(isCheerful(bad, 0)).toBe(false)
      expect(moodClockLine(bad, 0)).toBe('')
    }
  })

  it('moodValue 是对应档的分值', () => {
    for (const p of NPC_PROFILES) {
      const id = moodAt(p.id, 0)
      expect(moodValue(p.id, 0)).toBe(MOOD_PHASES.find((x) => x.id === id)!.value)
    }
  })

  it('moodSwing 是两个时刻的差，符号正确', () => {
    for (const p of NPC_PROFILES) {
      expect(moodSwing(p.id, 0, 0)).toBe(0)
      const d = moodSwing(p.id, 0, MOOD_PHASES[0].ticks)
      expect(d).toBe(moodValue(p.id, MOOD_PHASES[0].ticks) - moodValue(p.id, 0))
    }
  })

  it('isCheerful 只认正分心情', () => {
    for (const p of NPC_PROFILES) {
      expect(isCheerful(p.id, 0)).toBe(moodValue(p.id, 0) > 0)
    }
  })

  it('moodClockLine 含心情标签', () => {
    const line = moodClockLine('huolang', 0)
    expect(line).toContain(MOOD_PHASES.find((x) => x.id === moodAt('huolang', 0))!.label)
  })
})
