import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { resolvePlayerAction, stepProjectiles } from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, damageOf } from '../shared/classes'
import { stepMob } from '../shared/sim'
import { MOB_R, PLAYER_R, SIM_DT } from '../shared/constants'
import type { ClassId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/**
 * 锁定制下 targeted 与 projectile 两个原型都从 p.targetId 取目标，
 * 没设就直接 return。所以 setup 默认帮你锁上——忘了锁的话
 * 测试会安静地测到「什么都没发生」。
 */
function setup(cls: ClassId, mobIndex = 0) {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, ctx('p1'))
  p.hasSkill = true
  const m = newMob(MOB_SPAWNS[mobIndex])
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

describe('剑侍 剑荡八荒（self_aoe）', () => {
  it('半径内的怪全部受伤并被击退', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y
    resolvePlayerAction(room, p, 'skill')
    const spec = CLASSES.jianshi.skill
    if (spec.kind !== 'self_aoe') throw new Error('应为 self_aoe')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
    expect(Math.hypot(m.vx, m.vy)).toBeGreaterThan(0)
  })

  it('不看朝向，身后的怪也打得到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x + 40
    p.y = m.y
    p.facing = 0 // 朝正东，怪在正西
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('半径外打不到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 400
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('击退方向是「施法者 → 怪」，两轴都推', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 30
    p.y = m.y - 30
    resolvePlayerAction(room, p, 'skill')
    expect(m.vx).toBeGreaterThan(0)
    expect(m.vy).toBeGreaterThan(0)
  })

  it('击退真的把怪推走，而不是被 AI 在下一子步覆盖掉', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y
    const x0 = m.x
    resolvePlayerAction(room, p, 'skill')
    expect(m.stun).toBeGreaterThan(0) // 硬直是击退能生效的前提

    // 让怪自己跑几个子步：AI 不能在硬直期间接管速度
    for (let i = 0; i < 6; i++) stepMob(m, SIM_DT, room.map, { x: p.x, y: p.y })
    expect(m.x).toBeGreaterThan(x0 + 5)
  })
})

describe('剑侍 横剑击（targeted）', () => {
  it('锁定目标在射程内即必中', () => {
    const { room, p, m } = setup('jianshi')
    const spec = CLASSES.jianshi.attack
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('超出射程不结算', () => {
    const { room, p, m } = setup('jianshi')
    const spec = CLASSES.jianshi.attack
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    p.x = m.x - (spec.range + PLAYER_R + MOB_R + 5)
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('没有锁定目标时什么都不发生', () => {
    const { room, p, m } = setup('jianshi')
    p.targetId = null
    p.x = m.x - 10
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('阴阳士 炽炎袭（projectile）', () => {
  it('普攻生成一颗朝目标飞的弹丸', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 200
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    expect(room.projectiles.size).toBe(1)
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('chiyanxi')
    expect(pr.vx).toBeGreaterThan(0)
    expect(pr.ownerId).toBe('p1')
    expect(pr.targetId).toBe(m.id)
  })

  it('弹丸飞到怪身上造成伤害并消失', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')

    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('追踪弹会拐弯：目标横向挪开也打得到', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 150
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    // 弹丸出膛后把怪挪到侧面
    m.y += 90
    for (let i = 0; i < 60 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
  })

  it('弹丸超过射程自行消失，不造成伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    // 600 > maxRange 224，弹丸飞够 224 就没了
    p.x = m.x - 600
    p.y = m.y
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
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.slow).toBe(1.5)
  })
})

describe('阴阳士 狂炎涌（ground_aoe）', () => {
  it('落点由点击给出，圆形范围内结算伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', m.x, m.y)
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
  })

  it('落点在反方向时打不到', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', p.x - spec.range, p.y)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  /**
   * tx/ty 来自客户端命令，是不受信任的。服务端必须把落点夹回射程内，
   * 否则改客户端就能全图落雷。
   */
  it('落点超出射程时被服务端夹回射程边缘，够不到远处的怪', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    // 玩家离怪 2 倍射程，却谎报落点就在怪身上
    p.x = m.x - spec.range * 2
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', m.x, m.y)
    // 夹到 range 处，离怪还有 range 远，radius 80 够不到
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

describe('豪杰 霸王斧（targeted + 昏迷）', () => {
  it('命中的怪进入 2 秒昏迷', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y
    resolvePlayerAction(room, p, 'skill')
    expect(m.stun).toBe(2)
  })
})

describe('未学会技能时', () => {
  it('resolvePlayerAction 不结算技能', () => {
    const { room, p, m } = setup('jianshi')
    p.hasSkill = false
    p.x = m.x - 40
    p.y = m.y
    resolvePlayerAction(room, p, 'skill')
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })
})

describe('唤灵 灵脉结络（line_aoe）', () => {
  it('前方线上的怪受伤并被减速', () => {
    const { room, p, m } = setup('huanling')
    const spec = CLASSES.huanling.skill
    if (spec.kind !== 'line_aoe') throw new Error('应为 line_aoe')
    p.x = m.x - 100
    p.y = m.y
    // 方向朝怪（正东）
    resolvePlayerAction(room, p, 'skill', m.x, m.y)
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(p.atk, spec.dmgMul))
    expect(m.slow).toBe(spec.slow)
  })

  it('方向反了就打不到 —— 线形技能要瞄', () => {
    const { room, p, m } = setup('huanling')
    p.x = m.x - 100
    p.y = m.y
    // 朝西放，怪在东边
    resolvePlayerAction(room, p, 'skill', p.x - 200, p.y)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('一条线同时打到多只怪', () => {
    const { room, p, m } = setup('huanling')
    const second = newMob({ id: 'mline', type: 'zhuyeqing', x: 0, y: 0 })
    second.x = m.x + 80
    second.y = m.y
    room.mobs.set(second.id, second)

    p.x = m.x - 60
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', m.x, m.y)
    expect(m.hp).toBeLessThan(m.maxHp)
    expect(second.hp).toBeLessThan(second.maxHp)
  })

  /**
   * tx/ty 是不受信任的客户端输入。线形技能只从它取**方向**，
   * 长度一律是 spec.range —— 否则谎报一个很远的点就能拉长射程。
   */
  it('谎报很远的方向点也拉不长射程', () => {
    const { room, p, m } = setup('huanling')
    const spec = CLASSES.huanling.skill
    if (spec.kind !== 'line_aoe') throw new Error('应为 line_aoe')
    // 怪放在射程之外
    p.x = m.x - (spec.range + MOB_R + 40)
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', m.x * 10, m.y)
    expect(m.hp).toBe(MOBS[m.type].maxHp)
  })

  it('普攻铃鸣是追踪弹道，金色', () => {
    const { room, p, m } = setup('huanling')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    expect(room.projectiles.size).toBe(1)
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('lingming')
    expect(pr.targetId).toBe(m.id)
  })
})
