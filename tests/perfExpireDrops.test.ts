import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { runTick } from '../server/loop'
import type { DropState } from '../shared/types'

/**
 * 性能：expireDrops 每 tick 都 `[...room.drops.values()]` 建一份临时数组，
 * 只为了能边遍历边删。JS 的 Map 本来就允许在 for..of 里删除当前项，不必拷。
 *
 * 用 trap 统计 values() 被调了几次（autoPickup 仍会调一次，那是正当的）。
 */
describe('expireDrops 不再建临时数组', () => {
  it('只 autoPickup 调一次 values()，expireDrops 直接用 entries 迭代', () => {
    const room = new Room()
    const d: DropState = {
      id: 'old', itemId: 'wuzhu', count: 1,
      x: 100, y: 100, ttl: 0.01, ownerId: null,
    }
    const map = new Map<string, DropState>([[d.id, d]])
    let valuesCalls = 0
    const rawValues = map.values.bind(map)
    map.values = () => { valuesCalls++; return rawValues() }
    ;(room as { drops: Map<string, DropState> }).drops = map

    runTick(room)
    // expireDrops 直接用 for..of 迭代 Map，不调 values()；
    // autoPickup 在 expireDrops 删空掉落表后早退，也不调 values() —— 合计 0 次。
    expect(valuesCalls).toBe(0)
    expect(room.drops.size).toBe(0)
  })

  it('没到期的掉落不会因改成直接迭代而被提前删掉', () => {
    const room = new Room()
    room.drops.set('fresh', {
      id: 'fresh', itemId: 'wuzhu', count: 2,
      x: 200, y: 200, ttl: 40, ownerId: null,
    })
    runTick(room)
    expect(room.drops.has('fresh')).toBe(true)
    expect(room.drops.get('fresh')!.ttl).toBeLessThan(40)
  })
})
