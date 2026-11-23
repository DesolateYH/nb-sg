import { describe, it, expect } from 'vitest'
import { knows, relationPath, relationText, NPC_IDS } from '../shared/world/npcRelationship'

describe('npcRelationship — NPC 关系网', () => {
  it('三名 NPC 两两认识', () => {
    expect(NPC_IDS.slice().sort()).toEqual(['huolang', 'tiejiang', 'xuanshangpai'])
    for (const a of NPC_IDS) for (const b of NPC_IDS) {
      if (a !== b) expect(knows(a, b)).toBe(true)
    }
  })

  it('关系路径含首尾，自己到自己只含自己', () => {
    expect(relationPath('huolang', 'tiejiang')).toEqual(['huolang', 'tiejiang'])
    expect(relationPath('huolang', 'huolang')).toEqual(['huolang'])
  })

  it('每对关系有说明文字，正反可不同', () => {
    expect(relationText('huolang', 'tiejiang').length).toBeGreaterThan(0)
    expect(relationText('huolang', 'tiejiang')).toBe(relationText('tiejiang', 'huolang'))
  })

  it('未知 NPC / 原型键 / 非字符串返回 false 或空', () => {
    expect(knows('nope', 'huolang')).toBe(false)
    expect(knows('toString', 'huolang')).toBe(false)
    expect(relationPath('nope', 'huolang')).toEqual([])
    expect(relationText('nope', 'huolang')).toBe('')
    expect(relationText(1, 'huolang')).toBe('')
  })
})
