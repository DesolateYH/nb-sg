import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newMob } from '../server/spawner'
import {
  applyAllyArea, applyAllyHeal, applyDispel, applyMobStatusTick, applyPlayerStatusTick,
  placeArrowField, placeTrapField, resolveMobAttack,
  resolvePlayerAction, stepFields, stepProjectiles,
} from '../server/combatResolve'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { CLASSES, CLASS_IDS, attackRangeOf, damageOf, maxHpFor, powerFor } from '../shared/classes'
import { stepMob } from '../shared/sim'
import { buildWorld } from '../server/loop'
import { STATUSES, applyStatus, moveMulOf, tickStatuses } from '../shared/status'
import { MOB_R, PLAYER_R, SIM_DT, TICK_DT } from '../shared/constants'
import type { ClassId, PlayerState, ProjectileState } from '../shared/types'

/**
 * 第 2 轮之前每职业只有一招，测试里写的是 CLASSES[x].skill。
 * 现在招式在 moves 里，那一招各自落在这些槽位上：
 * 剑荡八荒 6 / 霸王斧 0 / 狂炎涌 1 / 真元入体 1 / 灵脉结络 0 / 箭阵 0。
 * 顺带记下各自的解锁等级 —— resolvePlayerAction 会查 move.level > p.level。
 */
const SKILL_SLOT: Record<ClassId, number> = {
  jianshi: 6, haojie: 0, yinyangshi: 1, xianshushi: 2, huanling: 1, youxia: 0,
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

/**
 * 锁定制下 targeted 与 projectile 两个原型都从 p.targetId 取目标，
 * 没设就直接 return。所以 setup 默认帮你锁上——忘了锁的话
 * 测试会安静地测到「什么都没发生」。
 */
function setup(cls: ClassId, mobIndex = 0) {
  const room = new Room()
  const p = newPlayer('p1', '甲', cls, room.map)
  // 等级拉到那一招的解锁门槛 —— resolvePlayerAction 会查 move.level > p.level
  p.level = SKILL_LEVEL[cls]
  p.maxHp = maxHpFor(cls, p.level)
  p.hp = p.maxHp
  room.addPlayer(p, ctx('p1'))
  const m = newMob(MOB_SPAWNS[mobIndex])
  // **把怪的血拉高**：25 级剑侍一下剑荡八荒 150 点，竹叶青只有 40 血会当场死，
  // 那些断言「血 = maxHp − 伤害」的用例就没法验伤害了。断言里一律用 m.maxHp
  m.maxHp = 9999
  m.hp = 9999
  room.mobs.set(m.id, m)
  p.targetId = m.id
  return { room, p, m }
}

describe('剑侍 剑荡八荒（self_aoe）', () => {
  it('半径内的怪全部受伤并被击退', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    const spec = CLASSES.jianshi.moves[6].spec
    if (spec.kind !== 'self_aoe') throw new Error('应为 self_aoe')
    expect(m.hp).toBe(m.maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
    expect(Math.hypot(m.vx, m.vy)).toBeGreaterThan(0)
  })

  it('不看朝向，身后的怪也打得到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x + 40
    p.y = m.y
    p.facing = 0 // 朝正东，怪在正西
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    expect(m.hp).toBeLessThan(m.maxHp)
  })

  it('半径外打不到', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 400
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    expect(m.hp).toBe(m.maxHp)
  })

  it('击退方向是「施法者 → 怪」，两轴都推', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 30
    p.y = m.y - 30
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    expect(m.vx).toBeGreaterThan(0)
    expect(m.vy).toBeGreaterThan(0)
  })

  it('击退真的把怪推走，而不是被 AI 在下一子步覆盖掉', () => {
    const { room, p, m } = setup('jianshi')
    p.x = m.x - 40
    p.y = m.y
    const x0 = m.x
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    // 硬直是击退能生效的前提。它走 hitstop 而不是状态 ——
    // 物理表现不该在怪头上闪一个「昏」字图标
    expect(m.hitstop).toBeGreaterThan(0)
    expect(m.statuses).toEqual([])

    // 让怪自己跑几个子步：AI 不能在硬直期间接管速度
    for (let i = 0; i < 6; i++) stepMob(m, SIM_DT, room.map, { x: p.x, y: p.y })
    expect(m.x).toBeGreaterThan(x0 + 5)
  })
})

describe('剑侍 横剑击（targeted）', () => {
  it('锁定目标在射程内即必中', () => {
    const { room, p, m } = setup('jianshi')
    const spec = CLASSES.jianshi.attack.spec
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(m.maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
  })

  it('超出射程不结算', () => {
    const { room, p, m } = setup('jianshi')
    const spec = CLASSES.jianshi.attack.spec
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    p.x = m.x - (spec.range + PLAYER_R + MOB_R + 5)
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(m.maxHp)
  })

  it('没有锁定目标时什么都不发生', () => {
    const { room, p, m } = setup('jianshi')
    p.targetId = null
    p.x = m.x - 10
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    expect(m.hp).toBe(m.maxHp)
  })
})

describe('阴阳士 炽炎袭（projectile）', () => {
  it('普攻生成一颗朝目标飞的弹丸', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 200
    p.y = m.y
    resolvePlayerAction(room, p, -1)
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
    resolvePlayerAction(room, p, -1)

    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBeLessThan(m.maxHp)
  })

  it('追踪弹会拐弯：目标横向挪开也打得到', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 150
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    // 弹丸出膛后把怪挪到侧面
    m.y += 90
    for (let i = 0; i < 60 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.hp).toBeLessThan(m.maxHp)
  })

  it('弹丸超过射程自行消失，不造成伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    // 600 > maxRange 224，弹丸飞够 224 就没了
    p.x = m.x - 600
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    for (let i = 0; i < 200 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(room.projectiles.size).toBe(0)
    expect(m.hp).toBe(m.maxHp)
  })
})

describe('仙术士 水瀑（projectile）', () => {
  it('普攻是官方 1 级的水瀑，水蓝弹道，不带减速', () => {
    const { room, p, m } = setup('xianshushi')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    const pr = [...room.projectiles.values()][0]
    expect(pr.kind).toBe('shuipu')
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(m.hp).toBeLessThan(m.maxHp)
    // 官方没给水瀑挂任何异常
    expect(m.statuses).toEqual([])
  })
})

describe('招式 applies 漏传 mag（生产桥梁）', () => {
  it('弹丸命中挂减速但不填 mag 时，移速仍是 1 而不是 0', () => {
    // StatusApply.mag 是可选的，而 combatResolve 的 applyAll 是招式与状态系统
    // 唯一的生产衔接点。它曾经写成 `a.mag ?? 0`，把 applyStatus 的效果感知
    // 缺省整个绕过去：moveMul 状态拿到 mag = 0，moveMulOf 返回 0，
    // 中招的人被钉在原地 —— 正是上一轮声称修掉的那个 bug。
    const { room, m } = setup('yinyangshi')
    const pr: ProjectileState = {
      id: 'pr-mag-test',
      kind: 'hanbing',
      ownerId: 'p1',
      targetId: null,
      x: m.x,
      y: m.y,
      vx: 0,
      vy: 0,
      radius: 6,
      damage: 1,
      applies: [{ id: 'jiansu', duration: 2 }],
      traveled: 0,
      maxRange: 100,
    }
    room.projectiles.set(pr.id, pr)

    stepProjectiles(room)

    expect(room.projectiles.size).toBe(0)
    expect(m.statuses.map((s) => s.id)).toEqual(['jiansu'])
    expect(moveMulOf(m.statuses)).toBe(1)
  })
})

describe('阴阳士 狂炎涌（ground_aoe）', () => {
  it('落点由点击给出，圆形范围内结算伤害', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.moves[1].spec
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x, m.y)
    expect(m.hp).toBe(m.maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
  })

  it('落点在反方向时打不到', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.moves[1].spec
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    p.x = m.x - spec.range
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x - spec.range, p.y)
    expect(m.hp).toBe(m.maxHp)
  })

  /**
   * tx/ty 来自客户端命令，是不受信任的。服务端必须把落点夹回射程内，
   * 否则改客户端就能全图落雷。
   */
  it('落点超出射程时被服务端夹回射程边缘，够不到远处的怪', () => {
    const { room, p, m } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.moves[1].spec
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    // 玩家离怪 2 倍射程，却谎报落点就在怪身上
    p.x = m.x - spec.range * 2
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x, m.y)
    // 夹到 range 处，离怪还有 range 远，radius 80 够不到
    expect(m.hp).toBe(m.maxHp)
  })
})

describe('仙术士 真元入体（ally_buff + 再生状态）', () => {
  const spec = CLASSES.xianshushi.moves.find((m) => m.name === '真元入体')!.spec
  if (spec.kind !== 'ally_buff') throw new Error('应为 ally_buff')
  const buff = spec.applies[0]
  const interval = STATUSES.zaisheng.interval!

  /**
   * 推进一个人的再生：tick 状态、把跳交给服务端结算。
   * 这就是 runTick 里 applyInputs 那条路的最小复现——
   * 原来这块是 stepRegens 一个函数包办的，现在拆成
   * 「sim 吐 statusTick、服务端结算」两步（和普攻同一条分工）。
   */
  function pumpRegen(room: Room, p: PlayerState, seconds: number): void {
    const steps = Math.round(seconds / SIM_DT)
    for (let i = 0; i < steps; i++) {
      for (const t of tickStatuses(p.statuses, SIM_DT)) {
        applyPlayerStatusTick(room, p, t)
      }
    }
  }

  /** 建一个只有治疗者与一个队友的房间，避免怪来打断计数 */
  function healRoom(healerHp: number, allyHp: number, allyOffset: number) {
    const room = new Room()
    const healer = newPlayer('h', '奶', 'xianshushi', room.map)
    // 真元入体是官方 5 级招式
    healer.level = SKILL_LEVEL.xianshushi
    healer.maxHp = maxHpFor('xianshushi', healer.level)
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
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    expect(healer.statuses.map((s) => s.id)).toEqual(['zaisheng'])
    expect(ally.statuses).toEqual([])
  })

  it('不是瞬间回血：放完的那一刻血量没变', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    expect(healer.hp).toBe(40)
  })

  it('每 interval 秒回一跳，并发一条 heal 事件', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    pumpRegen(room, healer, interval)
    expect(healer.hp).toBe(40 + buff.mag!)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(1)
  })

  it('持续时间内跳完该跳的次数就停 —— 最后一跳不能被浮点余量吃掉', () => {
    const { room, healer } = healRoom(20, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    pumpRegen(room, healer, buff.duration)
    expect(healer.statuses).toEqual([])
    const pulses = Math.floor(buff.duration / interval)
    expect(pulses).toBe(4)
    expect(healer.hp).toBe(Math.min(healer.maxHp, 20 + buff.mag! * pulses))
  })

  it('回复不会超过上限', () => {
    const { room, healer } = healRoom(maxHpFor('xianshushi', SKILL_LEVEL.xianshushi) - 2, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    pumpRegen(room, healer, buff.duration)
    expect(healer.hp).toBe(healer.maxHp)
  })

  it('射程外的队友挑不上', () => {
    const { room, healer, ally } = healRoom(40, 30, spec.range + 200)
    // 把治疗者自己挪成满血，让最近的候选只剩远处那个队友
    healer.hp = healer.maxHp
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    expect(ally.statuses).toEqual([])
  })

  it('目标死了就不再回血', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    healer.dead = true
    const hp0 = healer.hp
    pumpRegen(room, healer, buff.duration)
    expect(healer.hp).toBe(hp0)
  })

  it('重复施放是刷新而不是叠加', () => {
    const { room, healer } = healRoom(40, 30, 60)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    pumpRegen(room, healer, interval)
    resolvePlayerAction(room, healer, SKILL_SLOT[healer.cls])
    expect(healer.statuses.filter((s) => s.id === 'zaisheng')).toHaveLength(1)
    expect(healer.statuses[0].remain).toBe(buff.duration)
  })
})

describe('豪杰 霸王斧（targeted + 昏迷）', () => {
  it('命中的怪进入 2 秒昏迷', () => {
    const { room, p, m } = setup('haojie')
    p.x = m.x - 30
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    expect(m.statuses).toEqual([{ id: 'hunmi', remain: 2, mag: 0, acc: 0, stacks: 1 }])
  })
})

describe('等级不够时', () => {
  it('resolvePlayerAction 不结算那一招 —— 剑荡八荒是官方 25 级', () => {
    const { room, p, m } = setup('jianshi')
    // setup 把等级拉到了 25，这里压回 1
    p.level = 1
    p.x = m.x - 40
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls])
    expect(m.hp).toBe(m.maxHp)
  })
})

describe('唤灵 灵脉结络（line_aoe）', () => {
  it('前方线上的怪受伤并被减速', () => {
    const { room, p, m } = setup('huanling')
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵脉结络')!.spec
    if (spec.kind !== 'line_aoe') throw new Error('应为 line_aoe')
    p.x = m.x - 100
    p.y = m.y
    // 方向朝怪（正东）
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x, m.y)
    expect(m.hp).toBe(m.maxHp - damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul))
    // 减速的幅度现在真的生效（原来 slow 是布尔的，幅度被 SLOW_FACTOR 吃掉）
    const slow = m.statuses.find((s) => s.id === 'jiansu')
    expect(slow?.mag).toBe(spec.applies![0].mag)
    expect(slow?.remain).toBe(spec.applies![0].duration)
  })

  it('方向反了就打不到 —— 线形技能要瞄', () => {
    const { room, p, m } = setup('huanling')
    p.x = m.x - 100
    p.y = m.y
    // 朝西放，怪在东边
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x - 200, p.y)
    expect(m.hp).toBe(m.maxHp)
  })

  it('一条线同时打到多只怪', () => {
    const { room, p, m } = setup('huanling')
    const second = newMob({ id: 'mline', type: 'zhuyeqing', x: 0, y: 0 })
    second.x = m.x + 80
    second.y = m.y
    room.mobs.set(second.id, second)

    p.x = m.x - 60
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x, m.y)
    expect(m.hp).toBeLessThan(m.maxHp)
    expect(second.hp).toBeLessThan(second.maxHp)
  })

  /**
   * tx/ty 是不受信任的客户端输入。线形技能只从它取**方向**，
   * 长度一律是 spec.range —— 否则谎报一个很远的点就能拉长射程。
   */
  it('谎报很远的方向点也拉不长射程', () => {
    const { room, p, m } = setup('huanling')
    const spec = CLASSES.huanling.moves.find((m) => m.name === '灵脉结络')!.spec
    if (spec.kind !== 'line_aoe') throw new Error('应为 line_aoe')
    // 怪放在射程之外
    p.x = m.x - (spec.range + MOB_R + 40)
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x * 10, m.y)
    expect(m.hp).toBe(m.maxHp)
  })

  it('普攻铃鸣是追踪弹道，金色', () => {
    const { room, p, m } = setup('huanling')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, -1)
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
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], 1330, 1240)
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
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x + 100, p.y)
    const first = [...room.fields.keys()][0]
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x - 100, p.y)
    expect(room.fields.size).toBe(1)
    expect([...room.fields.keys()][0]).not.toBe(first)
  })

  it('放置点超出射程时被服务端夹回射程边缘', () => {
    const { room, p } = setup('youxia')
    const spec = CLASSES.youxia.moves[0].spec
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x + spec.range * 5, p.y)
    const f = [...room.fields.values()][0]
    expect(Math.hypot(f.x - p.x, f.y - p.y)).toBeCloseTo(spec.range, 2)
  })

  it('阵法会自动攻击范围内的怪，按 interval 出手', () => {
    const { room, p, m } = setup('youxia')
    const spec = CLASSES.youxia.moves[0].spec
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    // 阵法直接罩在怪身上
    p.x = m.x - 100
    p.y = m.y
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], m.x, m.y)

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
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x, p.y)
    const hp0 = m.hp
    for (let i = 0; i < 40; i++) stepFields(room)
    expect(m.hp).toBe(hp0)
  })

  it('存活时间走完自动消失', () => {
    const { room, p } = setup('youxia')
    const spec = CLASSES.youxia.moves[0].spec
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    resolvePlayerAction(room, p, SKILL_SLOT[p.cls], p.x + 100, p.y)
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

describe('怪给玩家上状态', () => {
  /** 一个只有一名玩家与一只指定怪的房间，怪贴在玩家身上 */
  function biteRoom(type: 'zhuyeqing' | 'xiaomihou') {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    room.addPlayer(p, ctx('p1'))
    const sp = MOB_SPAWNS.find((s) => s.type === type)!
    const m = newMob(sp)
    m.x = p.x + 10
    m.y = p.y
    room.mobs.set(m.id, m)
    return { room, p, m }
  }

  it('竹叶青咬中玩家会上中毒', () => {
    const { room, p, m } = biteRoom('zhuyeqing')
    resolveMobAttack(room, m)
    expect(p.statuses.map((s) => s.id)).toEqual(['zhongdu'])
  })

  it('小猕猴不上毒 —— 只有蛇有毒', () => {
    const { room, p, m } = biteRoom('xiaomihou')
    resolveMobAttack(room, m)
    expect(p.statuses).toEqual([])
    // 但伤害照常
    expect(p.hp).toBeLessThan(p.maxHp)
  })

  it('中毒的数值是 demo 自创的 3 / 6', () => {
    // 怪物数值官方缺（考据文档 §5 第 2 条），这三个数补上考据后要重新校准
    expect(MOBS.zhuyeqing.applies).toEqual([{ id: 'zhongdu', duration: 6, mag: 3 }])
  })

  it('连续咬是刷新而不是叠加', () => {
    const { room, p, m } = biteRoom('zhuyeqing')
    resolveMobAttack(room, m)
    tickStatuses(p.statuses, 1)
    resolveMobAttack(room, m)
    expect(p.statuses).toHaveLength(1)
    expect(p.statuses[0].remain).toBe(6)
  })
})

describe('状态跳的结算', () => {
  it('dot 扣血并发 damage 事件', () => {
    const { room, p } = setup('jianshi')
    const hp0 = p.hp
    applyPlayerStatusTick(room, p, { id: 'zhongdu', effect: 'dot', amount: 3 })
    expect(p.hp).toBe(hp0 - 3)
    expect(room.events.some((e) => e.type === 'damage' && e.targetId === p.id)).toBe(true)
  })

  it('regen 回血且不超过上限', () => {
    const { room, p } = setup('jianshi')
    p.hp = p.maxHp - 5
    applyPlayerStatusTick(room, p, { id: 'zaisheng', effect: 'regen', amount: 18 })
    expect(p.hp).toBe(p.maxHp)
  })

  it('dot 能把玩家打死 —— 中毒致死走的是同一条 hurtPlayer', () => {
    const { room, p } = setup('jianshi')
    p.hp = 2
    applyPlayerStatusTick(room, p, { id: 'zhongdu', effect: 'dot', amount: 3 })
    expect(p.hp).toBe(0)
    expect(p.dead).toBe(true)
  })

  it('再生跳回血 —— 状态系统是通用的，怪也不该只认 dot', () => {
    // applyMobStatusTick 的注释声称「按 effect 分派而不是假定只有 dot」，
    // 代码原来只写了 dot 分支：怪身上的再生跳会被静默丢掉。
    const { room, m } = setup('jianshi')
    m.hp = m.maxHp - 10
    applyMobStatusTick(room, m, { id: 'zaisheng', effect: 'regen', amount: 5 })
    expect(m.hp).toBe(m.maxHp - 5)
  })

  it('炽炎袭命中后怪身上有追魂，之后不出手血也会掉', () => {
    const { room, p, m } = setup('yinyangshi')
    p.x = m.x - 120
    p.y = m.y
    resolvePlayerAction(room, p, -1)
    for (let i = 0; i < 40 && room.projectiles.size > 0; i++) stepProjectiles(room)
    const zhuihun = m.statuses.find((s) => s.id === 'zhuihun')
    expect(zhuihun?.mag).toBe(5)   // 官方 20 ÷ K

    // 不再出手，只推进状态：血必须继续掉
    const hp0 = m.hp
    for (let i = 0; i < Math.round(3 / SIM_DT); i++) {
      for (const t of tickStatuses(m.statuses, SIM_DT)) {
        applyMobStatusTick(room, m, t)
      }
    }
    expect(m.hp).toBe(hp0 - 5)
  })
})

describe('ally_heal（己方单体瞬回）', () => {
  it('给射程内最近的己方回血，只回一个', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = 10
    b.hp = 10
    b.x = a.x + 60
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(a.hp).toBe(41)
    expect(b.hp).toBe(10)
  })

  it('满血的治疗者不再把治疗浪费在自己身上，改给射程内血最少的队友', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = a.maxHp
    b.hp = 10
    b.x = a.x + 60
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(a.hp).toBe(a.maxHp)
    expect(b.hp).toBe(41)
  })

  it('切磋对手是敌人：残血对手不会被己方单体治疗选中', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = a.maxHp
    b.hp = 10
    b.x = a.x + 60
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(b.hp).toBe(10)
  })

  it('场外的治疗者不能越过切磋给正在切磋的队友回血', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    const c = newPlayer('c', '丙', 'haojie', room.map)
    a.hp = a.maxHp
    b.hp = 10
    c.hp = 20
    b.x = a.x + 60
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    room.addPlayer(c, ctx('c'))
    handleDuelRequest(room, 'b', 'c')
    handleDuelAccept(room, 'c')
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(b.hp).toBe(10)
  })

  it('不超过上限，并发一条 heal 事件', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    a.hp = a.maxHp - 5
    room.addPlayer(a, ctx('a'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 88 })
    expect(a.hp).toBe(a.maxHp)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(1)
  })

  it('射程外挑不上', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = a.maxHp     // 自己满血，让最近的候选只剩远处的乙
    b.hp = 10
    b.x = a.x + 900
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(b.hp).toBe(10)
  })
})

describe('切磋中的阵法', () => {
  it('切磋里箭阵也会射对手 —— 否则游侠这一招在切磋里是空按钮', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'youxia', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.x = 1000
    a.y = 1000
    b.x = 1040
    b.y = 1000
    const hp0 = b.hp
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    const spec = CLASSES.youxia.moves[0].spec
    if (spec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    placeArrowField(room, a, spec, 1040, 1000)
    stepFields(room)
    expect(b.hp).toBeLessThan(hp0)
  })
})

describe('dispel（太极清灵术）', () => {
  it('清掉范围内己方的不利状态，留下有益的', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    room.addPlayer(a, ctx('a'))
    applyStatus(a.statuses, 'zhongdu', 6, 3)      // 有害
    applyStatus(a.statuses, 'fuzu', 5, 0.5)       // 有害
    applyStatus(a.statuses, 'zaisheng', 12, 18)   // 有益
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    expect(a.statuses.map((s) => s.id)).toEqual(['zaisheng'])
  })

  it('清掉不利状态后给施法者报一句，20 秒 CD 的技能不能毫无反馈', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    applyStatus(a.statuses, 'zhongdu', 6, 3)
    applyStatus(a.statuses, 'fuzu', 5, 0.5)
    applyStatus(a.statuses, 'zaisheng', 12, 18)
    room.addPlayer(a, ctx('a'))
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    const notices = room.events.filter((e) => e.type === 'notice')
    expect(notices).toHaveLength(1)
    expect(notices[0]).toMatchObject({ playerId: 'a' })
    if (notices[0].type === 'notice') expect(notices[0].text).toContain('2')
  })

  it('范围外的队友不受影响', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    b.x = a.x + 900
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyStatus(b.statuses, 'zhongdu', 6, 3)
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    expect(b.statuses.map((s) => s.id)).toEqual(['zhongdu'])
  })

  it('状态里混进未知 id 也不抛错 —— 未知的保留，只清已知有害', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    room.addPlayer(a, ctx('a'))
    applyStatus(a.statuses, 'zhongdu', 6, 3)      // 有害，该清
    // 运行时快照/旧存档不受类型约束：未知 id 可能直接出现在列表里
    a.statuses.push({ id: 'not_a_real_status', remain: 5, mag: 0, acc: 0, stacks: 1 } as any)
    expect(() => applyDispel(room, a, { kind: 'dispel', radius: 336 })).not.toThrow()
    expect(a.statuses.map((s) => s.id)).toEqual(['not_a_real_status'])
  })
})

describe('trap_field（旋箭阵）', () => {
  const trapSpec = {
    kind: 'trap_field' as const, range: 264, radius: 70,
    applies: [{ id: 'xuanyun' as const, duration: 2 }], duration: 12,
  }

  it('放下来是一座 trap 阵法，不带伤害', () => {
    const { room, p } = setup('youxia')
    placeTrapField(room, p, trapSpec, p.x + 100, p.y)
    const f = [...room.fields.values()][0]
    expect(f.kind).toBe('trap')
    expect(f.damage).toBe(0)
  })

  it('敌人触碰即眩晕，阵法立刻消失（官方明文）', () => {
    const { room, p, m } = setup('youxia')
    // 站到怪旁边：放置距离只有 264，而刷怪点离出生点可以有一千多 px，
    // 隔那么远放会被夹到射程端点上，压根碰不到怪
    p.x = m.x - 100
    p.y = m.y
    placeTrapField(room, p, trapSpec, m.x, m.y)
    expect(room.fields.size).toBe(1)
    stepFields(room)
    expect(m.statuses.map((s) => s.id)).toContain('xuanyun')
    expect(room.fields.size).toBe(0)
  })

  /**
   * 没有 kind 的话，箭阵（自动炮台）与旋箭阵（绊索）在客户端长得一模一样
   * —— 两个机制完全不同的东西看起来一样，玩家没法从画面上分辨该不该躲。
   */
  it('阵法进快照时带着 kind —— 客户端要靠它区分自动炮台与绊索', () => {
    const { room, p } = setup('youxia')
    placeTrapField(room, p, trapSpec, p.x + 100, p.y)
    expect(buildWorld(room).fields[0].kind).toBe('trap')
  })

  it('没人踩就一直等到 duration 走完', () => {
    const { room, p } = setup('youxia')
    // 放到没有怪的空地
    placeTrapField(room, p, trapSpec, room.map.spawnX, room.map.spawnY - 600)
    for (let i = 0; i < Math.ceil(trapSpec.duration / TICK_DT) - 2; i++) stepFields(room)
    expect(room.fields.size).toBe(1)
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(room.fields.size).toBe(0)
  })
})

describe('切磋期间的状态跳', () => {
  function duelRoom() {
    const room = new Room()
    const a = newPlayer('a', '甲', 'jianshi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.x = 1200
    a.y = 1200
    b.x = 1240
    b.y = 1200
    b.hp = 60
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    return { room, a, b }
  }

  it('切磋里中毒tick打不死人，到1结束并还原开打时的血', () => {
    const { room, b } = duelRoom()
    applyPlayerStatusTick(room, b, { id: 'zhongdu', effect: 'dot', amount: 100 })
    expect(b.dead).toBe(false)
    expect(room.duelOf('a')).toBeNull()
    expect(b.hp).toBe(60)
  })

  it('切磋里中毒tick小额照常扣血，不提前结束', () => {
    const { room, b } = duelRoom()
    applyPlayerStatusTick(room, b, { id: 'zhongdu', effect: 'dot', amount: 5 })
    expect(b.dead).toBe(false)
    expect(b.hp).toBe(55)
    expect(room.duelOf('a')).not.toBeNull()
  })

  it('太极清灵术不替切磋对手清毒', () => {
    const { room, a, b } = duelRoom()
    applyStatus(b.statuses, 'zhongdu', 6, 3)
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    expect(b.statuses.map((s) => s.id)).toContain('zhongdu')
  })

  it('切磋结束清场外状态时未知 id 也不抛错 —— 未知的保留', () => {
    const { room, a } = duelRoom()
    applyStatus(a.statuses, 'zhongdu', 6, 3)
    a.statuses.push({ id: 'not_a_real_status', remain: 5, mag: 0, acc: 0, stacks: 1 } as any)
    expect(() => room.endDuel('a')).not.toThrow()
    expect(a.statuses.map((s) => s.id)).toEqual(['not_a_real_status'])
  })
})

describe('ally_area（己方群体瞬回）', () => {
  /**
   * 与太极清灵术同一条判据：切磋对手是敌人不是己方。
   * `ally_area` 当前没有招式在用（官方天降甘霖未实现），但它是战斗结算表面
   * 的一部分，下次有人加这一招时这条回归要挡住「白送对手一瓶药」。
   */
  it('不替切磋对手回血', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.x = 1200
    a.y = 1200
    b.x = 1240
    b.y = 1200
    a.hp = 10
    b.hp = 10
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    applyAllyArea(room, a, { kind: 'ally_area', radius: 336, heal: 31 })
    expect(a.hp).toBe(41)
    expect(b.hp).toBe(10)
  })

  it('范围内多个己方都回血', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.x = 1200
    a.y = 1200
    b.x = 1240
    b.y = 1200
    a.hp = 10
    b.hp = 20
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyArea(room, a, { kind: 'ally_area', radius: 336, heal: 31 })
    expect(a.hp).toBe(41)
    expect(b.hp).toBe(51)
  })
})
