import { describe, it, expect } from 'vitest'
import { FERRY_ROUTES } from '../shared/world/coastline'
import {
  CAPTIONS, nameOf, detailOf, listCaptions, searchCaptions,
} from '../shared/world/wuxia/ferryDistanceCaption'

describe('航程文案', () => {
  it('文案表由源表现算、冻结', () => {
    expect(CAPTIONS.length).toBe(FERRY_ROUTES.length)
    expect(CAPTIONS.every((r) => Object.isFrozen(r))).toBe(true)
  })
  it('名字 / 明细：命中返回文案，坏 id 返回空串', () => {
    expect(nameOf(String(FERRY_ROUTES[0].id))).toBe(String(FERRY_ROUTES[0].id))
    expect(detailOf(String(FERRY_ROUTES[0].id))).toContain(nameOf(String(FERRY_ROUTES[0].id)))
    expect(nameOf('__proto__')).toBe('')
    expect(detailOf(null)).toBe('')
  })
  it('列表行数与源表一致', () => {
    expect(listCaptions().length).toBe(FERRY_ROUTES.length)
  })
  it('搜索按子串命中、大小写无关；坏 query 返回空', () => {
    const q = CAPTIONS[0].name.slice(0, 1)
    const hit = searchCaptions(q)
    expect(hit.length).toBeGreaterThan(0)
    expect(searchCaptions('')).toEqual([])
    expect(searchCaptions(null)).toEqual([])
  })
})
