import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { RULES, rulesOf, ruleLine, ruleCount, isRule, ruleIds } from '../shared/jianghu/sectRule'

const sects = SECTS.map((s) => s.id)

describe('门派戒律', () => {
  it('每派都有戒律', () => {
    for (const id of sects) {
      const list = rulesOf(id)
      expect(list.length).toBeGreaterThan(0)
      for (const r of list) expect(r.text.length).toBeGreaterThan(0)
    }
  })

  it('rulesOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rulesOf(bad)).toEqual([])
      expect(ruleLine(bad)).toBe('')
      expect(ruleCount(bad)).toBe(0)
      expect(isRule(bad, 'x')).toBe(false)
    }
    const list = rulesOf(sects[0])
    list[0].text = '污染'
    expect(rulesOf(sects[0])[0].text).not.toBe('污染')
  })

  it('ruleIds 覆盖全部', () => {
    expect(ruleIds()).toEqual(sects)
  })

  it('ruleCount 与戒律数一致', () => {
    for (const id of sects) expect(ruleCount(id)).toBe(RULES[id].length)
  })

  it('isRule / ruleLine 守门', () => {
    const r = RULES[sects[0]][0]
    expect(isRule(sects[0], r.id)).toBe(true)
    expect(isRule(sects[0], 'nope')).toBe(false)
    expect(ruleLine(sects[0])).toContain(RULES[sects[0]][0].text)
  })
})
