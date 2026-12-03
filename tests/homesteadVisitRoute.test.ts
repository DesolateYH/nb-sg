import { describe, expect, it } from 'vitest'
import { VISIT_ROUTE_MAX, visitRoute, type VisitCandidate } from '../shared/homestead/visitRoute'
import type { HomesteadLayout } from '../shared/homestead/types'

const empty: HomesteadLayout = { buildings: [], expansions: 0 }
const rich: HomesteadLayout = {
  buildings: [
    { id: 'liangtian', gx: 0, gy: 0, level: 2 },
    { id: 'liangtian', gx: 4, gy: 0, level: 2 },
  ],
  expansions: 0,
}

describe('homesteadVisitRoute 拜访路线', () => {
  it('按繁荣度从高到低排，繁荣度相同按 id 升序', () => {
    const route = visitRoute([
      { id: 'zed', layout: empty },
      { id: 'amy', layout: rich },
      { id: 'bob', layout: empty },
    ])
    expect(route.map((s) => s.id)).toEqual(['amy', 'bob', 'zed'])
    expect(route[0].prosperity).toBeGreaterThan(route[1].prosperity)
  })

  it('同一个 id 只保留第一次出现的那一条', () => {
    const route = visitRoute([
      { id: 'amy', layout: empty },
      { id: 'amy', layout: rich },
    ])
    expect(route).toHaveLength(1)
    expect(route[0].prosperity).toBe(0)
  })

  it('id 为空或非字符串的候选被跳过', () => {
    const bad = [
      { id: '', layout: rich },
      { id: 7, layout: rich },
      null,
    ] as unknown as VisitCandidate[]
    expect(visitRoute(bad)).toEqual([])
  })

  it('最多列出 VISIT_ROUTE_MAX 户', () => {
    const many: VisitCandidate[] = []
    for (let i = 0; i < VISIT_ROUTE_MAX + 3; i++) many.push({ id: `h${i}`, layout: empty })
    expect(visitRoute(many)).toHaveLength(VISIT_ROUTE_MAX)
  })

  it('非数组输入给空路线', () => {
    expect(visitRoute(null)).toEqual([])
    expect(visitRoute(undefined)).toEqual([])
  })
})
