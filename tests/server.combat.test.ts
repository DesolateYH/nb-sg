import { describe, it, expect } from 'vitest'
import type { ClassId } from '../shared/types'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelRequest } from '../server/net'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, resolveMobAttack } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf, powerFor } from '../shared/classes'
import { MOB_RESPAWN_S } from '../shared/constants'

/**
 * 第 2 轮之前每职业只有一招，测试里写的是 CLASSES[x].skill。
 * 现在招式在 moves 里，那一招各自落在这些槽位上：
 * 剑荡八荒 6 / 霸王斧 0 / 狂炎涌 1 / 真元入体 1 / 灵脉结络 0 / 箭阵 0。
 * 顺带记下各自的解锁等级 —— resolvePlayerAction 会查 move.level > p.level。
 */
const SKILL_SLOT: Record<ClassId, number> = {
  jianshi: 6, haojie: 0, yinyangshi: 1, xianshushi: 1, huanling: 0, youxia: 0,
}
const SKILL_LEVEL: Record<ClassId, number> = {
  jianshi: 25, haojie: 1, yinyangshi: 1, xianshushi: 5, huanling: 5, youxia: 1,
}


function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** targeted 原型从 p.targetId 取目标，所以 setup 顺手锁上 */
function setup(cls: 'jianshi' | 'haojie' = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  const sp = MOB_SPAWNS[0]
  const m = newMob(sp)
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

describe('玩家普攻命中怪', () => {
  it('锁定目标在射程内时扣血，伤害等于 atk × 倍率', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    const spec = CLASSES.jianshi.attack.spec
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
  })

  it('锁定制不看朝向：朝反方向站着也打得到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y
    p.facing = Math.PI // 朝正西，怪在正东
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('距离太远打不到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 400
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('命中会产生 damage 事件并记录最后一击者', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    expect(m.lastHitBy).toBe('p1')
    expect(room.events.some((e) => e.type === 'damage' && e.targetId === m.id)).toBe(true)
  })

  it('打到 0 血则怪死亡，进入重生倒计时并广播 death 事件', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y
    for (let i = 0; i < 20 && !m.dead; i++) resolvePlayerAction(room, p, -1)
    expect(m.dead).toBe(true)
    expect(m.hp).toBe(0)
    expect(m.respawn).toBe(MOB_RESPAWN_S)
    expect(room.events.some((e) => e.type === 'death' && e.id === m.id)).toBe(true)
  })

  it('已死的怪不会被再次命中', () => {
    const { room, p, m } = setup()
    m.dead = true
    m.hp = 0
    p.x = m.x - 30
    resolvePlayerAction(room, p, -1)
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })
})

describe('怪攻击玩家', () => {
  it('玩家在攻击范围内时扣血', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y
    const hp0 = p.hp
    resolveMobAttack(room, m)
    expect(p.hp).toBe(hp0 - MOBS[m.type].atk)
  })

  it('玩家太远时不扣血', () => {
    const { room, p, m } = setup()
    p.x = m.x - 500
    const hp0 = p.hp
    resolveMobAttack(room, m)
    expect(p.hp).toBe(hp0)
  })

  it('玩家血量归零则死亡并进入复活倒计时', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y
    p.hp = 3
    resolveMobAttack(room, m)
    expect(p.dead).toBe(true)
    expect(p.hp).toBe(0)
    expect(p.respawn).toBeGreaterThan(0)
  })

  it('已死的玩家不会被继续攻击', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.dead = true
    p.hp = 0
    resolveMobAttack(room, m)
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })

  it('未知怪类型不抛错、不伤人：坏存档的怪被跳过', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y
    m.type = 'ghost' as never
    const hp0 = p.hp
    expect(() => resolveMobAttack(room, m)).not.toThrow()
    expect(p.hp).toBe(hp0)
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })
})

describe('非有限坐标不穿过切磋距离守卫', () => {
  it('邀战一方坐标 NaN 时邀战被拒', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'jianshi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.x = 1200
    a.y = 1200
    b.x = 1240
    b.y = 1200
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    a.x = NaN
    handleDuelRequest(room, 'a', 'b')
    expect(room.duelInvites.has('b')).toBe(false)
    expect(room.events.some((e) => e.type === 'notice' && e.text.includes('太远'))).toBe(true)
  })
})
