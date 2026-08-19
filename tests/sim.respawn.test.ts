import { describe, it, expect } from 'vitest'
import { stepPlayer } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES } from '../shared/classes'
import { PLAYER_RESPAWN_S, SIM_DT } from '../shared/constants'
import type { Input, PlayerState } from '../shared/types'

const NO_INPUT: Input = { seq: 0, left: false, right: false, jump: false, attack: false, skill: false }

function mkDead(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 1500, y: 300, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: 0, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 40, wuzhu: 300,
    hasSkill: true, inventory: [{ itemId: 'jinchuangyao', count: 2 }],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: PLAYER_RESPAWN_S, dead: true, anim: 'dead',
  }
}

function run(p: PlayerState, steps: number, input: Partial<Input> = {}) {
  const c = CLASSES.jianshi
  const full = { ...NO_INPUT, ...input }
  for (let i = 0; i < steps; i++) {
    stepPlayer(p, full, SIM_DT, BAJUN_EAST, c.speed, c.attackCd, c.skillCd, 0)
  }
}

describe('玩家死亡与复活', () => {
  it('倒计时期间不响应输入', () => {
    const p = mkDead()
    const x0 = p.x
    run(p, 10, { right: true, attack: true })
    expect(p.x).toBe(x0)
    expect(p.anim).toBe('dead')
  })

  it('倒计时走完后在出生点满血复活', () => {
    const p = mkDead()
    // 一步一步跑到复活那一帧为止再断言。复活帧的位置必须精确等于出生点；
    // 再往后每个子步重力都会把他往下带 GRAVITY*SIM_DT² px，多跑几步就没法精确比了。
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
    expect(p.hasSkill).toBe(true)
  })

  it('复活后立刻可以移动', () => {
    const p = mkDead()
    run(p, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    const x0 = p.x
    run(p, 6, { right: true })
    expect(p.x).toBeGreaterThan(x0)
  })
})
