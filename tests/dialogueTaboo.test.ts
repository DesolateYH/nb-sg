import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  TABOOS, isTaboo, tabooResponse, tabooCount, withoutTaboos, tabooHint,
} from '../shared/dialogue/dialogueTaboo'

describe('NPC 忌讳话题', () => {
  it('每名 NPC 都有忌讳话题与回应', () => {
    for (const n of NPCS) {
      expect(TABOOS[n.id].length).toBeGreaterThan(0)
      for (const t of TABOOS[n.id]) {
        expect(t.id.length).toBeGreaterThan(0)
        expect(t.response.length).toBeGreaterThan(0)
      }
    }
  })

  it('isTaboo 只认该 NPC 的忌讳，未知为假', () => {
    for (const n of NPCS) {
      expect(isTaboo(n.id, TABOOS[n.id][0].id)).toBe(true)
      expect(isTaboo(n.id, 'not-taboo')).toBe(false)
    }
    expect(isTaboo('nope', 'x')).toBe(false)
    expect(isTaboo('toString', 'x')).toBe(false)
    expect(isTaboo('huolang', 42)).toBe(false)
  })

  it('tabooResponse 给出被触怒的回应，未知给空串', () => {
    const t = TABOOS.huolang[0]
    expect(tabooResponse('huolang', t.id)).toBe(t.response)
    expect(tabooResponse('huolang', 'not-taboo')).toBe('')
    expect(tabooResponse('nope', t.id)).toBe('')
  })

  it('tabooCount 与名录长度一致', () => {
    for (const n of NPCS) expect(tabooCount(n.id)).toBe(TABOOS[n.id].length)
    expect(tabooCount('nope')).toBe(0)
  })

  it('withoutTaboos 从话题列表里剔除忌讳，返回新数组', () => {
    const topics = [TABOOS.huolang[0].id, 'safe', TABOOS.huolang[1].id]
    const out = withoutTaboos('huolang', topics)
    expect(out).toEqual(['safe'])
    expect(topics).toHaveLength(3)
    expect(withoutTaboos('nope', topics)).toEqual(topics)
  })

  it('tabooHint 给出规避提示，未知给空串', () => {
    expect(tabooHint('huolang').length).toBeGreaterThan(0)
    expect(tabooHint('nope')).toBe('')
  })
})
