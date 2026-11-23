import { describe, it, expect } from 'vitest'
import { chronicleOf, chronicleNext, chronicleCount, type ChronicleProgress } from '../shared/world/worldChronicle'

const p = (over: Partial<ChronicleProgress> = {}): ChronicleProgress => ({
  visitedWaystations: [], kills: 0, level: 1, ...over,
})

describe('worldChronicle — 分章节世界背景', () => {
  it('新玩家只解锁第一章', () => {
    const rows = chronicleOf(p())
    expect(rows.length).toBe(1)
    expect(rows[0].text.length).toBeGreaterThan(0)
  })

  it('踏勘与击杀推进解锁更多章节', () => {
    const base = chronicleOf(p()).length
    const more = chronicleOf(p({ visitedWaystations: ['cun', 'xigu1'], kills: 20, level: 8 })).length
    expect(more).toBeGreaterThan(base)
  })

  it('满进度解锁全部章节', () => {
    const rows = chronicleOf(p({ visitedWaystations: ['cun', 'xigu1', 'xigu2', 'guji1'], kills: 200, level: 30 }))
    expect(rows.length).toBe(chronicleCount(p()).total)
  })

  it('chronicleNext 给出下一章的解锁提示，满进度返回 null', () => {
    expect(chronicleNext(p())).not.toBeNull()
    expect(chronicleNext(p({ visitedWaystations: ['cun', 'xigu1', 'xigu2', 'guji1'], kills: 200, level: 30 }))).toBeNull()
  })

  it('count 给出本案文案', () => {
    const c = chronicleCount(p())
    expect(c.text).toContain('/')
    expect(c.unlocked).toBeLessThanOrEqual(c.total)
  })

  it('坏输入不抛错：非数组踏勘 / NaN 与负数值', () => {
    expect(chronicleOf(p({ visitedWaystations: null as never, kills: NaN, level: -5 })).length).toBeGreaterThan(0)
    expect(chronicleCount(null).unlocked).toBe(0)
  })
})
