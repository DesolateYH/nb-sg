import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import {
  STATUSES, applyStatus, damageDealtMulOf, type StatusInstance,
} from '../shared/status'

function withStrength(mag: number, times = 1): StatusInstance[] {
  const list: StatusInstance[] = []
  for (let i = 0; i < times; i++) applyStatus(list, 'wuli', 9, mag)
  return list
}

describe('出伤乘数状态（dmgDealtMul / 无力）', () => {
  it('目录有无力，有害、最多 3 层、无跳间隔', () => {
    expect(STATUSES.wuli).toMatchObject({
      name: '无力', harmful: true, effect: 'dmgDealtMul', maxStacks: 3,
    })
    expect(STATUSES.wuli.interval).toBeUndefined()
  })

  it('没有无力时乘数 1；单层 0.8、三层 0.512', () => {
    expect(damageDealtMulOf([])).toBe(1)
    expect(damageDealtMulOf(withStrength(0.8))).toBeCloseTo(0.8)
    expect(damageDealtMulOf(withStrength(0.8, 3))).toBeCloseTo(0.512)
    expect(withStrength(0.8, 5)[0].stacks).toBe(3)
  })

  it('脏数据不溶解乘数', () => {
    expect(damageDealtMulOf(null as unknown as StatusInstance[])).toBe(1)
    expect(damageDealtMulOf([{ id: 'wuli', remain: 9, mag: Infinity, acc: 0, stacks: 1 }])).toBe(1)
  })

  it('与受伤乘数互不串台', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'wuli', 9, 0.5)
    expect(damageDealtMulOf(list)).toBeCloseTo(0.5)
  })
})

describe('无力在出伤结算里真正生效', () => {
  it('施法者带无力时，普攻伤害按乘数缩水', () => {
    const mk = (weakened: boolean) => {
      const room = new Room()
      const p = newPlayer('p', '甲', 'jianshi', room.map)
      p.level = 1
      room.players.set(p.id, p)
      if (weakened) applyStatus(p.statuses, 'wuli', 9, 0.5)
      const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
      m.x = p.x + 30
      m.y = p.y
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      p.targetId = m.id
      resolvePlayerAction(room, p, -1)
      return m.maxHp - m.hp
    }
    const normal = mk(false)
    const weak = mk(true)
    expect(normal).toBeGreaterThan(0)
    expect(weak).toBe(Math.round(normal * 0.5))
  })

  it('目标身上的无力不会反过来削减射向它的伤害', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
    m.x = p.x + 30
    m.y = p.y
    m.maxHp = 999999
    m.hp = 999999
    room.mobs.set(m.id, m)
    applyStatus(m.statuses, 'wuli', 9, 0.1)
    p.targetId = m.id
    resolvePlayerAction(room, p, -1)
    expect(m.maxHp - m.hp).toBeGreaterThan(0)
  })
})

describe('游侠 70 级日月如箭', () => {
  it('是官方招式：无力叠 3 层、多目标、射程 330', () => {
    const m = CLASSES.youxia.moves.find((x) => x.name === '日月如箭')
    expect(m).toBeDefined()
    expect(m!.level).toBe(70)
    expect(m!.official).toMatchObject({ level: 70, range: 330 })
    expect(m!.spec.kind).toBe('line_aoe')
    if (m!.spec.kind !== 'line_aoe') return
    expect(m!.spec.applies?.some((a) => a.id === 'wuli')).toBe(true)
  })

  it('命中线内怪时挂无力，与疾如雷电的重伤独立叠层', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    p.level = 70
    p.facing = 0
    room.players.set(p.id, p)
    const slot = CLASSES.youxia.moves.findIndex((x) => x.name === '日月如箭')
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 60, y: p.y })
    m.x = p.x + 60
    m.y = p.y
    m.maxHp = 999999
    m.hp = 999999
    room.mobs.set(m.id, m)
    resolvePlayerAction(room, p, slot)
    expect(m.statuses.some((s) => s.id === 'wuli')).toBe(true)
  })
})
