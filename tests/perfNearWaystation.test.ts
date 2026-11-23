import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearWaystation, WAYSTATIONS } from '../shared/waystation'

afterEach(() => vi.restoreAllMocks())

describe('nearWaystation 轴早退', () => {
  it('远离全部驿站时一次开方都不做', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(nearWaystation(-10000, -10000)).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('站在驿站上仍能选中它', () => {
    const w = WAYSTATIONS[0]!
    expect(nearWaystation(w.x, w.y)?.id).toBe(w.id)
  })
})
