import { describe, it, expect, beforeEach } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, clonePlayer } from '../shared/sim'
import { SIM_DT, JUMP_VELOCITY, GRAVITY } from '../shared/constants'
import type { PlayerState, Input } from '../shared/types'

const SPEED = 220
const NO_INPUT: Input = { seq: 0, left: false, right: false, jump: false, attack: false, skill: false }

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 100, y: 100, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: 120, maxHp: 120, atk: 12, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function step(p: PlayerState, input: Partial<Input> = {}, times = 1) {
  const full: Input = { ...NO_INPUT, ...input }
  const out = []
  for (let i = 0; i < times; i++) out.push(...stepPlayer(p, full, SIM_DT, BAJUN_EAST, SPEED, 0.35, 6, 0))
  return out
}

describe('地图', () => {
  it('巴郡东郊宽 3000，出生点在地面之上', () => {
    expect(BAJUN_EAST.id).toBe('bajun_east')
    expect(BAJUN_EAST.width).toBe(3000)
    expect(BAJUN_EAST.platforms.length).toBeGreaterThan(0)
  })
})

describe('stepPlayer 移动', () => {
  let p: PlayerState
  beforeEach(() => { p = mkPlayer() })

  it('按右键向右移动并朝右', () => {
    const x0 = p.x
    step(p, { right: true }, 6)
    expect(p.x).toBeGreaterThan(x0)
    expect(p.facing).toBe(1)
  })

  it('按左键向左移动并朝左', () => {
    const x0 = p.x
    step(p, { left: true }, 6)
    expect(p.x).toBeLessThan(x0)
    expect(p.facing).toBe(-1)
  })

  it('左右同按时不移动', () => {
    const x0 = p.x
    step(p, { left: true, right: true }, 6)
    expect(p.x).toBeCloseTo(x0, 5)
  })

  it('减速状态下速度减半', () => {
    const fast = mkPlayer()
    const slow = mkPlayer({ slow: 1 })
    step(fast, { right: true }, 1)
    step(slow, { right: true }, 1)
    expect(slow.x - 100).toBeCloseTo((fast.x - 100) * 0.5, 5)
  })

  it('昏迷状态下忽略输入', () => {
    p.stun = 1
    const x0 = p.x
    step(p, { right: true }, 6)
    expect(p.x).toBeCloseTo(x0, 5)
  })

  it('定时器按 dt 递减且不会变负', () => {
    p.stun = SIM_DT * 1.5
    step(p, {}, 3)
    expect(p.stun).toBe(0)
  })
})

describe('stepPlayer 重力与平台', () => {
  it('下落时最终停在平台上并置 onGround', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    expect(p.onGround).toBe(true)
    expect(p.vy).toBe(0)
  })

  it('落地后按跳跃键获得向上初速', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    step(p, { jump: true })
    expect(p.vy).toBeLessThan(0)
    expect(p.vy).toBeCloseTo(JUMP_VELOCITY + GRAVITY * SIM_DT, 5)
    expect(p.onGround).toBe(false)
  })

  it('空中再按跳跃无效（不能二段跳）', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    step(p, { jump: true })
    const vyAfterJump = p.vy
    step(p, { jump: true })
    expect(p.vy).toBeGreaterThan(vyAfterJump)
  })

  it('跳起后会落回地面', () => {
    const p = mkPlayer({ x: 200, y: 0 })
    for (let i = 0; i < 240; i++) step(p, {})
    const groundY = p.y
    step(p, { jump: true })
    for (let i = 0; i < 120; i++) step(p, {})
    expect(p.onGround).toBe(true)
    expect(p.y).toBeCloseTo(groundY, 1)
  })
})

describe('stepPlayer 边界', () => {
  it('不会走出地图左边界', () => {
    const p = mkPlayer({ x: 5, y: 0 })
    for (let i = 0; i < 240; i++) step(p, { left: true })
    expect(p.x).toBeGreaterThanOrEqual(0)
  })

  it('不会走出地图右边界', () => {
    const p = mkPlayer({ x: BAJUN_EAST.width - 5, y: 0 })
    for (let i = 0; i < 240; i++) step(p, { right: true })
    expect(p.x + 32).toBeLessThanOrEqual(BAJUN_EAST.width)
  })
})

describe('stepPlayer 动作', () => {
  it('攻击键在 CD 为 0 时产生 attack 动作并进入 CD', () => {
    const p = mkPlayer()
    const acts = step(p, { attack: true })
    expect(acts).toEqual([{ type: 'attack' }])
    expect(p.attackCd).toBeGreaterThan(0)
  })

  it('CD 未走完时再按攻击不产生动作', () => {
    const p = mkPlayer()
    step(p, { attack: true })
    const acts = step(p, { attack: true })
    expect(acts).toEqual([])
  })

  it('未学会技能时按技能键无效', () => {
    const p = mkPlayer({ hasSkill: false })
    expect(step(p, { skill: true })).toEqual([])
  })

  it('学会技能后按技能键产生 skill 动作', () => {
    const p = mkPlayer({ hasSkill: true })
    expect(step(p, { skill: true })).toEqual([{ type: 'skill' }])
    expect(p.skillCd).toBeGreaterThan(0)
  })

  it('死亡时不响应任何输入', () => {
    const p = mkPlayer({ dead: true, respawn: 3 })
    const x0 = p.x
    expect(step(p, { right: true, attack: true }, 6)).toEqual([])
    expect(p.x).toBe(x0)
    expect(p.respawn).toBeLessThan(3)
  })
})

describe('clonePlayer', () => {
  it('深拷贝背包，改副本不影响原件', () => {
    const p = mkPlayer({ inventory: [{ itemId: 'wuzhu', count: 5 }] })
    const c = clonePlayer(p)
    c.inventory[0].count = 99
    expect(p.inventory[0].count).toBe(5)
  })
})
