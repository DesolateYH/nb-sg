import { describe, it, expect } from 'vitest'
import { quoteOf, allQuotes, QUOTE_IDS } from '../shared/world/codexQuote'
import { MOB_TYPES } from '../shared/world/monsterFolklore'
import { ELITE_IDS } from '../shared/world/eliteLore'

describe('codexQuote — 图鉴条目的引言', () => {
  it('四种怪与六只精英都有引言', () => {
    expect(QUOTE_IDS.slice().sort()).toEqual([...MOB_TYPES, ...ELITE_IDS].sort())
    for (const id of QUOTE_IDS) expect(quoteOf(id).length).toBeGreaterThan(0)
  })

  it('allQuotes 返回全部条目，引言互不相同', () => {
    const rows = allQuotes()
    expect(rows.length).toBe(QUOTE_IDS.length)
    expect(new Set(rows.map((r) => r.quote)).size).toBe(QUOTE_IDS.length)
  })

  it('未知 id / 原型键返回空串', () => {
    expect(quoteOf('nope')).toBe('')
    expect(quoteOf('toString')).toBe('')
    expect(quoteOf(1)).toBe('')
  })
})
