import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { RHYTHMS, rhythmOf, rhythmInterval, isQuick, rhythmLine, rhythmIds } from '../shared/behavior/npcGestureRhythm'

describe('手势节奏', () => {
  it('每人都有节奏条目', () => {
    for (const p of NPC_PROFILES) {
      const r = rhythmOf(p.id)!
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.interval).toBeGreaterThan(0)
    }
  })

  it('rhythmOf 返回副本，未知给 null', () => {
    const r = rhythmOf('huolang')!
    r.text = '污染'
    expect(rhythmOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rhythmOf(bad)).toBeNull()
      expect(rhythmInterval(bad)).toBe(0)
      expect(isQuick(bad)).toBe(false)
      expect(rhythmLine(bad)).toBe('')
    }
  })

  it('rhythmInterval 与节奏一致', () => {
    for (const p of NPC_PROFILES) expect(rhythmInterval(p.id)).toBe(rhythmOf(p.id)!.interval)
  })

  it('isQuick 只认快节奏', () => {
    const quick = NPC_PROFILES.find((p) => rhythmInterval(p.id) <= 20)!
    expect(isQuick(quick.id)).toBe(true)
    for (const p of NPC_PROFILES) {
      expect(isQuick(p.id)).toBe(rhythmInterval(p.id) <= 20)
    }
  })

  it('rhythmIds 覆盖全部，rhythmLine 含文字', () => {
    expect(rhythmIds()).toEqual(NPC_PROFILES.map((p) => p.id))
    expect(rhythmLine('huolang')).toContain(rhythmOf('huolang')!.text)
  })
})
