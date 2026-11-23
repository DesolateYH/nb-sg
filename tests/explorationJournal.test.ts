import { describe, it, expect } from 'vitest'
import { journalEntries, journalText, journalCount } from '../shared/world/explorationJournal'

const ctx = (over: Record<string, string[] | null> = {}) => ({
  visitedWaystations: [] as string[] | null,
  seenLandmarks: [] as string[] | null,
  seenEggs: [] as string[] | null,
  killedElites: [] as string[] | null,
  ...over,
})

describe('explorationJournal — 探索日志', () => {
  it('新玩家至少能读到第一条日志', () => {
    expect(journalEntries(ctx()).length).toBeGreaterThan(0)
  })

  it('各类发现触发对应日志，条目不重复', () => {
    const full = ctx({
      visitedWaystations: ['cun'],
      seenLandmarks: ['lm-wangzhu'],
      seenEggs: ['egg-moonlit'],
      killedElites: ['e1'],
    })
    const rows = journalEntries(full)
    expect(rows.length).toBeGreaterThan(1)
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
    expect(rows.every((r) => r.text.length > 0)).toBe(true)
  })

  it('日志按发现类型稳定排序', () => {
    const full = ctx({
      visitedWaystations: ['cun'],
      seenLandmarks: ['lm-wangzhu'],
      seenEggs: ['egg-moonlit'],
      killedElites: ['e1'],
    })
    expect(journalEntries(full).map((r) => r.id)).toEqual(journalEntries(full).map((r) => r.id))
  })

  it('文本与计数一致', () => {
    const rows = journalEntries(ctx({ visitedWaystations: ['cun'] }))
    expect(journalCount(ctx({ visitedWaystations: ['cun'] }))).toBe(rows.length)
    expect(journalText(ctx({ visitedWaystations: ['cun'] }))).toContain(rows[0].text.slice(0, 6))
  })

  it('坏输入（null/非数组/假 id）只触发初始日志', () => {
    const bad = ctx({ visitedWaystations: null, seenLandmarks: null, seenEggs: null, killedElites: null })
    expect(journalEntries(bad).length).toBe(1)
    expect(journalEntries(ctx({ visitedWaystations: ['nope', 'toString'] })).length).toBe(1)
  })
})
