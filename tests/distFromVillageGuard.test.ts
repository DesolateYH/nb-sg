import { describe, it, expect } from 'vitest'
import { distFromVillage, WAYSTATIONS } from '../shared/waystation'
import { CENTER_X, CENTER_Y } from '../shared/constants'

describe('distFromVillage 的坏输入', () => {
  it('null / 非对象 / 非有限坐标不再产出 NaN', () => {
    expect(distFromVillage(null as never)).toBe(0)
    expect(distFromVillage({} as never)).toBe(0)
    expect(distFromVillage({ x: NaN, y: 1, fee: 0 } as never)).toBe(0)
    expect(distFromVillage({ x: Infinity, y: 1, fee: 0 } as never)).toBe(0)
  })

  it('正常驿站距离逐位不变', () => {
    for (const w of WAYSTATIONS) {
      expect(distFromVillage(w)).toBe(Math.hypot(w.x - CENTER_X, w.y - CENTER_Y))
    }
  })
})
