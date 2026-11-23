import { describe, it, expect } from 'vitest'
import { caravanBandSpan } from '../shared/travel'
import { travelEdges } from '../shared/travel'
import { waystationOf } from '../shared/waystation'
import { ringAt } from '../shared/map'

describe('商队跨带 caravanBandSpan', () => {
  it('返回一条边两端所在的地带，按起止顺序', () => {
    const e = travelEdges()[0]
    const span = caravanBandSpan(e)
    expect(span).not.toBe(null)
    expect(span![0]).toBe(ringAt(waystationOf(e.a)!.x, waystationOf(e.a)!.y))
    expect(span![1]).toBe(ringAt(waystationOf(e.b)!.x, waystationOf(e.b)!.y))
  })

  it('中心村驿那座在竹林带', () => {
    const e = travelEdges().find((x) => x.a === 'cun' || x.b === 'cun')!
    const span = caravanBandSpan(e)!
    expect(span).toContain('bamboo')
  })

  it('每条边都有合法的两带（属于四带之一）', () => {
    const bands = ['bamboo', 'creek', 'ruins', 'scree']
    for (const e of travelEdges()) {
      const span = caravanBandSpan(e)!
      expect(bands).toContain(span[0])
      expect(bands).toContain(span[1])
    }
  })

  it('未知边 / null 返回 null', () => {
    expect(caravanBandSpan(null)).toBe(null)
    expect(caravanBandSpan({ a: 'nope', b: 'xigu1', dist: 5 } as never)).toBe(null)
  })
})
