import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import {
  resolvePlayerAction, stepFields, stepProjectiles, stepRegens,
} from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, CLASS_IDS, attackRangeOf, damageOf, maxHpFor, powerFor } from '../shared/classes'
import { stepMob } from '../shared/sim'
import { MOB_R, PLAYER_R, SIM_DT, TICK_DT } from '../shared/constants'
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
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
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
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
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

describe('仙术士 水瀑（projectile）', () => {
  it('普攻是官方 1 级的水瀑，水蓝弹道，不带减速', () => {
    const { room, p, m } = setup('xianshushi')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, 'attack')
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('shuipu')
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.hp).toBeLessThan(MOBS[m.type].maxHp)
    // 官方没给水瀑挂减速
    expect(m.slow).toBe(0)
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
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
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

describe('仙术士 真元入体（ally_regen）', () => {
  const spec = CLASSES.xianshushi.skill
  if (spec.kind !== 'ally_regen') throw new Error('应为 ally_regen')

  /** 建一个只有治疗者与一个队友的房间，避免怪来打断计数 */
  function healRoom(healerHp: number, allyHp: number, allyOffset: number) {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    healer.hasSkill = true
    healer.hp = healerHp
    const ally = newPlayer('a', 'friend', 'haojie', room.map)
    ally.hp = allyHp
    ally.x = healer.x + allyOffset
    ally.y = healer.y
    room.addPlayer(healer, ctx('h'))
    room.addPlayer(ally, ctx('a'))
    return { room, healer, ally }
  }

  /**
   * 官方原文「令己方**单体**处于再生状态」——只挑一个目标，
   * 而且挑的是射程内离自己最近的那个。治疗者自己在原地，所以是自己。
   */
  it('只给一个目标挂再生，不是群体', () => {
    const { room, healer, ally } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    expect(room.regens.size).toBe(1)
    expect(room.regens.has(healer.id)).toBe(true)
    expect(room.regens.has(ally.id)).toBe(false)
  })

  it('不是瞬间回血：放完的那一刻血量没变', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    expect(healer.hp).toBe(40)
  })

  it('每 interval 秒回一跳，并发一条 heal 事件', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    // 刚好跑满一个间隔
    for (let i = 0; i < Math.ceil(spec.interval / TICK_DT); i++) stepRegens(room)
    expect(healer.hp).toBe(40 + spec.amount)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(1)
  })

  it('持续时间内跳完该跳的次数就停', () => {
    const { room, healer } = healRoom(20, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    for (let i = 0; i < Math.ceil(spec.duration / TICK_DT) + 4; i++) stepRegens(room)
    expect(room.regens.size).toBe(0)
    const pulses = Math.floor(spec.duration / spec.interval)
    expect(healer.hp).toBe(Math.min(healer.maxHp, 20 + spec.amount * pulses))
  })

  it('回复不会超过上限', () => {
    const { room, healer } = healRoom(healerMax('xianshushi') - 2, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    for (let i = 0; i < Math.ceil(spec.duration / TICK_DT) + 4; i++) stepRegens(room)
    expect(healer.hp).toBe(healer.maxHp)
  })

  it('射程外的队友挑不上', () => {
    const { room, healer, ally } = healRoom(40, 30, spec.range + 200)
    // 把治疗者自己挪成满血，让最近的候选只剩远处那个队友
    healer.hp = healer.maxHp
    resolvePlayerAction(room, healer, 'skill')
    expect(room.regens.has(ally.id)).toBe(false)
  })

  it('目标死了就清掉再生', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, 'skill')
    healer.dead = true
    stepRegens(room)
    expect(room.regens.size).toBe(0)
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
    expect(m.hp).toBe(MOBS[m.type].maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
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

describe('游侠 箭阵（arrow_field）', () => {
  it('放下阵法后 room.fields 里多一座，位置是点的那个地方', () => {
    const { room, p } = setup('youxia')
    p.x = 1200
    p.y = 1200
    resolvePlayerAction(room, p, 'skill', 1330, 1240)
    expect(room.fields.size).toBe(1)
    const f = [...room.fields.values()][0]
    expect(f.ownerId).toBe('p1')
    expect(f.x).toBeCloseTo(1330, 3)
    expect(f.y).toBeCloseTo(1240, 3)
  })

  /**
   * 官方明文「召唤其他阵法会让该阵法消失」——对照唤灵的阵法文本没有这条，
   * 所以互斥是游侠特有的规则，值得单独钉住。
   */
  it('再放一座会让前一座消失，一人同时只有一座', () => {
    const { room, p } = setup('youxia')
    resolvePlayerAction(room, p, 'skill', p.x + 100, p.y)
    const first = [...room.fields.keys()][0]
    resolvePlayerAction(room, p, 'skill', p.x - 100, p.y)
    expect(room.fields.size).toBe(1)
    expect([...room.fields.keys()][0]).not.toBe(first)
  })

  it('放置点超出射程时被服务端夹回射程边缘', () => {
    const { room, p } = setup('youxia')
    const spec = CLASSES.youxia.skill
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    resolvePlayerAction(room, p, 'skill', p.x + spec.range * 5, p.y)
    const f = [...room.fields.values()][0]
    expect(Math.hypot(f.x - p.x, f.y - p.y)).toBeCloseTo(spec.range, 2)
  })

  it('阵法会自动攻击范围内的怪，按 interval 出手', () => {
    const { room, p, m } = setup('youxia')
    const spec = CLASSES.youxia.skill
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    // 阵法直接罩在怪身上
    p.x = m.x - 100
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', m.x, m.y)

    const hp0 = m.hp
    stepFields(room)                       // 放下就先射一箭（cd 初值 0）
    expect(m.hp).toBe(hp0 - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))

    const hp1 = m.hp
    stepFields(room)                       // 紧接着一 tick 在 CD 里，不该再射
    expect(m.hp).toBe(hp1)

    // 跑够一个 interval 之后再射一箭
    for (let i = 0; i < Math.ceil(spec.interval / TICK_DT) + 1; i++) stepFields(room)
    expect(m.hp).toBeLessThan(hp1)
  })

  it('范围外的怪不受伤', () => {
    const { room, p, m } = setup('youxia')
    // 阵法放在玩家脚下，怪离得远
    p.x = m.x - 600
    p.y = m.y
    resolvePlayerAction(room, p, 'skill', p.x, p.y)
    const hp0 = m.hp
    for (let i = 0; i < 40; i++) stepFields(room)
    expect(m.hp).toBe(hp0)
  })

  it('存活时间走完自动消失', () => {
    const { room, p } = setup('youxia')
    const spec = CLASSES.youxia.skill
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    resolvePlayerAction(room, p, 'skill', p.x + 100, p.y)
    expect(room.fields.size).toBe(1)
    for (let i = 0; i < Math.ceil(spec.duration / TICK_DT) + 2; i++) stepFields(room)
    expect(room.fields.size).toBe(0)
  })

  it('普攻白羽箭是全游戏最远的射程档', () => {
    const ranges = CLASS_IDS.map((c) => attackRangeOf(c))
    expect(attackRangeOf('youxia')).toBe(Math.max(...ranges))
    expect(attackRangeOf('youxia')).toBe(264) // 官方 330 × 0.8
  })
})

/** 取某职业的满血值，避免测试里写死数字 */
function healerMax(cls: ClassId): number {
  return maxHpFor(cls, 1)
}
