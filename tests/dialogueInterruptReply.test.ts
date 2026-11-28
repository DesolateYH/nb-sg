import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REPLIES, replyOf, replyLine, replyHeat, isAngry, replyIds } from '../shared/dialogueview/dialogueInterruptReply'

describe('打断回应', () => {
  it('每人都有打断回应', () => {
    for (const p of NPC_PROFILES) {
      const r = replyOf(p.id)!
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.heat).toBeGreaterThanOrEqual(0)
    }
  })

  it('replyOf 返回副本，未知给 null', () => {
    const r = replyOf('huolang')!
    r.text = '污染'
    expect(replyOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(replyOf(bad)).toBeNull()
      expect(replyLine(bad)).toBe('')
      expect(replyHeat(bad)).toBe(0)
      expect(isAngry(bad)).toBe(false)
    }
  })

  it('replyIds 覆盖全部', () => {
    expect(replyIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('replyHeat / isAngry 一致', () => {
    for (const p of NPC_PROFILES) expect(replyHeat(p.id)).toBe(replyOf(p.id)!.heat)
    const angry = NPC_PROFILES.find((p) => replyHeat(p.id) >= 6)!
    expect(isAngry(angry.id)).toBe(true)
    expect(isAngry('nope')).toBe(false)
  })

  it('replyLine 含回应文字', () => {
    expect(replyLine('huolang')).toContain(replyOf('huolang')!.text)
  })
})
