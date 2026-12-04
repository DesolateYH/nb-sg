import { describe, expect, it } from 'vitest'
import { facingRay, worldMapLayout } from '../client/ui/worldMap'

/** 变异硬化：视口非有限时与 0 视口同样退化；朝向须的角度非有限时退化为零向量。 */
describe('worldMap 变异硬化', () => {
  it('视口宽为 Infinity 时与宽为 0 排版一致，不被放大成无穷', () => {
    expect(worldMapLayout(Infinity, 240)).toEqual(worldMapLayout(0, 240))
  })

  it('视口高为 Infinity 时与高为 0 排版一致', () => {
    expect(worldMapLayout(320, Infinity)).toEqual(worldMapLayout(320, 0))
  })

  it('朝向角为 NaN 时朝向须退化为零向量，不画 NaN', () => {
    expect(facingRay(NaN, 10)).toEqual({ dx: 0, dy: 0 })
    expect(facingRay(0, Infinity)).toEqual({ dx: 0, dy: 0 })
  })
})
