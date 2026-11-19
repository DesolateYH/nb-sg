import { describe, it, expect } from 'vitest'
import { newPlayer, Room } from '../server/room'
import { countOf } from '../server/inventory'
import type { InventorySlot } from '../shared/types'

function withSlots(slots: InventorySlot[]) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  p.inventory = slots
  return p
}

describe('countOf 的求和溢出', () => {
  it('多个格子的总和超过安全整数时夹到上限，不返回丢精度的数', () => {
    const half = Math.floor(Number.MAX_SAFE_INTEGER / 2) + 1
    const p = withSlots([
      { itemId: 'zhusun', count: half },
      { itemId: 'zhusun', count: half },
    ])
    const got = countOf(p, 'zhusun')
    expect(Number.isSafeInteger(got)).toBe(true)
    expect(got).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('正常求和逐位不变', () => {
    const p = withSlots([
      { itemId: 'zhusun', count: 3 },
      { itemId: 'zhusun', count: 4 },
      { itemId: 'lugen', count: 9 },
    ])
    expect(countOf(p, 'zhusun')).toBe(7)
    expect(countOf(p, 'lugen')).toBe(9)
  })
})
