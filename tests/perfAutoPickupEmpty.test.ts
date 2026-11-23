import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room } from '../server/room'
import { autoPickup } from '../server/loop'

/**
 * 性能：autoPickup 每 tick 都 [...room.drops.values()] 拷一份数组，
 * 而地上常常一件掉落都没有。空表直接早退，省掉一次迭代与数组分配。
 * 用 spy 数 Map.prototype.values 的调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('autoPickup 空掉落表早退', () => {
  it('没有掉落时不碰 drops.values()', () => {
    const room = new Room()
    const spy = vi.spyOn(Map.prototype, 'values')
    autoPickup(room)
    expect(spy).not.toHaveBeenCalled()
  })

  it('有掉落时仍照常遍历', () => {
    const room = new Room()
    room.drops.set('d1', {
      id: 'd1', itemId: 'zhusun', count: 1, x: 100, y: 100, ownerId: null, ttl: 40,
    } as never)
    const spy = vi.spyOn(Map.prototype, 'values')
    autoPickup(room)
    expect(spy).toHaveBeenCalled()
  })
})
