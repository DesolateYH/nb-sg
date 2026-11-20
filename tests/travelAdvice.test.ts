import { describe, it, expect } from 'vitest'
import { travelAdvice } from '../shared/travel'

describe('传送 vs 徒步建议 travelAdvice', () => {
  it('钱够且没踏勘过时，建议先自己走一趟（省车费）', () => {
    const a = travelAdvice({ dest: 'xigu1', visited: ['cun'], wuzhu: 100, dist: 1400, speed: 220 })
    expect(a).not.toBe(null)
    expect(a!.fee).toBe(30)
    expect(a!.walkSeconds).toBeCloseTo(1400 / 220, 6)
    expect(a!.canTeleport).toBe(false) // 没踏勘过不能传送
  })

  it('踏勘过且钱够时，可以传送', () => {
    const a = travelAdvice({ dest: 'xigu1', visited: ['cun', 'xigu1'], wuzhu: 100, dist: 1400, speed: 220 })!
    expect(a.canTeleport).toBe(true)
  })

  it('踏勘过但钱不够时不能传送', () => {
    const a = travelAdvice({ dest: 'guji1', visited: ['cun', 'guji1'], wuzhu: 10, dist: 2500, speed: 220 })!
    expect(a.canTeleport).toBe(false)
    expect(a.wuzhuShort).toBe(50)
  })

  it('未知目的地返回 null', () => {
    expect(travelAdvice({ dest: 'nope', visited: [], wuzhu: 100, dist: 100, speed: 220 })).toBe(null)
  })

  it('车费/耗时恒有限非负', () => {
    const a = travelAdvice({ dest: 'xigu1', visited: [], wuzhu: 0, dist: NaN, speed: 0 })!
    expect(Number.isFinite(a.fee)).toBe(true)
    expect(Number.isFinite(a.walkSeconds)).toBe(true)
    expect(a.walkSeconds).toBeGreaterThanOrEqual(0)
  })
})
