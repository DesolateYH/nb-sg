import { describe, it, expect } from 'vitest'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, maxHpFor } from '../shared/classes'
import { PLAYER_RESPAWN_S, SIM_DT } from '../shared/constants'
import type { Command, PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

const CTX: StepCtx = {
  dt: SIM_DT,
  map: BAJUN_EAST,
  speed: CLASSES.jianshi.speed,
  attackCd: attackCdFor('jianshi', 1),
      attackRange: attackRangeOf('jianshi'),
  rangeSlack: 0,
  targetPos: null,
}

function mkDead(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi', visited: ['cun'],
    x: 1500, y: 300, vx: 0, vy: 0, facing: 0,
    hp: 0, maxHp: maxHpFor('jianshi', 1), level: 1, exp: 40, wuzhu: 300,
    inventory: [{ itemId: 'jinchuangyao', count: 2 }],
    equipped: emptyEquipped(),
  bounty: null,
  stats: emptyStats(),
  combat: 0,
  regenAcc: 0,
    moveTarget: null, path: [], targetId: null, castTarget: null, castSlot: -1,
    attackCd: 0, skillCds: [0,0,0,0,0,0,0], statuses: [], castRemain: 0,
    respawn: PLAYER_RESPAWN_S, dead: true, anim: 'dead',
  }
}

/** 第一个子步喂命令，其余喂 null——与真实输入流一致 */
function run(p: PlayerState, steps: number, cmd: Command | null = null) {
  for (let i = 0; i < steps; i++) stepPlayer(p, i === 0 ? cmd : null, CTX)
}

describe('玩家死亡与复活', () => {
  it('倒计时期间不响应输入', () => {
    const p = mkDead()
    const x0 = p.x
    run(p, 10, { type: 'moveTo', x: 1900, y: 300 })
    expect(p.x).toBe(x0)
    expect(p.anim).toBe('dead')
  })

  it('倒计时走完后在出生点满血复活', () => {
    const p = mkDead()
    // 一步一步跑到复活那一帧为止再断言：复活帧的位置必须精确等于出生点
    let steps = 0
    while (p.dead && steps < 600) { run(p, 1); steps++ }
    expect(p.dead).toBe(false)
    // 倒计时长度就是 PLAYER_RESPAWN_S，浮点累加误差不超过一个子步
    expect(steps * SIM_DT).toBeGreaterThanOrEqual(PLAYER_RESPAWN_S)
    expect(steps * SIM_DT).toBeLessThan(PLAYER_RESPAWN_S + 2 * SIM_DT)
    expect(p.hp).toBe(p.maxHp)
    expect(p.x).toBe(BAJUN_EAST.spawnX)
    expect(p.y).toBe(BAJUN_EAST.spawnY)
  })

  it('复活不掉经验、不掉五铢、不掉背包', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    expect(p.exp).toBe(40)
    expect(p.wuzhu).toBe(300)
    expect(p.inventory).toEqual([{ itemId: 'jinchuangyao', count: 2 }])
  })

  it('复活后立刻可以移动', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    const x0 = p.x
    // 复活在中心村，往东走 300 是视线直连的
    run(p, 20, { type: 'moveTo', x: x0 + 300, y: p.y })
    expect(p.x).toBeGreaterThan(x0)
  })
})
