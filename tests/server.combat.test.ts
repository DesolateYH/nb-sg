import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, resolveMobAttack } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf } from '../shared/classes'
import { MOB_RESPAWN_S } from '../shared/constants'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: 'jianshi' | 'haojie' = 'jianshi') {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  const sp = MOB_SPAWNS[0]
  const m = newMob(sp)
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('玩家近战命中怪', () => {
  it('怪在命中盒内时扣血，伤害等于 atk × 倍率', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    const spec = CLASSES.jianshi.attack
    if (spec.kind !== 'melee_box') throw new Error('应为 melee_box')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('朝向相反时打不到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = -1
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('距离太远打不到', () => {
    const { room, p, m } = setup()
    p.x = m.x - 400
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('命中会产生 damage 事件并记录最后一击者', () => {
    const { room, p, m } = setup()
    p.x = m.x - 30
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'attack')
    expect(m.lastHitBy).toBe('p1')
    expect(room.events.some((e) => e.type === 'damage' && e.targetId === m.id)).toBe(true)
  })

  it('打到 0 血则怪死亡，进入重生倒计时并广播 death 事件', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y - 6
    for (let i = 0; i < 20 && !m.dead; i++) resolvePlayerAction(room, p, 'attack')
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
    resolvePlayerAction(room, p, 'attack')
    expect(room.events.filter((e) => e.type === 'damage')).toHaveLength(0)
  })
})

describe('怪攻击玩家', () => {
  it('玩家在攻击范围内时扣血', () => {
    const { room, p, m } = setup()
    p.x = m.x - 20
    p.y = m.y - 6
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
    p.y = m.y - 6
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
})
