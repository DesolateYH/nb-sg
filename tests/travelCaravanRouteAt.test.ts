import { describe, it, expect } from 'vitest'
import { caravanRouteAt, travelEdges } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('商队沿线位置 caravanRouteAt', () => {
  const edges = travelEdges()

  it('t=0 在 a 端，t=1 在 b 端（线性插值，直线近似）', () => {
    const e = edges[0]
    const a = waystationOf(e.a)!
    const b = waystationOf(e.b)!
    const p0 = caravanRouteAt(e, 0)!
    const p1 = caravanRouteAt(e, 1)!
    expect(p0.x).toBeCloseTo(a.x)
    expect(p0.y).toBeCloseTo(a.y)
    expect(p1.x).toBeCloseTo(b.x)
    expect(p1.y).toBeCloseTo(b.y)
  })

  it('t=0.5 在中点', () => {
    const e = edges[0]
    const a = waystationOf(e.a)!
    const b = waystationOf(e.b)!
    const pm = caravanRouteAt(e, 0.5)!
    expect(pm.x).toBeCloseTo((a.x + b.x) / 2)
    expect(pm.y).toBeCloseTo((a.y + b.y) / 2)
  })

  it('t 超出 0..1 被夹住，不跑到驿站之外', () => {
    const e = edges[0]
    const a = waystationOf(e.a)!
    const b = waystationOf(e.b)!
    expect(caravanRouteAt(e, -5)!.x).toBeCloseTo(a.x)
    expect(caravanRouteAt(e, 99)!.x).toBeCloseTo(b.x)
  })

  it('非法 t 落在 a 端，非法边返回 null，恒有限', () => {
    const e = edges[0]
    const a = waystationOf(e.a)!
    expect(caravanRouteAt(e, NaN)!.x).toBeCloseTo(a.x)
    expect(caravanRouteAt(e, Infinity)!.x).toBeCloseTo(a.x)
    expect(caravanRouteAt(null as unknown as typeof e, 0.5)).toBe(null)
    expect(caravanRouteAt({ a: 'nope', b: 'xigu1', dist: 5 } as never, 0.5)).toBe(null)
  })

  it('往返：去程 t 与回程 1-t 的位置对称', () => {
    const e = edges[2]
    const p = caravanRouteAt(e, 0.25)!
    const q = caravanRouteAt({ ...e, a: e.b, b: e.a }, 0.75)!
    expect(p.x).toBeCloseTo(q.x)
    expect(p.y).toBeCloseTo(q.y)
  })
})
