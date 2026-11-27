import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import {
  CAPTIONS, nameOf, detailOf, listCaptions, searchCaptions,
} from '../shared/world/wuxia/relayStationCaption'

describe(' relay 驿文案', () => {
  it('文案表由源表现算、冻结', () => {
    expect(CAPTIONS.length).toBe(WAYSTATIONS.length)
    expect(CAPTIONS.every((r) => Object.isFrozen(r))).toBe(true)
  })
  it('名字 / 明细：命中返回文案，坏 id 返回空串', () => {
    expect(nameOf(String(WAYSTATIONS[0].id))).toBe(String(WAYSTATIONS[0].name))
    expect(detailOf(String(WAYSTATIONS[0].id))).toContain(nameOf(String(WAYSTATIONS[0].id)))
    expect(nameOf('__proto__')).toBe('')
    expect(detailOf(null)).toBe('')
  })
  it('列表行数与源表一致', () => {
    expect(listCaptions().length).toBe(WAYSTATIONS.length)
  })
  it('搜索按子串命中、大小写无关；坏 query 返回空', () => {
    const q = CAPTIONS[0].name.slice(0, 1)
    const hit = searchCaptions(q)
    expect(hit.length).toBeGreaterThan(0)
    expect(searchCaptions('')).toEqual([])
    expect(searchCaptions(null)).toEqual([])
  })
})
