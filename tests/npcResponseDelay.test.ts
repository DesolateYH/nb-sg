import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { DELAYS, delayOf, delayLine, delayTicks, isSlowReply, delayIds } from '../shared/dialogueview/npcResponseDelay'

describe('NPC 回应延迟', () => {
  it('每人都有回应延迟', () => {
    for (const p of NPC_PROFILES) {
      const d = delayOf(p.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.ticks).toBeGreaterThanOrEqual(0)
    }
  })

  it('delayOf 返回副本，未知给 null', () => {
    const d = delayOf('huolang')!
    d.text = '污染'
    expect(delayOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(delayOf(bad)).toBeNull()
      expect(delayLine(bad)).toBe('')
      expect(delayTicks(bad)).toBe(0)
      expect(isSlowReply(bad)).toBe(false)
    }
  })

  it('delayIds 覆盖全部', () => {
    expect(delayIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('delayTicks / isSlowReply 一致', () => {
    for (const p of NPC_PROFILES) expect(delayTicks(p.id)).toBe(delayOf(p.id)!.ticks)
    const slow = NPC_PROFILES.find((p) => delayTicks(p.id) >= 30)!
    expect(isSlowReply(slow.id)).toBe(true)
    expect(isSlowReply('nope')).toBe(false)
  })

  it('delayLine 含延迟文字', () => {
    expect(delayLine('huolang')).toContain(delayOf('huolang')!.text)
  })
})
