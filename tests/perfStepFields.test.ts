import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { stepFields } from '../server/combatResolve'
import type { FieldState } from '../shared/types'

/**
 * 性能：stepFields 每 tick 都 `[...room.fields]` 建数组。绝大多数时刻场上
 * 没有阵法，这份空数组纯属浪费。加 size===0 早退，与空房跳过快照同式。
 */
describe('stepFields 空表早退', () => {
  it('没有阵法时不创建 Map 迭代器', () => {
    const room = new Room()
    let iters = 0
    const map = room.fields
    const raw = map[Symbol.iterator].bind(map)
    map[Symbol.iterator] = () => { iters++; return raw() }
    stepFields(room)
    expect(iters).toBe(0)
  })

  it('有阵法时仍会迭代并推进倒计时', () => {
    const room = new Room()
    const f: FieldState = {
      id: 'f1', ownerId: 'ghost', kind: 'guard',
      x: 100, y: 100, radius: 50, applies: [], damage: 0,
      cd: 0, cdMax: 0, ttl: 1,
    }
    room.fields.set(f.id, f)
    let iters = 0
    const map = room.fields
    const raw = map[Symbol.iterator].bind(map)
    map[Symbol.iterator] = () => { iters++; return raw() }
    stepFields(room)
    expect(iters).toBe(1)
    expect(room.fields.get('f1')!.ttl).toBeLessThan(1)
  })
})
