import { describe, expect, it } from 'vitest'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import { GATHER_NODES, GATHER_RANGE, nearGatherNode, nodeDistFromVillage, type GatherNode } from '../shared/gather'

describe('gather 变异硬化', () => {
  it('横坐标或纵坐标任一非有限时不命中任何采集点', () => {
    expect(nearGatherNode(Number.NaN, 5000)).toBeNull()
    expect(nearGatherNode(4429, Number.NaN)).toBeNull()
  })

  it('恰好在采集范围边界上（纵向正好 GATHER_RANGE）仍可采', () => {
    const n = GATHER_NODES[0]
    expect(nearGatherNode(n.x, n.y + GATHER_RANGE)?.id).toBe(n.id)
  })

  it('展示距离：有效采集点按坐标算，null 与坐标非有限的脏数据记 0', () => {
    const n = GATHER_NODES[0]
    expect(nodeDistFromVillage(n)).toBe(Math.hypot(n.x - CENTER_X, n.y - CENTER_Y))
    expect(nodeDistFromVillage(null as unknown as GatherNode)).toBe(0)
    expect(nodeDistFromVillage({ id: 'bad', item: 'zhusun', x: Number.NaN, y: 5000 } as GatherNode)).toBe(0)
  })
})
