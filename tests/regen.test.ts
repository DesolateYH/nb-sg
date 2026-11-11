import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { regenAll, resolveMobAttack, resolvePlayerAction } from '../server/combatResolve'
import { runTick } from '../server/loop'
import { spawnAllMobs } from '../server/spawner'
import {
  OUT_OF_COMBAT_S, REGEN_INTERVAL_S, REGEN_PER_S, TICK_DT,
} from '../shared/constants'
import { regenStep, regenTickAmount } from '../shared/regen'
import { applyStatus } from '../shared/status'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  spawnAllMobs(room)
  const p = newPlayer('p1', '甲', 'jianshi', room.map)
  room.addPlayer(p, ctx('p1'))
  return { room, p }
}

/** 跑 n 秒的 tick */
function run(room: Room, seconds: number): void {
  for (let i = 0; i < Math.round(seconds / TICK_DT); i++) regenAll(room)
}

/** 让状态跳和恢复走真实世界循环，覆盖二者的先后顺序 */
function runWorld(room: Room, seconds: number): void {
  for (let i = 0; i < Math.round(seconds / TICK_DT); i++) runTick(room)
}

describe('regenStep', () => {
  it('按上限的百分比回，不是按固定点数 —— 固定点数对豪杰（160 血）'
    + '和阴阳士（90 血）快慢差一倍', () => {
    expect(regenStep(200, 1)).toBeCloseTo(200 * REGEN_PER_S)
    expect(regenStep(100, 1)).toBeCloseTo(100 * REGEN_PER_S)
  })

  it('跟时间成正比', () => {
    expect(regenStep(100, 2)).toBeCloseTo(regenStep(100, 1) * 2)
  })

  it('非正或非有限上限、以及非正或非有限 dt 都视为无回血——'
    + '0 上限仍回 1 会给已死者凭空加血，负数会变成隐性扣血', () => {
    expect(regenStep(-100, 1)).toBe(0)
    expect(regenStep(100, -1)).toBe(0)
    expect(regenStep(NaN, 1)).toBe(0)
    expect(regenStep(Infinity, 1)).toBe(0)
    expect(regenStep(100, NaN)).toBe(0)
    expect(regenStep(100, Infinity)).toBe(0)
  })

  it('regenTickAmount 对非法上限返回 0——而不是 Math.max(1,…) 兜底出凭空的 1 点或 NaN', () => {
    expect(regenTickAmount(0)).toBe(0)
    expect(regenTickAmount(-100)).toBe(0)
    expect(regenTickAmount(NaN)).toBe(0)
    expect(regenTickAmount(Infinity)).toBe(0)
  })
})

describe('脱战计时', () => {
  it('挨打就进战斗状态', () => {
    const { room, p } = setup()
    const m = [...room.mobs.values()][0]
    m.x = p.x + 10
    m.y = p.y
    p.hp = 50
    // 怪打人走 resolveMobAttack，这里直接用它的入口
    resolveMobAttack(room, m)
    expect(p.combat).toBeGreaterThan(0)
  })

  it('**打人也算进战斗** —— 只算挨打的话，站着输出的远程职业永远在回血', () => {
    const { room, p } = setup()
    const m = [...room.mobs.values()][0]
    m.x = p.x + 20
    m.y = p.y
    p.targetId = m.id
    resolvePlayerAction(room, p, -1)
    expect(p.combat).toBeCloseTo(OUT_OF_COMBAT_S)
  })

  it('计时会走完', () => {
    const { room, p } = setup()
    p.combat = OUT_OF_COMBAT_S
    run(room, OUT_OF_COMBAT_S + 0.2)
    expect(p.combat).toBe(0)
  })

  it('毒还在跳时不能按最初挨打时间脱战，最后一跳后才重新等恢复', () => {
    const { room, p } = setup()
    const snake = [...room.mobs.values()].find((m) => m.type === 'zhuyeqing')!
    snake.x = p.x + 10
    snake.y = p.y
    p.hp = p.maxHp - 20
    p.regenAcc = REGEN_INTERVAL_S - TICK_DT
    resolveMobAttack(room, snake)
    const afterBite = p.hp
    // 甩掉攻击源，只让那次咬击留下的 6 秒中毒继续结算。
    room.mobs.clear()

    runWorld(room, 9)
    const afterPoison = afterBite - 2 * 3
    expect(p.hp).toBe(afterPoison)
    expect(p.statuses).toEqual([])
    expect(p.combat).toBeGreaterThan(0)
    runWorld(room, 2.5)
    expect(p.hp).toBe(afterPoison)
    runWorld(room, 2)
    expect(p.hp).toBeGreaterThan(afterPoison)
  })

  it.each(['player', 'mob'] as const)('%s 死亡时清空战斗倒计时与恢复零头', (kind) => {
    const { room, p } = setup()
    const entity = kind === 'player' ? p : [...room.mobs.values()][0]
    entity.dead = true
    entity.hp = 0
    entity.combat = OUT_OF_COMBAT_S
    entity.regenAcc = REGEN_INTERVAL_S - TICK_DT

    regenAll(room)

    expect(entity.hp).toBe(0)
    expect(entity.combat).toBe(0)
    expect(entity.regenAcc).toBe(0)
    expect(room.events.filter((e) => e.type === 'heal')).toEqual([])
  })
})

describe('回血', () => {
  it('脱战之后才回', () => {
    const { room, p } = setup()
    p.hp = 40
    p.combat = OUT_OF_COMBAT_S
    run(room, OUT_OF_COMBAT_S - 0.5)
    expect(p.hp).toBe(40)
    run(room, 2)
    expect(p.hp).toBeGreaterThan(40)
  })

  it('回到满就停 —— 不封顶的话血条会越过右端', () => {
    const { room, p } = setup()
    p.hp = p.maxHp - 1
    run(room, 60)
    expect(p.hp).toBe(p.maxHp)
  })

  it('封顶的最后一跳只报告实际恢复量，之后不再发空治疗事件', () => {
    const { room, p } = setup()
    p.hp = p.maxHp - 1
    expect(regenTickAmount(p.maxHp)).toBeGreaterThan(1)

    run(room, 3 * REGEN_INTERVAL_S)

    expect(p.hp).toBe(p.maxHp)
    expect(room.events.filter((e) => e.type === 'heal')).toEqual([
      { type: 'heal', targetId: p.id, amount: 1, x: p.x, y: p.y },
    ])
  })

  it('死人不回 —— 躺着自己站起来的话复活倒计时就没意义了', () => {
    const { room, p } = setup()
    p.dead = true
    p.hp = 0
    run(room, 30)
    expect(p.hp).toBe(0)
  })

  it('满血的人不发治疗事件 —— 每秒一条 +0 会把提示刷满', () => {
    const { room, p } = setup()
    p.hp = p.maxHp
    run(room, 10)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(0)
  })

  it('回血会报出来，但**按整秒一跳** —— 每 tick 一条的话四秒里会冒出'
    + '十九个「+1」，20Hz 的绿字是一片雾', () => {
    const { room, p } = setup()
    p.hp = 10
    run(room, 4)
    const heals = room.events.filter((e) => e.type === 'heal')
    expect(heals.length).toBeGreaterThan(0)
    expect(heals.length).toBeLessThanOrEqual(Math.ceil(4 / REGEN_INTERVAL_S))
    expect(heals[0].type === 'heal' && heals[0].amount).toBe(regenTickAmount(p.maxHp))
  })

  it('回的量对得上 —— 十秒大约回 10 × REGEN_PER_S 的上限', () => {
    const { room, p } = setup()
    p.hp = 10
    run(room, 10)
    const want = 10 + p.maxHp * REGEN_PER_S * 10
    expect(p.hp).toBeGreaterThan(want * 0.85)
    expect(p.hp).toBeLessThan(want * 1.15)
  })
})

describe('怪也回血', () => {
  it('没盯上人时慢慢回 —— 不回的话打两下跑掉、回头再打，'
    + '任何怪都能这么磨死', () => {
    const { room } = setup()
    const m = [...room.mobs.values()][0]
    m.hp = 5
    run(room, 20)
    expect(m.hp).toBeGreaterThan(5)
  })

  it('回到满就停', () => {
    const { room } = setup()
    const m = [...room.mobs.values()][0]
    m.hp = m.maxHp - 1
    run(room, 60)
    expect(m.hp).toBe(m.maxHp)
  })

  it('死了的怪不回 —— 它的血由重生那一步补满', () => {
    const { room } = setup()
    const m = [...room.mobs.values()][0]
    m.dead = true
    m.hp = 0
    run(room, 30)
    expect(m.hp).toBe(0)
  })

  it('正在挨打的怪不回 —— 一边打一边回等于把它的血量凭空调高。'
    + '**不能用 hitstop 判**：一次普通的锁定普攻根本不碰它', () => {
    const { room, p } = setup()
    const m = [...room.mobs.values()][0]
    m.x = p.x + 20
    m.y = p.y
    m.hp = 20
    p.targetId = m.id
    resolvePlayerAction(room, p, -1)
    const after = m.hp
    run(room, 2)
    expect(m.hp).toBe(after)
  })

  it('追魂的后续跳也维持怪的战斗状态，到期后再等脱战恢复', () => {
    const { room } = setup()
    const m = [...room.mobs.values()][0]
    room.mobs.clear()
    room.mobs.set(m.id, m)
    room.players.clear()
    room.clients.clear()
    m.hp = m.maxHp - 1
    m.combat = OUT_OF_COMBAT_S
    m.regenAcc = REGEN_INTERVAL_S - TICK_DT
    // 炽炎袭实际使用的追魂配置；没有活跃攻击源，只推进遗留状态。
    applyStatus(m.statuses, 'zhuihun', 9, 5)

    runWorld(room, 11.5)
    const afterPoison = m.maxHp - 1 - 3 * 5
    expect(m.hp).toBe(afterPoison)
    expect(m.statuses).toEqual([])
    expect(m.combat).toBeGreaterThan(0)
    runWorld(room, 3)
    expect(m.hp).toBe(afterPoison)
    runWorld(room, 2)
    expect(m.hp).toBeGreaterThan(afterPoison)
  })
})
