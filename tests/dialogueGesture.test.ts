import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  GESTURES, gestureOf, gestureLine, gestureIntensity, gestureCount, gestureIds,
} from '../shared/dialogueview/dialogueGesture'

describe('对话手势', () => {
  it('每人都有手势条目', () => {
    for (const p of NPC_PROFILES) {
      expect(GESTURES[p.id].length).toBeGreaterThan(0)
      for (const g of GESTURES[p.id]) {
        expect(g.text.length).toBeGreaterThan(0)
        expect(g.intensity).toBeGreaterThan(0)
      }
    }
  })

  it('gestureOf 按 tick 取，坏 tick 退首条', () => {
    for (const p of NPC_PROFILES) {
      expect(gestureOf(p.id, 0)).toEqual(GESTURES[p.id][0])
      for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
        expect(gestureOf(p.id, bad)).toEqual(GESTURES[p.id][0])
      }
    }
    expect(gestureOf('nope', 0)).toBeNull()
    expect(gestureOf('toString', 0)).toBeNull()
  })

  it('gestureIntensity 与手势一致，未知给 0', () => {
    for (const p of NPC_PROFILES) {
      expect(gestureIntensity(p.id, 0)).toBe(GESTURES[p.id][0].intensity)
    }
    expect(gestureIntensity('nope', 0)).toBe(0)
  })

  it('gestureCount / gestureIds 守门', () => {
    for (const p of NPC_PROFILES) {
      expect(gestureCount(p.id)).toBe(GESTURES[p.id].length)
      expect(gestureIds(p.id)).toContain(GESTURES[p.id][0].id)
    }
    expect(gestureCount('nope')).toBe(0)
    expect(gestureIds('nope')).toEqual([])
  })

  it('gestureLine 含手势文字', () => {
    expect(gestureLine('huolang', 0)).toContain(GESTURES.huolang[0].text)
    expect(gestureLine('nope', 0)).toBe('')
  })
})
