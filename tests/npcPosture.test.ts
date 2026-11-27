import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { POSTURES, postureOf, postureLine, isStanding, postureCount, postureIds } from '../shared/npc/npcPosture'

describe('NPC 姿态', () => {
  it('每人都有姿态表', () => {
    for (const p of NPC_PROFILES) {
      const list = POSTURES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const s of list) expect(s.text.length).toBeGreaterThan(0)
    }
  })

  it('postureOf 按 tick 轮转，坏 tick 退首条', () => {
    for (const p of NPC_PROFILES) {
      expect(postureOf(p.id, 0)).toEqual(POSTURES[p.id][0])
      for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
        expect(postureOf(p.id, bad)).toEqual(POSTURES[p.id][0])
      }
    }
    expect(postureOf('nope', 0)).toBeNull()
    expect(postureOf('toString', 0)).toBeNull()
  })

  it('postureCount / postureIds 一致', () => {
    for (const p of NPC_PROFILES) {
      expect(postureCount(p.id)).toBe(POSTURES[p.id].length)
      expect(postureIds(p.id).length).toBe(postureCount(p.id))
    }
    expect(postureCount('nope')).toBe(0)
    expect(postureIds('nope')).toEqual([])
  })

  it('isStanding 与姿态一致', () => {
    for (const p of NPC_PROFILES) {
      const posture = postureOf(p.id, 0)!
      expect(isStanding(p.id, 0)).toBe(posture.standing)
    }
    expect(isStanding('nope', 0)).toBe(false)
  })

  it('postureLine 含姿态文字', () => {
    expect(postureLine('huolang', 0)).toContain(postureOf('huolang', 0)!.text)
    expect(postureLine('nope', 0)).toBe('')
  })
})
