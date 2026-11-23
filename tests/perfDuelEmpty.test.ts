import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room } from '../server/room'
import { tickDuels } from '../server/combatResolve'

/**
 * 性能：tickDuels 每 tick 都 [...room.duels] 拷一份数组，
 * 而绝大多数房间任何时刻都没有切磋。空表早退省掉迭代与数组分配。
 * 用 spy 数 Map 的 Symbol.iterator（展开调用的就是它）。
 */
afterEach(() => vi.restoreAllMocks())

describe('tickDuels 空切磋表早退', () => {
  it('没有切磋时不迭代 duels', () => {
    const room = new Room()
    const spy = vi.spyOn(Map.prototype, Symbol.iterator)
    tickDuels(room)
    expect(spy).not.toHaveBeenCalled()
  })

  it('有到期的切磋仍照常收场', () => {
    const room = new Room()
    for (const id of ['a', 'b']) {
      room.players.set(id, { id, dead: false, hp: 100, maxHp: 100, statuses: [] } as never)
    }
    room.duels.set('a', { foeId: 'b', hp0: 100, remain: 0.01 })
    room.duels.set('b', { foeId: 'a', hp0: 100, remain: 0.01 })
    tickDuels(room)
    expect(room.duels.size).toBe(0)
  })
})
