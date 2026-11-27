import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { STYLES, answerStyleOf, styleLine, styleScore, isBlunt, styleIds } from '../shared/dialogueview/dialogueAnswerStyle'

describe('NPC 回答风格', () => {
  it('每人都有回答风格', () => {
    for (const p of NPC_PROFILES) {
      const s = answerStyleOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('answerStyleOf 返回副本，未知给 null', () => {
    const s = answerStyleOf('huolang')!
    s.text = '污染'
    expect(answerStyleOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(answerStyleOf(bad)).toBeNull()
      expect(styleLine(bad)).toBe('')
      expect(styleScore(bad)).toBe(0)
      expect(isBlunt(bad)).toBe(false)
    }
  })

  it('styleIds 覆盖全部', () => {
    expect(styleIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('styleScore / isBlunt 一致', () => {
    for (const p of NPC_PROFILES) expect(styleScore(p.id)).toBe(answerStyleOf(p.id)!.score)
    const blunt = NPC_PROFILES.find((p) => styleScore(p.id) >= 7)!
    expect(isBlunt(blunt.id)).toBe(true)
    expect(isBlunt('nope')).toBe(false)
  })

  it('styleLine 含风格文字', () => {
    expect(styleLine('huolang')).toContain(answerStyleOf('huolang')!.text)
  })
})
