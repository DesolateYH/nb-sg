import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  EMPHASIS, emphasisOf, emphasisIndex, emphasisLine, isEmphasized, emphasisWords,
} from '../shared/dialogueview/dialogueEmphasis'

describe('对话重音', () => {
  it('每人都有重音词表', () => {
    for (const p of NPC_PROFILES) {
      expect(EMPHASIS[p.id].length).toBeGreaterThan(0)
      for (const w of EMPHASIS[p.id]) expect(w.length).toBeGreaterThan(0)
    }
  })

  it('emphasisOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(emphasisOf(bad)).toEqual([])
      expect(emphasisIndex(bad, '货')).toBe(-1)
      expect(emphasisLine(bad)).toBe('')
      expect(isEmphasized(bad, '货')).toBe(false)
      expect(emphasisWords(bad)).toEqual([])
    }
    const list = emphasisOf('huolang')
    list.push('污染')
    expect(emphasisOf('huolang')).not.toContain('污染')
  })

  it('emphasisIndex 取词在词表中的下标，未知给 -1', () => {
    const w = EMPHASIS.huolang[0]
    expect(emphasisIndex('huolang', w)).toBe(0)
    expect(emphasisIndex('huolang', 'nope')).toBe(-1)
    expect(emphasisIndex('huolang', 42)).toBe(-1)
  })

  it('isEmphasized 只认词表里的词', () => {
    for (const p of NPC_PROFILES) expect(isEmphasized(p.id, EMPHASIS[p.id][0])).toBe(true)
    expect(isEmphasized('huolang', 'nope')).toBe(false)
  })

  it('emphasisWords / emphasisLine 守门', () => {
    expect(emphasisWords('huolang')).toEqual(EMPHASIS.huolang)
    expect(emphasisLine('huolang').length).toBeGreaterThan(0)
  })
})
