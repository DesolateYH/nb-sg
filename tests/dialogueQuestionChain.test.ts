import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { CHAINS, chainStepOf, chainText, chainDepth, isDeepQuestion, chainIds } from '../shared/dialogueview/dialogueQuestionChain'

describe('NPC 追问链', () => {
  it('每人都有追问链', () => {
    for (const p of NPC_PROFILES) {
      const list = CHAINS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const s of list) expect(s.text.length).toBeGreaterThan(0)
    }
  })

  it('chainStepOf 返回副本，越界给 null', () => {
    const s = chainStepOf('huolang', 0)!
    const copy = { ...s }
    copy.text = '污染'
    expect(chainStepOf('huolang', 0)!.text).not.toBe('污染')
    for (const bad of [-1, 2, 1.5, NaN, Infinity] as any[]) {
      expect(chainStepOf('huolang', bad)).toBeNull()
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(chainStepOf(bad, 0)).toBeNull()
      expect(chainText(bad)).toBe('')
      expect(chainDepth(bad)).toBe(0)
      expect(isDeepQuestion(bad, 0)).toBe(false)
    }
  })

  it('chainIds 覆盖全部', () => {
    expect(chainIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('chainDepth / isDeepQuestion 一致', () => {
    for (const p of NPC_PROFILES) expect(chainDepth(p.id)).toBe(CHAINS[p.id].length)
    const deep = NPC_PROFILES.find((p) => chainDepth(p.id) >= 2)!
    expect(isDeepQuestion(deep.id, 1)).toBe(true)
    expect(isDeepQuestion(deep.id, 0)).toBe(false)
  })

  it('chainText 含问题文字', () => {
    expect(chainText('huolang')).toContain(CHAINS.huolang[0].text)
  })
})
