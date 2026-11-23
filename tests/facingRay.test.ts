import { describe, expect, it } from 'vitest'
import { facingRay } from '../client/ui/worldMap'

/**
 * 全屏地图上「我」那个点应该有一根朝向须。小地图上有，全屏图上只有一个
 * 圆点 —— 打开地图决定往哪走时读不出正朝哪边。纯函数给画法用，node 可测。
 */

describe('facingRay', () => {
  it('朝右 / 朝下的单位方向乘上长度', () => {
    const right = facingRay(0, 10)
    expect(right.dx).toBeCloseTo(10)
    expect(right.dy).toBeCloseTo(0)
    const down = facingRay(Math.PI / 2, 10)
    expect(down.dx).toBeCloseTo(0)
    expect(down.dy).toBeCloseTo(10)
  })

  it('长度非正或角度非有限时退化成零向量，不画 NaN', () => {
    expect(facingRay(NaN, 10)).toEqual({ dx: 0, dy: 0 })
    expect(facingRay(Infinity, 10)).toEqual({ dx: 0, dy: 0 })
    expect(facingRay(0, 0)).toEqual({ dx: 0, dy: 0 })
    expect(facingRay(0, -5)).toEqual({ dx: 0, dy: 0 })
  })
})
