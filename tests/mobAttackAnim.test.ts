import { describe, it, expect } from 'vitest'
import { stepMob } from '../shared/sim'
import { MOB_ATTACK_ANIM_S, MOB_RESPAWN_S, MOB_R, PLAYER_R, SIM_DT } from '../shared/constants'
import { BAJUN_EAST } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { newMob } from '../server/spawner'
import type { MobState } from '../shared/types'

/**
 * 服务端也要把 attack 保持一小段：客户端快照频率低于模拟，
 * 只在出招那一个子步写 anim 的话，快照里永远读不到 attack。
 * 这是**表现时序**（demo 自创），不改 attackCd、命中与伤害。
 */
function mk(elite = false): MobState {
  const sp = elite
    ? MOB_SPAWNS.find((s) => s.elite)!
    : MOB_SPAWNS.find((s) => !s.elite && s.type === 'zhuyeqing')!
  return newMob(sp)
}
function targetOf(m: MobState) {
  return { x: m.x + MOB_R + PLAYER_R + 2, y: m.y }
}
function step(m: MobState, target: ReturnType<typeof targetOf>) {
  return stepMob(m, SIM_DT, BAJUN_EAST, target)
}

describe('stepMob 出招动作保持', () => {
  it('出手当步与随后若干步 anim 都是 attack，之后回 idle', () => {
    const m = mk()
    const target = targetOf(m)
    expect(step(m, target)).toEqual([{ type: 'attack' }])
    expect(m.anim).toBe('attack')

    for (let i = 0; i < 10; i++) step(m, target)
    expect(m.anim).toBe('attack')
    expect(m.attackCd).toBeGreaterThan(0)

    const steps = Math.ceil(MOB_ATTACK_ANIM_S / SIM_DT) + 6
    for (let i = 0; i < steps; i++) step(m, target)
    expect(m.anim).toBe('idle')
  })

  it('保持窗口比 CD 短，不会出现「一直在挥」', () => {
    expect(MOB_ATTACK_ANIM_S).toBeLessThan(0.5)
    const m = mk()
    const target = targetOf(m)
    const acts: string[] = []
    for (let i = 0; i < 60; i++) for (const a of step(m, target)) acts.push(a.type)
    expect(acts.filter((a) => a === 'attack').length).toBe(1)
  })

  it('精英普通攻击同样保持，但重击起手仍是 cast', () => {
    const m = mk(true)
    const target = targetOf(m)
    // 精英第一次出手是普通攻击
    expect(step(m, target)).toEqual([{ type: 'attack' }])
    expect(m.anim).toBe('attack')
    for (let i = 0; i < 10; i++) step(m, target)
    expect(m.anim).toBe('attack')

    // 攒到重击那一次，起手期间 cast 不许被保持逻辑覆盖
    while (m.windup === 0) step(m, target)
    expect(m.anim).toBe('cast')
    for (let i = 0; i < 5; i++) {
      step(m, target)
      expect(m.anim).toBe('cast')
    }
  })

  it('硬直 / 昏迷 / 死亡压过攻击保持', () => {
    const m = mk()
    const target = targetOf(m)
    step(m, target)
    expect(m.anim).toBe('attack')
    m.hitstop = 0.2
    m.vx = 0
    m.vy = 0
    step(m, target)
    expect(m.anim).toBe('idle')

    const m2 = mk()
    step(m2, targetOf(m2))
    m2.dead = true
    m2.hp = 0
    m2.respawn = MOB_RESPAWN_S
    step(m2, targetOf(m2))
    expect(m2.anim).toBe('dead')
  })
})
