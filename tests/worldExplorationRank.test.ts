import { describe, it, expect } from 'vitest'
import { explorationRank } from '../shared/world/explore'
import { WAYSTATIONS } from '../shared/waystation'

describe('explorationRank 探索称号', () => {
  const all = WAYSTATIONS.map((w) => w.id)

  it('按踏勘进度给不同称号，进度越高称号越靠后', () => {
    const r0 = explorationRank([])
    const r1 = explorationRank(['cun'])
    const rHalf = explorationRank(all.slice(0, 5))
    const rAll = explorationRank(all)
    expect(r0.title.length).toBeGreaterThan(0)
    expect(r0.tier).toBeLessThan(rAll.tier)
    expect(r1.tier).toBeLessThanOrEqual(rHalf.tier)
    expect(rHalf.tier).toBeLessThanOrEqual(rAll.tier)
    expect(rAll.next).toBe('')
  })

  it('满级时 next 为空，未满时 next 非空', () => {
    expect(explorationRank(all).next).toBe('')
    expect(explorationRank(['cun']).next.length).toBeGreaterThan(0)
  })

  it('坏存档 / 非数组按 0 进度处理，不抛错', () => {
    expect(explorationRank(null as never).title.length).toBeGreaterThan(0)
    expect(explorationRank('cun' as never).tier).toBe(explorationRank([]).tier)
  })

  it('重复/未知 id 不抬高称号', () => {
    const polluted = [...all, ...all, 'nope']
    expect(explorationRank(polluted).tier).toBe(explorationRank(all).tier)
  })
})
