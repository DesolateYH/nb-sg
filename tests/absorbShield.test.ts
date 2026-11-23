import { describe, it, expect } from 'vitest'
import { hurtMob, hurtPlayer, resolvePlayerAction } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import {
  STATUSES, absorbOf, applyStatus, consumeAbsorb, tickStatuses,
  type StatusInstance,
} from '../shared/status'

describe('唤灵之盾（absorb）', () => {
  it('目录里有唤灵之盾，有益、无跳间隔', () => {
    expect(STATUSES.huanlingzhi).toMatchObject({
      name: '唤灵之盾', harmful: false, effect: 'absorb',
    })
    expect(STATUSES.huanlingzhi.interval).toBeUndefined()
    const list: StatusInstance[] = []
    applyStatus(list, 'huanlingzhi', 12, 30)
    expect(tickStatuses(list, 12)).toEqual([])
  })

  it('absorbOf 汇总盾量，脏数据不溶解', () => {
    expect(absorbOf([])).toBe(0)
    const list: StatusInstance[] = []
    applyStatus(list, 'huanlingzhi', 12, 30)
    expect(absorbOf(list)).toBe(30)
    expect(absorbOf([{ id: 'huanlingzhi', remain: 12, mag: Infinity, acc: 0, stacks: 1 }])).toBe(0)
    expect(absorbOf([{ id: 'toString', remain: 12, mag: 30, acc: 0, stacks: 1 } as unknown as StatusInstance])).toBe(0)
  })

  it('consumeAbsorb 先扣盾再扣血，盾耗尽即从列表移除', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'huanlingzhi', 12, 30)
    expect(consumeAbsorb(list, 12)).toBe(12)
    expect(absorbOf(list)).toBe(18)
    expect(consumeAbsorb(list, 18)).toBe(18)
    expect(list).toEqual([])
    expect(consumeAbsorb(list, 5)).toBe(0)
  })

  it('一次伤害超过盾量时只吸收盾能吸收的部分', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'huanlingzhi', 12, 10)
    expect(consumeAbsorb(list, 25)).toBe(10)
    expect(list).toEqual([])
  })
})

describe('护盾在受伤结算里先于血量', () => {
  it('怪打玩家：盾吃满时血量不变、不发 damage 飘字', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.hp = 50
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'huanlingzhi', 12, 30)
    hurtPlayer(room, p, 20)
    expect(p.hp).toBe(50)
    expect(room.events.filter((e) => e.type === 'damage')).toEqual([])
    expect(absorbOf(p.statuses)).toBe(10)
  })

  it('盾不够时超出的部分才扣血，飘字报实际扣血', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.hp = 50
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'huanlingzhi', 12, 10)
    hurtPlayer(room, p, 25)
    expect(p.hp).toBe(35)
    expect(room.events.filter((e) => e.type === 'damage')).toMatchObject([{ type: 'damage', amount: 15 }])
  })

  it('怪身上的盾也能吸收玩家伤害', () => {
    const room = new Room()
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: 100, y: 100 })
    room.mobs.set(m.id, m)
    applyStatus(m.statuses, 'huanlingzhi', 12, 10)
    const hp = m.hp
    hurtMob(room, m, 7, 'p')
    expect(m.hp).toBe(hp)
    expect(absorbOf(m.statuses)).toBe(3)
  })

  it('切磋受击同样先吃盾', () => {
    const mk = (shield: boolean) => {
      const room = new Room()
      const a = newPlayer('a', '甲', 'jianshi', room.map)
      const f = newPlayer('f', '乙', 'haojie', room.map)
      f.level = 60
      f.maxHp = 100000
      f.hp = f.maxHp
      room.players.set(a.id, a)
      room.players.set(f.id, f)
      handleDuelRequest(room, a.id, f.id)
      handleDuelAccept(room, f.id)
      if (shield) applyStatus(f.statuses, 'huanlingzhi', 12, 1000)
      a.targetId = f.id
      resolvePlayerAction(room, a, -1)
      return f.maxHp - f.hp
    }
    expect(mk(true)).toBe(0)
    expect(mk(false)).toBeGreaterThan(0)
  })
})

describe('唤灵 1 级真言灵障', () => {
  it('给自身挂盾，盾量/时长从 spec 现算', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    room.players.set(p.id, p)
    const slot = CLASSES.huanling.moves.findIndex((m) => m.name === '真言灵障')
    expect(slot).toBeGreaterThanOrEqual(0)
    resolvePlayerAction(room, p, slot)
    expect(absorbOf(p.statuses)).toBeGreaterThan(0)
  })

  it('官方明写「伤害部分转换为吸收盾」，转化比例未公布故 demo 用固定盾量', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '真言灵障')!
    expect(m.level).toBe(1)
    expect(m.official).toMatchObject({ level: 1 })
    expect(m.spec.kind).toBe('ally_buff')
  })
})
