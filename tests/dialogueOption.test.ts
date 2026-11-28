import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  OPTIONS, optionsFor, optionById, optionText, canPick, optionKind,
} from '../shared/dialogue/dialogueOption'

const ctx = (level: number, talks: number) => ({ level, talks })

describe('NPC 对话选项', () => {
  it('每名 NPC 都有选项，字段齐全', () => {
    for (const n of NPCS) {
      expect(OPTIONS[n.id].length).toBeGreaterThan(0)
      for (const o of OPTIONS[n.id]) {
        expect(o.id.length).toBeGreaterThan(0)
        expect(o.text.length).toBeGreaterThan(0)
        expect(Number.isInteger(o.minLevel)).toBe(true)
        expect(Number.isInteger(o.minTalks)).toBe(true)
      }
    }
  })

  it('optionsFor 按等级与交谈次数过滤，返回副本', () => {
    const low = optionsFor('huolang', ctx(1, 0))
    const high = optionsFor('huolang', ctx(100, 100))
    expect(high.length).toBeGreaterThanOrEqual(low.length)
    for (const o of high) {
      expect(o.minLevel).toBeLessThanOrEqual(100)
      expect(o.minTalks).toBeLessThanOrEqual(100)
    }
    high.push({ id: '污染', text: '', kind: 'chat', minLevel: 0, minTalks: 0 })
    expect(optionsFor('huolang', ctx(100, 100)).some((o) => o.id === '污染')).toBe(false)
  })

  it('坏上下文数值退到 1 级 / 0 次', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(optionsFor('huolang', ctx(bad, bad))).toEqual(optionsFor('huolang', ctx(1, 0)))
    }
  })

  it('未知 NPC 给空数组', () => {
    expect(optionsFor('nope', ctx(100, 100))).toEqual([])
    expect(optionsFor('toString', ctx(100, 100))).toEqual([])
    expect(optionById('nope', 'trade')).toBeNull()
  })

  it('optionText 与 optionById 一致，未知给空串', () => {
    for (const n of NPCS) {
      const o = OPTIONS[n.id][0]
      expect(optionText(n.id, o.id)).toBe(o.text)
    }
    expect(optionText('nope', 'trade')).toBe('')
  })

  it('canPick 与过滤口径一致', () => {
    for (const n of NPCS) {
      const o = OPTIONS[n.id][0]
      expect(canPick(n.id, o.id, ctx(o.minLevel, o.minTalks))).toBe(true)
      expect(canPick(n.id, o.id, ctx(1, 0))).toBe(o.minLevel <= 1 && o.minTalks <= 0)
      expect(canPick('nope', o.id, ctx(100, 100))).toBe(false)
    }
  })

  it('optionKind 返回选项类别，未知给空串', () => {
    const o = OPTIONS.huolang[0]
    expect(optionKind('huolang', o.id)).toBe(o.kind)
    expect(optionKind('huolang', 'nope')).toBe('')
  })
})
