import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearGatherNode, GATHER_NODES, GATHER_RANGE } from '../shared/gather'

/**
 * 性能：nearGatherNode 对全部 44 处采集点都开方算距离，只为与 GATHER_RANGE=70 比。
 * 任一轴已经超过 70 时欧氏距离必然超过，直接跳过，不必开方。
 * 用 spy 数 Math.hypot 调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('nearGatherNode 轴早退', () => {
  it('查询点远离全部采集点时，一次开方都不做', () => {
    // 地图坐标全为正且 <= 9600，(-10000,-10000) 距任一采集点都远超 70px
    const spy = vi.spyOn(Math, 'hypot')
    expect(nearGatherNode(-10000, -10000)).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })

  it('站在采集点上仍能选中它，且开方次数不超过轴早退后剩下的候选数', () => {
    const target = GATHER_NODES[0]!
    const spy = vi.spyOn(Math, 'hypot')
    const got = nearGatherNode(target.x, target.y)
    expect(got?.id).toBe(target.id)
    expect(spy.mock.calls.length).toBeLessThan(GATHER_NODES.length)
  })

  it('GATHER_RANGE 边界仍可选中，轴早退用的是严格大于', () => {
    const target = GATHER_NODES[0]!
    const got = nearGatherNode(target.x + GATHER_RANGE, target.y)
    // 取到它或另一处更近的都算正常，但不能因为早退而全丢
    expect(got).not.toBeNull()
  })
})
