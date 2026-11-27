import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  CROWD_LEVELS, crowdOf, crowdText, isCrowded, crowdScore, crowdLine,
} from '../shared/behavior/crowdDensity'

describe('热闹程度', () => {
  it('热闹档含冷清到拥挤', () => {
    expect(CROWD_LEVELS.length).toBeGreaterThanOrEqual(3)
    for (const c of CROWD_LEVELS) expect(c.label.length).toBeGreaterThan(0)
  })

  it('crowdOf 按 tick 落档', () => {
    for (const p of NPC_PROFILES) {
      expect(CROWD_LEVELS.some((c) => c.id === crowdOf(p.id, 0))).toBe(true)
    }
  })

  it('坏 tick / 未知 NPC 退化', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(crowdOf('huolang', bad)).toBe(crowdOf('huolang', 0))
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(crowdOf(bad, 0)).toBe('')
      expect(crowdText(bad, 0)).toBe('')
      expect(isCrowded(bad, 0)).toBe(false)
      expect(crowdScore(bad, 0)).toBe(0)
      expect(crowdLine(bad, 0)).toBe('')
    }
  })

  it('isCrowded 只认拥挤档', () => {
    for (const p of NPC_PROFILES) {
      expect(isCrowded(p.id, 0)).toBe(crowdOf(p.id, 0) === 'packed')
    }
  })

  it('crowdScore 整数非负且与档一致', () => {
    for (const p of NPC_PROFILES) {
      const id = crowdOf(p.id, 0)
      expect(crowdScore(p.id, 0)).toBe(CROWD_LEVELS.find((c) => c.id === id)!.score)
    }
  })

  it('crowdText / crowdLine 非空', () => {
    for (const p of NPC_PROFILES) {
      expect(crowdText(p.id, 0).length).toBeGreaterThan(0)
      expect(crowdLine(p.id, 0)).toContain(CROWD_LEVELS.find((c) => c.id === crowdOf(p.id, 0))!.label)
    }
  })
})
