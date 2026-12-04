import { describe, expect, it } from 'vitest'
import { pavingOutline, pavingRadiusAt } from '../client/render/pavingCurve'

describe('pavingCurve 变异硬化：溢出守门与步数边界', () => {
  it('只有一个中间量溢出成 Infinity 时也回退中性半径，不产出 NaN', () => {
    // 3e307：angle*3 仍有限，angle*7 溢出成 Infinity
    expect(pavingRadiusAt(3e307)).toBe(208)
  })

  it('步数 3 与 360 是合法边界，不被当作坏步数', () => {
    expect(pavingOutline(3, 0, 0)).toHaveLength(3)
    expect(pavingOutline(360, 0, 0)).toHaveLength(360)
  })
})
