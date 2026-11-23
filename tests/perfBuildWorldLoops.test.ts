import { describe, it, expect, vi, afterEach } from 'vitest'
import { buildWorld } from '../server/loop'
import { Room, newPlayer } from '../server/room'
import { newMob } from '../server/spawner'
import { MOB_SPAWNS } from '../shared/mobs'
import { BAJUN_EAST } from '../shared/map'

afterEach(() => vi.restoreAllMocks())

describe('buildWorld 不造五条中间 map 链', () => {
  it('空房间不触发任何 Array.map', () => {
    const spy = vi.spyOn(Array.prototype, 'map')
    const w = buildWorld(new Room())
    expect(spy).not.toHaveBeenCalled()
    expect(w.players).toEqual([])
    expect(w.mobs).toEqual([])
  })

  it('有实体时逐项结果不变且依旧不触发 map', () => {
    const room = new Room()
    room.players.set('u', newPlayer('u', 'u', 'jianshi', BAJUN_EAST))
    room.mobs.set('m', newMob({ ...MOB_SPAWNS[0], id: 'm' }))
    const spy = vi.spyOn(Array.prototype, 'map')
    const w = buildWorld(room)
    expect(spy).not.toHaveBeenCalled()
    expect(w.players[0]!.id).toBe('u')
    expect(w.mobs[0]!.id).toBe('m')
  })
})
