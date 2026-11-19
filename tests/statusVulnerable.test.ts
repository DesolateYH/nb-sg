import { describe, it, expect } from 'vitest'
import { hurtMob, resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import {
  STATUSES, applyStatus, damageTakenMulOf, type StatusInstance,
} from '../shared/status'

describe('易伤（dmgTakenMul 增强方向）', () => {
  it('目录里有易伤，有害、最多 3 层、无跳间隔', () => {
    expect(STATUSES.yishang).toMatchObject({
      name: '易伤', harmful: true, effect: 'dmgTakenMul', maxStacks: 3,
    })
    expect(STATUSES.yishang.interval).toBeUndefined()
  })

  it('单层 1.2、三层 1.728；与玄盾 0.9 相乘', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'yishang', 9, 1.2)
    expect(damageTakenMulOf(list)).toBeCloseTo(1.2)
    applyStatus(list, 'yishang', 9, 1.2)
    applyStatus(list, 'yishang', 9, 1.2)
    expect(damageTakenMulOf(list)).toBeCloseTo(1.2 ** 3)
    applyStatus(list, 'xiandun', 9, 0.9)
    expect(damageTakenMulOf(list)).toBeCloseTo(1.2 ** 3 * 0.9)
    expect(list.find((s) => s.id === 'yishang')!.stacks).toBe(3)
  })

  it('怪带易伤时吃到的伤害按乘数放大', () => {
    const mk = (vulnerable: boolean) => {
      const room = new Room()
      const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      if (vulnerable) {
        applyStatus(m.statuses, 'yishang', 9, 1.2)
        applyStatus(m.statuses, 'yishang', 9, 1.2)
        applyStatus(m.statuses, 'yishang', 9, 1.2)
      }
      return hurtMob(room, m, 100, 'p')
    }
    expect(mk(false)).toBe(100)
    expect(mk(true)).toBe(173)
  })
})

describe('游侠 55 级箭无虚发', () => {
  it('官方招式：多目标线形、挂易伤叠 3 层，射程 330', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '箭无虚发')
    expect(m).toBeDefined()
    expect(m!.level).toBe(55)
    expect(m!.official).toMatchObject({ level: 55, range: 330 })
    expect(m!.spec.kind).toBe('line_aoe')
    if (m!.spec.kind !== 'line_aoe') return
    expect(m!.spec.applies?.some((a) => a.id === 'yishang')).toBe(true)
  })

  it('命中线内多个怪时各自挂易伤', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    p.level = 55
    p.facing = 0
    room.players.set(p.id, p)
    const slot = CLASSES.youxia.moves.findIndex((x) => x.name === '箭无虚发')
    const mk = (id: string, dx: number) => {
      const m = newMob({ id, type: 'zhuyeqing', x: p.x + dx, y: p.y })
      m.x = p.x + dx
      m.y = p.y
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      return m
    }
    const a = mk('a', 60)
    const b = mk('b', 120)
    resolvePlayerAction(room, p, slot)
    expect(a.statuses.some((s) => s.id === 'yishang')).toBe(true)
    expect(b.statuses.some((s) => s.id === 'yishang')).toBe(true)
  })
})
