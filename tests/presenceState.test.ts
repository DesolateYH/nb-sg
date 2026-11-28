import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PRESENCE_CYCLE, presenceOf, isPresent, presenceLine, presenceReason, nextPresentTick,
} from '../shared/behavior/presenceState'

describe('NPC 在场离场', () => {
  it('在场周期含到岗与离岗段', () => {
    expect(PRESENCE_CYCLE.length).toBeGreaterThan(0)
    for (const seg of PRESENCE_CYCLE) expect(seg.reason.length).toBeGreaterThan(0)
  })

  it('presenceOf 按 tick 给在场与否及缘由', () => {
    for (const p of NPC_PROFILES) {
      const s = presenceOf(p.id, 0)!
      expect(typeof s.present).toBe('boolean')
      expect(s.reason.length).toBeGreaterThan(0)
    }
  })

  it('坏 tick / 未知 NPC 退化', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(presenceOf('huolang', bad)).toEqual(presenceOf('huolang', 0))
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(presenceOf(bad, 0)).toBeNull()
      expect(isPresent(bad, 0)).toBe(false)
      expect(presenceLine(bad, 0)).toBe('')
      expect(presenceReason(bad, 0)).toBe('')
      expect(nextPresentTick(bad, 0)).toBe(0)
    }
  })

  it('isPresent 与 presenceOf 同口径', () => {
    for (const p of NPC_PROFILES) {
      for (const t of [0, 100, 1000, 5000]) {
        expect(isPresent(p.id, t)).toBe(presenceOf(p.id, t)!.present)
      }
    }
  })

  it('每位 NPC 在一个周期内既有在场也有离场', () => {
    for (const p of NPC_PROFILES) {
      const seen = new Set<boolean>()
      for (let t = 0; t < PRESENCE_CYCLE.reduce((s, x) => s + x.ticks, 0); t += 100) {
        seen.add(isPresent(p.id, t))
      }
      expect(seen.size).toBe(2)
    }
  })

  it('nextPresentTick 给出下一到场时刻', () => {
    for (const p of NPC_PROFILES) {
      const t = nextPresentTick(p.id, 0)
      expect(t).toBeGreaterThanOrEqual(0)
      expect(isPresent(p.id, t)).toBe(true)
    }
  })

  it('presenceLine 含 NPC 名与状态', () => {
    const line = presenceLine('huolang', 0)
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === 'huolang')!.name)
  })
})
