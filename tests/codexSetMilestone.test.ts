import { describe, it, expect } from 'vitest'
import { CODEX_SETS } from '../shared/codexSetBonus'
import { ITEMS } from '../shared/items'
import { emptyStats } from '../shared/stats'
import { setMilestoneLines, nextSetTarget } from '../shared/codexSetMilestone'
import type { CodexInput } from '../shared/codexProgress'

const base = (inventory: CodexInput['inventory'] = []): CodexInput => ({
  level: 1, stats: emptyStats(), inventory, equipped: {} as CodexInput['equipped'], visited: [],
})
const slot = (itemId: string) => ({ itemId, count: 1 }) as unknown as CodexInput['inventory'][number]
const nameOf = (id: string) => (ITEMS as Record<string, { name: string }>)[id].name

describe('codexSetMilestone.setMilestoneLines', () => {
  it('one line per set, missing items named in set order', () => {
    const lines = setMilestoneLines(base())
    expect(lines).toHaveLength(CODEX_SETS.length)
    const chuhang = CODEX_SETS[0]
    expect(lines[0].setId).toBe(chuhang.id)
    expect(lines[0].text).toBe(
      `${chuhang.name}：0/${chuhang.items.length}，差「${chuhang.items.map(nameOf).join('、')}」`,
    )
  })

  it('partial set names only the missing item', () => {
    const lines = setMilestoneLines(base([slot('tiejian')]))
    expect(lines[0].owned).toBe(1)
    expect(lines[0].complete).toBe(false)
    expect(lines[0].text).toBe(`初行布衣：1/2，差「${nameOf('bujia')}」`)
  })

  it('complete set reads as collected', () => {
    const lines = setMilestoneLines(base([slot('tiejian'), slot('bujia')]))
    expect(lines[0].complete).toBe(true)
    expect(lines[0].text).toBe('初行布衣：已集齐')
  })

  it('counts items worn on the body as owned', () => {
    const v = { ...base(), equipped: { weapon: 'tiejian', armor: 'bujia' } } as unknown as CodexInput
    expect(setMilestoneLines(v)[0].complete).toBe(true)
  })

  it('bad input degrades to all-zero lines without throwing', () => {
    for (const bad of [null, undefined, 7, {}]) {
      const lines = setMilestoneLines(bad as never)
      expect(lines).toHaveLength(CODEX_SETS.length)
      for (const l of lines) {
        expect(l.owned).toBe(0)
        expect(l.text).not.toMatch(/NaN|undefined/)
      }
    }
  })
})

describe('codexSetMilestone.nextSetTarget', () => {
  it('points at the incomplete set with the most items already owned', () => {
    const t = nextSetTarget(base([slot('tiejian')]))
    expect(t).not.toBeNull()
    expect(t!.setId).toBe('chuhang')
    expect(t!.missing).toEqual([nameOf('bujia')])
  })

  it('returns null once every set is collected', () => {
    const all = [...new Set(CODEX_SETS.flatMap((s) => s.items))].map(slot)
    expect(nextSetTarget(base(all))).toBeNull()
  })

  it('bad input returns a usable target instead of throwing', () => {
    expect(() => nextSetTarget(null)).not.toThrow()
    const t = nextSetTarget(null)
    expect(t === null || t.missing.length > 0).toBe(true)
  })
})
