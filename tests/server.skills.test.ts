import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf } from '../shared/classes'
import { stepMob, stepPlayer } from '../shared/sim'
import { PLAYER_H, SIM_DT } from '../shared/constants'
import type { ClassId, Input } from '../shared/types'

const NEUTRAL: Input = {
  seq: 0, left: false, right: false, jump: false, attack: false, skill: false,
}

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function setup(cls: ClassId, mobIndex = 0) {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  p.hasSkill = true
  const m = newMob(MOB_SPAWNS[mobIndex])
  room.mobs.set(m.id, m)
  return { room, p, m }
}

describe('剑侍 剑荡八荒（self_aoe）', () => {
  it('半径内的怪全部受伤并被击退', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'skill')
    const spec = CLASSES.jianshi.skill
    if (spec.kind !== 'self_aoe') throw new Error('应为 self_aoe')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
    expect(Math.abs(m.vx)).toBeGreaterThan(0)
  })

  it('不看朝向，身后的怪也打得到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x + 40
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('半径外打不到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 400
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('击退真的把怪推走，而不是被 AI 在下一子步覆盖掉', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y - 6
    const x0 = m.x
    resolvePlayerAction(room, p, 'skill')
    expect(m.stun).toBeGreaterThan(0) // 硬直是击退能生效的前提

    // 让怪自己跑几个子步：AI 不能在硬直期间接管速度
    for (let i = 0; i < 6; i++) stepMob(m, SIM_DT, room.map, { x: p.x, y: p.y })
    expect(m.x).toBeGreaterThan(x0 + 5)
  })
})

describe('物理回归：竖直嵌进平台时不能被 X 轴解算弹飞', () => {
  it('嵌入地面的实体不会瞬移到地图边缘', () => {
    const { room, p } = setup('jianshi')
    // 把玩家摆进地面内部 6px（服务端摆位、复活、刷新点都可能出现这种瞬时状态）
    p.x = 500
    p.y = room.map.platforms[0].y - PLAYER_H + 6
    p.vx = 0

    stepPlayer(p, NEUTRAL, SIM_DT, room.map, CLASSES.jianshi.speed, 0.35, 6, 0)

    expect(p.x).toBeCloseTo(500, 3)
    expect(p.y).toBeLessThanOrEqual(room.map.platforms[0].y - PLAYER_H + 1)
  })
})

describe('阴阳士 炽炎袭（projectile）', () => {
  it('普攻生成一颗朝向前方的弹丸', () => {
    const { room, p } = setup('yinyangshi')
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    expect(room.projectiles.size).toBe(1)
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('chiyanxi')
    expect(pr.vx).toBeGreaterThan(0)
    expect(pr.ownerId).toBe('p1')
  })

  it('弹丸飞到怪身上造成伤害并消失', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 120
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')

    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('弹丸超过射程自行消失，不造成伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 2000
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    for (let i = 0; i < 200 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('仙术士 寒冰刺（projectile + 减速）', () => {
  it('命中后给怪挂上 1.5 秒减速', () => {
    const { room, p, m } = setup('xianshushi')
    p.x = m.x - 120
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'attack')
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.slow).toBe(1.5)
  })
})

describe('阴阳士 狂炎涌（ground_aoe）', () => {
  it('在身前落点圆形范围内结算伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('落点在身后时打不到身前的怪', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y - 6
    p.facing = -1
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('仙术士 真元入体（ally_area）', () => {
  it('治疗范围内所有玩家，包括自己', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    healer.hp = 40
    const ally = newPlayer('a', 'friend', 'haojie', room.map)
    ally.hp = 30
    ally.x = healer.x + 60
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(ally, ctx('a'))

    resolvePlayerAction(room, healer, 'skill')

    const spec = CLASSES.xianshushi.skill
    if (spec.kind !== 'ally_area') throw new Error('应为 ally_area')
    expect(healer.hp).toBe(40 + spec.heal)
    expect(ally.hp).toBe(30 + spec.heal)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(2)
  })

  it('治疗不会超过上限', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    healer.hp = healer.maxHp - 5
    room.addPlayer(healer, ctx('h'))
    resolvePlayerAction(room, healer, 'skill')
    expect(healer.hp).toBe(healer.maxHp)
  })

  it('范围外的队友不受益', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    const far = newPlayer('f', 'far', 'haojie', room.map)
    far.hp = 30
    far.x = healer.x + 600
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(far, ctx('f'))
    resolvePlayerAction(room, healer, 'skill')
    expect(far.hp).toBe(30)
  })

  it('死亡的玩家不被治疗', () => {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    const corpse = newPlayer('c', 'dead', 'haojie', room.map)
    corpse.hp = 0
    corpse.dead = true
    corpse.x = healer.x + 20
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(corpse, ctx('c'))
    resolvePlayerAction(room, healer, 'skill')
    expect(corpse.hp).toBe(0)
  })
})

describe('豪杰 霸王斧（melee_box + 昏迷）', () => {
  it('命中的怪进入 2 秒昏迷', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y - 6
    p.facing = 1
    resolvePlayerAction(room, p, 'skill')
    expect(m.stun).toBe(2)
  })
})

describe('未学会技能时', () => {
  it('resolvePlayerAction 不结算技能', () => {
    const { room, p, m } = setup('jianshi')
    p.hasSkill = false
    p.x = m.x - 40
    p.y = m.y - 6
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})
