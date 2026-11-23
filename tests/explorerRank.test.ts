import { describe, it, expect } from 'vitest'
import { explorerScore, explorerRank, explorerProgress, RANKS } from '../shared/world/explorerRank'

const ctx = (w: string[] = [], l: string[] = []) => ({ visitedWaystations: w, seenLandmarks: l })

describe('explorerRank — 探路者阶位', () => {
  it('四档阶位，门槛递增', () => {
    expect(RANKS.map((r) => r.id)).toEqual(['scout', 'ranger', 'pathfinder', 'cartographer'])
    for (let i = 1; i < RANKS.length; i++) expect(RANKS[i].min).toBeGreaterThan(RANKS[i - 1].min)
  })

  it('分数按有效驿站与地标计数，重复与假 id 不算', () => {
    expect(explorerScore(ctx(['cun', 'cun', 'nope'], ['lm-wangzhu']))).toBe(2)
    expect(explorerScore(ctx([], []))).toBe(0)
  })

  it('分数推进阶位', () => {
    expect(explorerRank(ctx()).id).toBe('scout')
    expect(explorerRank(ctx(['cun', 'xigu1', 'xigu2'], ['lm-wangzhu', 'lm-tingxi'])).id).toBe('ranger')
  })

  it('进度给出下一档差额，满档为 null', () => {
    const p = explorerProgress(ctx())
    expect(p.next).not.toBeNull()
    expect(p.remain).toBeGreaterThan(0)
    expect(p.text).toContain('/')
    expect(explorerProgress(ctx(['cun', 'xigu1', 'xigu2', 'xigu3', 'guji1'], ['lm-wangzhu', 'lm-tingxi', 'lm-duanque', 'lm-canbei', 'lm-chitie', 'lm-luanshi'])).next).toBeNull()
  })

  it('坏输入不抛错：非数组/null 按 0', () => {
    expect(explorerScore({ visitedWaystations: null as never, seenLandmarks: null as never })).toBe(0)
    expect(explorerRank(null).id).toBe('scout')
    expect(explorerProgress(null).remain).toBeGreaterThan(0)
  })
})
