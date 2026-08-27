import { describe, it, expect } from 'vitest'
import { stepMob } from '../shared/sim'
import { newMob } from '../server/spawner'
import { MOB_SPAWNS, MOBS, SLAM_RADIUS, SLAM_MUL, SLAM_WINDUP_S, SLAM_EVERY } from '../shared/mobs'
import { BAJUN_EAST } from '../shared/map'
import { MOB_R, PLAYER_R, SIM_DT } from '../shared/constants'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { resolveMobAttack, resolveMobSlam } from '../server/combatResolve'
import { buildWorld } from '../server/loop'

const MAP = BAJUN_EAST
const elite = () => newMob(MOB_SPAWNS.find((s) => s.elite)!)
const normal = () => newMob(MOB_SPAWNS.find((s) => !s.elite)!)

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

/** 站到怪的攻击范围里，跑 n 个子步，收集吐出来的动作 */
function run(m: ReturnType<typeof elite>, steps: number) {
  const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
  const acts: string[] = []
  for (let i = 0; i < steps; i++) {
    for (const a of stepMob(m, SIM_DT, MAP, target)) acts.push(a.type)
  }
  return acts
}

describe('守关精英的重击', () => {
  it('普通怪一辈子不重击 —— 那是精英的记号', () => {
    const m = normal()
    expect(run(m, 60 * 30)).not.toContain('slam')
    expect(m.windup).toBe(0)
  })

  it('精英**每第 SLAM_EVERY 次出手**换成重击，不是随机的', () => {
    const m = elite()
    const acts = run(m, 60 * 40).filter((a) => a === 'attack' || a === 'slam')
    expect(acts.length).toBeGreaterThan(SLAM_EVERY)
    // 前 SLAM_EVERY 次里正好一次重击，且落在最后一格
    const head = acts.slice(0, SLAM_EVERY)
    expect(head.filter((a) => a === 'slam')).toHaveLength(1)
    expect(head[SLAM_EVERY - 1]).toBe('slam')
  })

  /**
   * 重击**必须有起手**。没有起手的话它和普通那一下在画面上一模一样，
   * 玩家没有任何机会躲 —— 而「看得出、躲得开」正是这一招存在的全部理由。
   */
  it('起手期间站着不动、不出手，windup 从 SLAM_WINDUP_S 走到 0', () => {
    const m = elite()
    const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
    // 先攒到该重击的那一次
    let acts: string[] = []
    while (acts.filter((a) => a === 'attack').length < SLAM_EVERY - 1) {
      for (const a of stepMob(m, SIM_DT, MAP, target)) acts.push(a.type)
    }
    // 把 CD 清掉，下一步就起手
    m.attackCd = 0
    const x0 = m.x
    stepMob(m, SIM_DT, MAP, target)
    expect(m.windup).toBeGreaterThan(0)
    expect(m.windup).toBeLessThanOrEqual(SLAM_WINDUP_S)

    let fired = 0
    let ticks = 0
    while (m.windup > 0 && ticks < 200) {
      ticks++
      for (const a of stepMob(m, SIM_DT, MAP, target)) if (a.type === 'slam') fired++
    }
    expect(fired).toBe(1)
    expect(m.windup).toBe(0)
    // 起手期间一步都没挪
    expect(m.x).toBeCloseTo(x0, 6)
  })

  it('起手被打断不了，但目标跑开了照样砸 —— 砸的是地方，不是人', () => {
    const m = elite()
    const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
    while (m.windup === 0) stepMob(m, SIM_DT, MAP, target)
    // 目标彻底消失
    let fired = 0
    for (let i = 0; i < 200 && m.windup > 0; i++) {
      for (const a of stepMob(m, SIM_DT, MAP, null)) if (a.type === 'slam') fired++
    }
    expect(fired).toBe(1)
  })

  it('起手时怪的 anim 是 cast —— 客户端靠它认出「正在蓄力」', () => {
    const m = elite()
    const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
    while (m.windup === 0) stepMob(m, SIM_DT, MAP, target)
    expect(m.anim).toBe('cast')
  })

  it('昏迷 / 击退硬直时起手不推进 —— 定住就是定住', () => {
    const m = elite()
    const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
    while (m.windup === 0) stepMob(m, SIM_DT, MAP, target)
    const left = m.windup
    m.hitstop = 1
    for (let i = 0; i < 10; i++) stepMob(m, SIM_DT, MAP, target)
    expect(m.windup).toBe(left)
  })

  it('死了就把起手清掉 —— 尸体不该在读条', () => {
    const m = elite()
    const target = { x: m.x + MOB_R + PLAYER_R + 10, y: m.y }
    while (m.windup === 0) stepMob(m, SIM_DT, MAP, target)
    m.dead = true
    m.hp = 0
    stepMob(m, SIM_DT, MAP, target)
    expect(m.windup).toBe(0)
  })
})

describe('重击的结算', () => {
  function setup() {
    const room = new Room()
    const p = newPlayer('p1', '甲', 'jianshi', room.map)
    p.level = 30
    p.maxHp = 9999
    p.hp = 9999
    room.addPlayer(p, ctx('p1'))
    const m = elite()
    room.mobs.set(m.id, m)
    return { room, p, m }
  }

  it('打的是范围，圈里的人都吃伤害', () => {
    const { room, p, m } = setup()
    p.x = m.x + SLAM_RADIUS - 10
    p.y = m.y
    const before = p.hp
    resolveMobSlam(room, m)
    expect(p.hp).toBeLessThan(before)
  })

  it('圈外一点都不吃 —— 躲得开才有意义', () => {
    const { room, p, m } = setup()
    p.x = m.x + SLAM_RADIUS + PLAYER_R + 40
    p.y = m.y
    const before = p.hp
    resolveMobSlam(room, m)
    expect(p.hp).toBe(before)
  })

  it('比普通那一下疼得多', () => {
    const { room, p, m } = setup()
    p.x = m.x + 20
    p.y = m.y
    const h0 = p.hp
    resolveMobAttack(room, m)
    const normalDmg = h0 - p.hp
    p.hp = h0
    resolveMobSlam(room, m)
    const slamDmg = h0 - p.hp
    expect(slamDmg).toBeGreaterThan(normalDmg * 1.5)
    expect(SLAM_MUL).toBeGreaterThan(1)
  })

  it('死人不吃重击', () => {
    const { room, p, m } = setup()
    p.x = m.x + 20
    p.y = m.y
    p.dead = true
    p.hp = 0
    resolveMobSlam(room, m)
    expect(p.hp).toBe(0)
  })
})

describe('起手要进协议', () => {
  it('MobNet 带 windup —— 客户端要靠它画地上那个预警圈', () => {
    const room = new Room()
    const m = elite()
    room.mobs.set(m.id, m)
    m.windup = SLAM_WINDUP_S
    const net = buildWorld(room).mobs.find((x) => x.id === m.id)!
    expect(net.windup).toBeCloseTo(SLAM_WINDUP_S, 2)
  })

  it('不在起手时是 0，不发多余的数', () => {
    const room = new Room()
    const m = elite()
    room.mobs.set(m.id, m)
    expect(buildWorld(room).mobs[0].windup).toBe(0)
  })
})

describe('数值边界', () => {
  it('重击范围比普通攻击范围大得多，才谈得上「躲」', () => {
    expect(SLAM_RADIUS).toBeGreaterThan(MOBS.hongdiao.attackRange * 1.5)
  })

  it('起手时间够看清 —— 半秒以下人反应不过来', () => {
    expect(SLAM_WINDUP_S).toBeGreaterThanOrEqual(0.8)
  })
})
