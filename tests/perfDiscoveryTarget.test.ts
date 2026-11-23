import { describe, it, expect, vi, afterEach } from 'vitest'
import { nextDiscoveryTarget } from '../shared/world/explore'
import { WAYSTATIONS } from '../shared/waystation'
import { townOf } from '../shared/world/towns'

afterEach(() => vi.restoreAllMocks())

describe('nextDiscoveryTarget 当前最优轴早退', () => {
  it('选出的城镇与逐点开方一致', () => {
    const expected = townOf(WAYSTATIONS[0]!.id)
    let best = expected
    let bd = Math.hypot(1000 - WAYSTATIONS[0]!.x, 2000 - WAYSTATIONS[0]!.y)
    for (const w of WAYSTATIONS.slice(1)) {
      const d = Math.hypot(1000 - w.x, 2000 - w.y)
      if (d < bd) { bd = d; best = townOf(w.id) }
    }
    expect(nextDiscoveryTarget(1000, 2000, [])).toBe(best)
    expect(expected).toBeTruthy()
  })

  it('远处查询可被轴早退跳过大量开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    nextDiscoveryTarget(0, 0, [])
    expect(spy.mock.calls.length).toBeLessThan(WAYSTATIONS.length)
  })

  it('非有限坐标返回 null', () => {
    expect(nextDiscoveryTarget(NaN, 0, [])).toBeNull()
  })
})
