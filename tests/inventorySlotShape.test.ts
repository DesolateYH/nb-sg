import { describe, it, expect } from 'vitest'
import { newPlayer, Room } from '../server/room'
import { countOf, consumeItem, consumeSlot, addItem } from '../server/inventory'
import type { InventorySlot } from '../shared/types'

function player(slots: unknown[]) {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  p.inventory = slots as InventorySlot[]
  return p
}

describe('背包槽位的坏形状', () => {
  it('count 是字符串时不会被拼成字符串数量', () => {
    const p = player([{ itemId: 'zhusun', count: '3' }])
    expect(countOf(p, 'zhusun')).toBe(0)
  })

  it('null 元素不会让盘点与消费抛断结算', () => {
    const p = player([null, { itemId: 'zhusun', count: 2 }])
    expect(() => countOf(p, 'zhusun')).not.toThrow()
    expect(countOf(p, 'zhusun')).toBe(2)
    expect(() => consumeItem(p, 'zhusun', 1)).not.toThrow()
    expect(countOf(p, 'zhusun')).toBe(1)
  })

  it('坏槽位不会让 consumeSlot 抛错，也不会假装扣成功', () => {
    const p = player(['a'])
    expect(() => consumeSlot(p, 0, 1)).not.toThrow()
    expect(consumeSlot(p, 0, 1)).toBe(false)
  })

  it('addItem 遇到坏槽位不会在读 itemId 时抛错', () => {
    const p = player([null])
    expect(() => addItem(p, 'zhusun', 1)).not.toThrow()
    expect(countOf(p, 'zhusun')).toBe(1)
  })

  it('正常背包逐位不变', () => {
    const p = player([{ itemId: 'zhusun', count: 3 }])
    expect(countOf(p, 'zhusun')).toBe(3)
    expect(consumeSlot(p, 0, 1)).toBe(true)
    expect(p.inventory).toEqual([{ itemId: 'zhusun', count: 2 }])
  })
})
