import { describe, it, expect } from 'vitest'
import { rideTale, rideTaleRows, rideTalePairKey } from '../shared/world/travelTale'
import { WAYSTATIONS } from '../shared/waystation'

describe('travelTale — 驿站间旅途见闻', () => {
  it('任意两座不同驿站都有一段见闻', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const a of ids) for (const b of ids) {
      if (a === b) continue
      expect(rideTale(a, b).length).toBeGreaterThan(0)
    }
  })

  it('同带内与跨带的见闻不同', () => {
    const within = rideTale('xigu1', 'xigu2')
    const cross = rideTale('cun', 'guji1')
    expect(within).not.toBe(cross)
  })

  it('对向旅途文案不同（去与回不是同一段路），同带亦然', () => {
    expect(rideTale('cun', 'guji1')).not.toBe(rideTale('guji1', 'cun'))
    expect(rideTale('xigu1', 'xigu2')).not.toBe(rideTale('xigu2', 'xigu1'))
    expect(rideTale('guji1', 'guji2')).not.toBe(rideTale('guji2', 'guji1'))
  })

  it('pairKey 与顺序无关', () => {
    expect(rideTalePairKey('cun', 'guji1')).toBe(rideTalePairKey('guji1', 'cun'))
  })

  it('rideTaleRows 按已踏勘生成，坏输入返回空', () => {
    const rows = rideTaleRows(['cun', 'xigu1'])
    expect(rows.length).toBe(1)
    expect(rideTaleRows(null as never)).toEqual([])
    expect(rideTaleRows(['cun', 'nope'])).toEqual([])
  })

  it('未知 id / 原型键 / 同站返回空串', () => {
    expect(rideTale('nope', 'cun')).toBe('')
    expect(rideTale('toString', 'cun')).toBe('')
    expect(rideTale('cun', 'cun')).toBe('')
  })
})
