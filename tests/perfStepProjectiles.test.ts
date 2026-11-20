import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { stepProjectiles } from '../server/combatResolve'
import type { ProjectileState } from '../shared/types'

/**
 * 性能：stepProjectiles 每 tick 都 `[...room.projectiles.values()]` 建一份数组。
 * 大多数 tick 场上根本没有弹丸（空表），这份空数组纯属浪费——与 buildSnapshot
 * 的「空房跳过快照」同一条思路。用 trap 数 Map 迭代器被创建的次数。
 */
describe('stepProjectiles 空表早退', () => {
  it('没有弹丸时不创建 Map 迭代器（也就不会建临时数组）', () => {
    const room = new Room()
    let iters = 0
    const map = room.projectiles
    const raw = map.values.bind(map)
    map.values = () => { iters++; return raw() }
    stepProjectiles(room)
    expect(iters).toBe(0)
  })

  it('有弹丸时仍会迭代并推进它', () => {
    const room = new Room()
    const pr: ProjectileState = {
      id: 'p1', kind: 'baiyujian', ownerId: 'ghost', targetId: '',
      x: 100, y: 100, vx: 200, vy: 0, radius: 4, damage: 10,
      applies: [], traveled: 0, maxRange: 100000,
    }
    room.projectiles.set(pr.id, pr)
    let iters = 0
    const map = room.projectiles
    const raw = map.values.bind(map)
    map.values = () => { iters++; return raw() }
    stepProjectiles(room)
    expect(iters).toBe(1)
    expect(room.projectiles.get('p1')!.x).toBeGreaterThan(100)
  })
})
