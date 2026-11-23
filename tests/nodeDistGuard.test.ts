import { describe, it, expect } from 'vitest'
import { nodeDistFromVillage, GATHER_NODES } from '../shared/gather'
import { CENTER_X, CENTER_Y } from '../shared/constants'

describe('nodeDistFromVillage 的坏输入', () => {
  it('null / 非对象不抛错，退化成 0', () => {
    expect(() => nodeDistFromVillage(null as never)).not.toThrow()
    expect(nodeDistFromVillage(null as never)).toBe(0)
    expect(nodeDistFromVillage({} as never)).toBe(0)
  })

  it('非有限坐标不产出 NaN', () => {
    expect(nodeDistFromVillage({ x: NaN, y: 1 } as never)).toBe(0)
    expect(nodeDistFromVillage({ x: Infinity, y: 1 } as never)).toBe(0)
  })

  it('正常节点仍返回到中心村的距离', () => {
    const n = GATHER_NODES[0]
    expect(nodeDistFromVillage(n)).toBeCloseTo(Math.hypot(n.x - CENTER_X, n.y - CENTER_Y))
  })
})
