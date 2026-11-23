import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room, newPlayer } from '../server/room'
import { grantKillExp } from '../server/combatResolve'
import { BAJUN_EAST } from '../shared/map'

afterEach(() => vi.restoreAllMocks())

function add(room: Room, id: string, x: number, y: number) {
  const p = newPlayer(id, id, 'jianshi', BAJUN_EAST)
  p.x = x; p.y = y; p.exp = 0
  room.players.set(id, p)
  return p
}

describe('grantKillExp 单趟筛队友', () => {
  it('不再 filter/map/filter 三趟，近处队友仍拿经验', () => {
    const room = new Room()
    const killer = add(room, 'k', 100, 100)
    const near = add(room, 'n', 120, 100)
    const far = add(room, 'f', 5000, 5000)
    room.joinParty('k', 'n')
    room.joinParty('k', 'f')
    const filter = vi.spyOn(Array.prototype, 'filter')
    const hypot = vi.spyOn(Math, 'hypot')
    grantKillExp(room, 'k', 100, 100, 100)
    expect(filter).not.toHaveBeenCalled()
    expect(near.exp).toBeGreaterThan(0)
    expect(far.exp).toBe(0)
    expect(killer.exp).toBeGreaterThan(0)
    expect(hypot).toHaveBeenCalled()
  })
})
