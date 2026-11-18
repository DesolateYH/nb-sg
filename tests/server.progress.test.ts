import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { grantExp, killMob, resolvePlayerAction } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, maxHpFor, powerFor } from '../shared/classes'
import { expToNext } from '../shared/constants'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** targeted 原型从 p.targetId 取目标，没锁就直接 return */
function setup() {
  const room = new Room()
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  const m = newMob(MOB_SPAWNS[0])
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

describe('经验公式', () => {
  it('升级所需经验 = 100 × 当前等级', () => {
    expect(expToNext(1)).toBe(100)
    expect(expToNext(2)).toBe(200)
    expect(expToNext(7)).toBe(700)
  })
})

describe('击杀给经验', () => {
  it('经验归属最后一击者', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y
    for (let i = 0; i < 20 && !m.dead; i++) resolvePlayerAction(room, p, -1)
    expect(m.dead).toBe(true)
    expect(p.exp).toBe(MOBS[m.type].exp)
  })

  it('没有最后一击者时不给任何人经验', () => {
    const { room, p, m } = setup()
    killMob(room, m, null)
    expect(p.exp).toBe(0)
  })

  it('已离开房间的击杀者不会导致崩溃', () => {
    const { room, m } = setup()
    expect(() => killMob(room, m, '不存在的人')).not.toThrow()
  })

  it('未知怪种被击杀时不抛错、不中断整 tick —— 坏存档的怪没有经验配置', () => {
    const { room, p, m } = setup()
    m.type = 'ghost' as never
    expect(() => killMob(room, m, 'p1', () => 0.99)).not.toThrow()
    expect(m.dead).toBe(true)
    expect(p.exp).toBe(0)
  })
})

describe('升级', () => {
  it('攒够经验升一级，属性提升且回满血', () => {
    const { room, p } = setup()
    p.hp = 10
    grantExp(room, 'p1', 100)

    expect(p.level).toBe(2)
    expect(p.exp).toBe(0)
    // 升级的提升来自 ATTRS_GROWTH（体质 +4 → 血 +20、武力 +3 → 物理伤害 +3），
    // 与转向四属性之前的 LEVELUP_HP_GAIN / LEVELUP_ATK_GAIN 逐条相同
    expect(p.maxHp).toBe(maxHpFor('jianshi', 2))
    expect(p.maxHp).toBe(120 + 20)
    expect(powerFor('jianshi', 2, 'phys')).toBe(12 + 3)
    expect(p.hp).toBe(p.maxHp)
    expect(room.events.some((e) => e.type === 'levelup' && e.level === 2)).toBe(true)
  })

  it('一次给足经验可以连升多级', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 100 + 200 + 300)
    expect(p.level).toBe(4)
    expect(p.exp).toBe(0)
    expect(room.events.filter((e) => e.type === 'levelup')).toHaveLength(3)
  })

  it('经验不够时只累积不升级', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 99)
    expect(p.level).toBe(1)
    expect(p.exp).toBe(99)
  })

  it('升级后余下的经验保留', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', 130)
    expect(p.level).toBe(2)
    expect(p.exp).toBe(30)
  })

  it('死亡的玩家不获得经验', () => {
    const { room, p } = setup()
    p.dead = true
    grantExp(room, 'p1', 100)
    expect(p.exp).toBe(0)
    expect(p.level).toBe(1)
  })

  it('非有限经验直接忽略，不把玩家经验毒成 NaN', () => {
    const { room, p } = setup()
    grantExp(room, 'p1', NaN)
    expect(p.exp).toBe(0)
    expect(p.level).toBe(1)
    expect(room.events.filter((e) => e.type === 'levelup')).toHaveLength(0)
  })
})
