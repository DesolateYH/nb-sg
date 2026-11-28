import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  TELLERS, tellerOf, talesBy, tellerLine, isTeller, taleTellers,
} from '../shared/rumor/npcTaleTell'

describe('说书人', () => {
  it('每段故事都有说书人，都是有效 NPC', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    expect(Object.keys(TELLERS).length).toBeGreaterThan(0)
    for (const id of Object.keys(TELLERS)) expect(ids).toContain(TELLERS[id])
  })

  it('tellerOf 返回说书人，未知给空串', () => {
    const id = Object.keys(TELLERS)[0]
    expect(tellerOf(id)).toBe(TELLERS[id])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tellerOf(bad)).toBe('')
      expect(talesBy(bad)).toEqual([])
      expect(tellerLine(bad)).toBe('')
      expect(isTeller(bad)).toBe(false)
    }
  })

  it('talesBy 反查 NPC 讲的故事', () => {
    const id = Object.keys(TELLERS)[0]
    expect(talesBy(TELLERS[id])).toContain(id)
  })

  it('taleTellers 列全部说书人，isTeller 守门', () => {
    const ids = taleTellers()
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) expect(isTeller(id)).toBe(true)
    expect(isTeller('nope')).toBe(false)
  })

  it('tellerLine 含说书人名', () => {
    const id = Object.keys(TELLERS)[0]
    expect(tellerLine(id)).toContain(TELLERS[id])
  })
})
