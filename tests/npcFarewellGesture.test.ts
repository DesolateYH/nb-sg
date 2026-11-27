import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GESTURES, gestureOf, gestureLine, isBow, gestureTiers, gestureCount } from '../shared/dialogueview/npcFarewellGesture'

describe('告别动作', () => {
  it('每人都有告别动作表', () => {
    for (const p of NPC_PROFILES) {
      for (const t of gestureTiers()) expect(gestureOf(p.id, t).length).toBeGreaterThan(0)
    }
  })

  it('gestureOf 双向守门', () => {
    expect(gestureOf('huolang', gestureTiers()[0]).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gestureOf(bad, 'cold')).toBe('')
      expect(gestureLine(bad, 'cold')).toBe('')
      expect(isBow(bad, 'cold')).toBe(false)
      expect(gestureCount(bad)).toBe(0)
      expect(gestureTiers(bad)).toEqual([])
    }
    expect(gestureOf('huolang', 'nope')).toBe('')
  })

  it('gestureTiers 含冷与热', () => {
    expect(gestureTiers()).toContain('cold')
    expect(gestureTiers()).toContain('warm')
    expect(Object.keys(GESTURES).length).toBe(NPC_PROFILES.length)
  })

  it('gestureCount 与档数一致', () => {
    for (const p of NPC_PROFILES) expect(gestureCount(p.id)).toBe(gestureTiers().length)
  })

  it('isBow 只认作揖档', () => {
    expect(isBow('huolang', 'warm')).toBe(true)
    expect(isBow('huolang', 'cold')).toBe(false)
    expect(gestureLine('huolang', 'warm').length).toBeGreaterThan(0)
  })
})
