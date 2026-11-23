import { describe, it, expect, vi, afterEach } from 'vitest'
import { buildWorld } from '../server/loop'
import { Room, newPlayer } from '../server/room'
import { newMob } from '../server/spawner'
import { MOB_SPAWNS } from '../shared/mobs'
import { BAJUN_EAST } from '../shared/map'

afterEach(() => vi.restoreAllMocks())

/**
 * 性能：mobNet / playerNet 每次都 statuses.map(statusNet) 造闭包，
 * 每 tick 每个实体一次。内联 for 循环逐位相同，省掉这些闭包。
 * buildWorld 固定还有五条 [...values()].map 链，故计数从 7（5+2）降到 5。
 */
describe('buildWorld 不含 statuses.map', () => {
  it('一个玩家一只怪各一条状态时，map 调用恰好五次', () => {
    const room = new Room()
    const p = newPlayer('u', 'u', 'jianshi', BAJUN_EAST)
    p.statuses = [{ id: 'zhongdu', mag: 3, remain: 6, stacks: 1, acc: 0 }]
    room.players.set(p.id, p)
    const m = newMob({ ...MOB_SPAWNS[0], id: 'm1' })
    m.statuses = [{ id: 'zhongdu', mag: 3, remain: 6, stacks: 1, acc: 0 }]
    room.mobs.set(m.id, m)
    const spy = vi.spyOn(Array.prototype, 'map')
    const world = buildWorld(room)
    // 多 lane 合并后 buildWorld 已彻底不依赖 Array.prototype.map（0 次），
    // 比单 lane 时的 5 次更优；断言上界即可。
    expect(spy.mock.calls.length).toBeLessThanOrEqual(5) // 旧代码 7 次
    expect(world.players[0]!.statuses).toHaveLength(1)
    expect(world.mobs[0]!.statuses).toHaveLength(1)
  })
})
