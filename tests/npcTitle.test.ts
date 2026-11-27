import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  TITLE_REGISTRY, titleOf, fullTitle, npcByTitle, titleLine, titleOfUnknown,
} from '../shared/npc/npcTitle'

describe('NPC 称号体系', () => {
  it('称号名录来自 NPCS 的 title 字段', () => {
    for (const n of NPCS) {
      expect(titleOf(n.id)).toBe(n.title)
      if (n.title) expect(TITLE_REGISTRY).toContain(n.title)
    }
  })

  it('fullTitle 拼出「门派 + 头衔」的江湖称谓，未知给空串', () => {
    const p = NPC_PROFILES.find((x) => x.id === 'huolang')!
    expect(fullTitle('huolang')).toContain(p.sect)
    expect(fullTitle('huolang')).toContain(NPCS.find((n) => n.id === 'huolang')!.title)
    expect(fullTitle('nope')).toBe('')
    expect(fullTitle(42)).toBe('')
  })

  it('npcByTitle 按称号反查 NPC id，空称号与未知给空数组', () => {
    for (const n of NPCS) {
      if (!n.title) continue
      expect(npcByTitle(n.title)).toContain(n.id)
    }
    expect(npcByTitle('nope')).toEqual([])
    expect(npcByTitle('')).toEqual([])
    expect(npcByTitle('toString')).toEqual([])
  })

  it('titleLine 是「姓名，人称X」的一行，未知给空串', () => {
    const line = titleLine('tiejiang')
    expect(line.length).toBeGreaterThan(0)
    expect(titleLine('nope')).toBe('')
  })

  it('titleOfUnknown 对非字符串与原型链键为真，对有名有姓的为假', () => {
    expect(titleOfUnknown('nope')).toBe(true)
    expect(titleOfUnknown('toString')).toBe(true)
    expect(titleOfUnknown(42)).toBe(true)
    expect(titleOfUnknown('huolang')).toBe(false)
  })
})
