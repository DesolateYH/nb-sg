import { describe, it, expect, vi, afterEach } from 'vitest'
import { Room } from '../server/room'
import { newMob } from '../server/spawner'
import { MOB_SPAWNS } from '../shared/mobs'
import { SUBSTEPS_PER_TICK } from '../shared/constants'
import { runTick } from '../server/loop'

/**
 * 性能：separateMobs 对每对怪都开方，40 只怪 = 780 次 hypot/tick。
 * 两圆的 PAD 是 MOB_R*2 = 36px；只要任一轴上相隔 >= 36，欧氏距离必然 >= 36，
 * 不必开方。40 只怪沿 x 每隔 100px 摆开时，全部 780 对都该被轴早退掉。
 *
 * 用 spy 数 hypot 调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('separateMobs 轴早退', () => {
  it('40 只彼此远离的怪：一次开方都不该做', () => {
    const room = new Room()
    for (let i = 0; i < 40; i++) {
      const m = newMob({ ...MOB_SPAWNS[0], id: `far${i}`, x: 200 + i * 100, y: 300 })
      room.mobs.set(m.id, m)
    }
    const spy = vi.spyOn(Math, 'hypot')
    runTick(room)
    // 只剩每只怪每子步巡逻算目标距离那一次开方（stepMob 既有行为），
    // 780 次「两两分离」的开方应全部被轴早退掉
    expect(spy).toHaveBeenCalledTimes(40 * SUBSTEPS_PER_TICK)
    // 位置不该被互相推挤（一子步内的巡逻/重力位移也不改变远处对的顺序）
    expect(room.mobs.get('far0')!.x).toBeGreaterThan(150)
  })

  it('真正贴在一起的一对仍会被推开（AABB 早退不能吃掉近距离）', () => {
    const room = new Room()
    const s = MOB_SPAWNS[0]
    const a = newMob({ ...s, id: 'a', x: s.x, y: s.y })
    const b = newMob({ ...s, id: 'b', x: s.x + 4, y: s.y })
    room.mobs.set(a.id, a)
    room.mobs.set(b.id, b)
    const spy = vi.spyOn(Math, 'hypot')
    runTick(room)
    expect(spy).toHaveBeenCalled()
    expect(b.x - a.x).toBeGreaterThan(4)
  })
})
