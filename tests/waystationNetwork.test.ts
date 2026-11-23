import { describe, it, expect } from 'vitest'
import { networkStats, networkRows } from '../shared/world/waystationNetwork'
import { WAYSTATIONS } from '../shared/waystation'

describe('waystationNetwork — 已连通路网统计', () => {
  it('未踏勘时路网为空', () => {
    expect(networkStats([]).edges).toBe(0)
    expect(Object.is(networkStats([]).edges, -0)).toBe(false)
    expect(networkRows([])).toEqual([])
  })

  it('n 座已踏勘驿站构成 n(n-1)/2 条可直达路线', () => {
    const ids = ['cun', 'xigu1', 'xigu2']
    expect(networkStats(ids).edges).toBe(3)
    expect(networkRows(ids).length).toBe(3)
    const all = WAYSTATIONS.map((w) => w.id)
    expect(networkStats(all).edges).toBe(36)
  })

  it('文案含节点与边数，重复/假 id 不算', () => {
    const s = networkStats(['cun', 'cun', 'nope', 'xigu1'])
    expect(s.visited).toBe(2)
    expect(s.edges).toBe(1)
    expect(s.text).toContain('/')
  })

  it('坏输入不抛错', () => {
    expect(networkStats(null as never).edges).toBe(0)
    expect(networkRows(null as never)).toEqual([])
    expect(networkStats(['toString']).visited).toBe(0)
  })
})
