import { describe, it, expect } from 'vitest'
import {
  applyPlayerStatusTick, applyAllyHeal, resolvePlayerAction, regenAll,
} from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { handleUseItem } from '../server/net'
import { addItem } from '../server/inventory'
import { CLASSES } from '../shared/classes'
import { JINCHUANGYAO_HEAL, REGEN_INTERVAL_S, TICK_DT } from '../shared/constants'
import {
  STATUSES, applyStatus, healTakenMulOf, type StatusInstance,
} from '../shared/status'
import type { StatusTick } from '../shared/status'

describe('治疗乘数状态（healTakenMul / 重伤）', () => {
  it('目录有重伤，有害、最多 3 层、无跳间隔', () => {
    expect(STATUSES.zhongshang).toMatchObject({
      name: '重伤', harmful: true, effect: 'healTakenMul', maxStacks: 3,
    })
    expect(STATUSES.zhongshang.interval).toBeUndefined()
  })

  it('没有重伤时乘数为 1；单层按 0.8，三层复利 0.512', () => {
    expect(healTakenMulOf([])).toBe(1)
    const one: StatusInstance[] = []
    applyStatus(one, 'zhongshang', 9, 0.8)
    expect(one[0].stacks).toBe(1)
    expect(healTakenMulOf(one)).toBeCloseTo(0.8)
    applyStatus(one, 'zhongshang', 9, 0.8)
    applyStatus(one, 'zhongshang', 9, 0.8)
    expect(one[0].stacks).toBe(3)
    expect(healTakenMulOf(one)).toBeCloseTo(0.512)
  })

  it('叠层封顶 3，超过不再变强', () => {
    const list: StatusInstance[] = []
    for (let i = 0; i < 8; i++) applyStatus(list, 'zhongshang', 9, 0.8)
    expect(list[0].stacks).toBe(3)
    expect(healTakenMulOf(list)).toBeCloseTo(0.512)
  })

  it('脏输入不溶解乘数', () => {
    expect(healTakenMulOf(null as unknown as StatusInstance[])).toBe(1)
    expect(healTakenMulOf([{ id: '__proto__', remain: 9, mag: 0.1, acc: 0, stacks: 1 } as unknown as StatusInstance])).toBe(1)
    expect(healTakenMulOf([{ id: 'zhongshang', remain: 9, mag: -1, acc: 0, stacks: 1 }])).toBe(1)
  })
})

describe('重伤削减所有治疗路径', () => {
  it('单体治疗：满 3 层时回春术按 0.512 倍回血', () => {
    const room = new Room()
    const caster = newPlayer('c', '甲', 'xianshushi', room.map)
    const target = newPlayer('t', '乙', 'haojie', room.map)
    target.hp = 10
    room.players.set(caster.id, caster)
    room.players.set(target.id, target)
    applyStatus(target.statuses, 'zhongshang', 9, 0.8)
    applyStatus(target.statuses, 'zhongshang', 9, 0.8)
    applyStatus(target.statuses, 'zhongshang', 9, 0.8)
    const heal = CLASSES.xianshushi.moves.find((m) => m.name === '回春术')!.spec
    if (heal.kind !== 'ally_heal') throw new Error('应为 ally_heal')
    applyAllyHeal(room, caster, heal)
    expect(target.hp).toBe(10 + Math.round(heal.heal * 0.512))
  })

  it('再生跳也吃重伤（按实际回血算，不报原始跳量）', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'xianshushi', room.map)
    p.hp = 10
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'zhongshang', 9, 0.8)
    const tick: StatusTick = { id: 'zaisheng', effect: 'regen', amount: 18 }
    applyPlayerStatusTick(room, p, tick)
    expect(p.hp).toBe(10 + Math.round(18 * 0.8))
    const ev = room.events.find((e) => e.type === 'heal')
    expect(ev).toMatchObject({ amount: Math.round(18 * 0.8) })
  })

  it('喝金创药也吃重伤——药剂是最常见的回血来源，不能绕过减益', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    p.hp = 10
    room.players.set(p.id, p)
    addItem(p, 'jinchuangyao', 1)
    applyStatus(p.statuses, 'zhongshang', 9, 0.8)
    applyStatus(p.statuses, 'zhongshang', 9, 0.8)
    applyStatus(p.statuses, 'zhongshang', 9, 0.8)
    handleUseItem(room, p.id, 0)
    expect(p.hp).toBe(10 + Math.round(JINCHUANGYAO_HEAL * 0.512))
    const ev = room.events.find((e) => e.type === 'heal')
    expect(ev).toMatchObject({ amount: Math.round(JINCHUANGYAO_HEAL * 0.512) })
  })

  it('没有重伤时各治疗路径逐位不变', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'xianshushi', room.map)
    p.hp = 10
    room.players.set(p.id, p)
    applyPlayerStatusTick(room, p, { id: 'zaisheng', effect: 'regen', amount: 18 })
    expect(p.hp).toBe(28)
  })

  it('脱战回血被重伤削减，零头仍按整数落账', () => {
    const mk = (hurt: boolean) => {
      const room = new Room()
      const p = newPlayer('p', '甲', 'jianshi', room.map)
      p.hp = 10
      room.players.set(p.id, p)
      if (hurt) applyStatus(p.statuses, 'zhongshang', 999, 0.8)
      for (let i = 0; i <= Math.ceil(REGEN_INTERVAL_S / TICK_DT); i++) regenAll(room)
      return p.hp - 10
    }
    const normal = mk(false)
    const hurt = mk(true)
    expect(normal).toBeGreaterThan(0)
    expect(hurt).toBeLessThan(normal)
    expect(hurt).toBeGreaterThan(0)
  })
})

describe('游侠疾如雷电补挂重伤', () => {
  it('命中线内怪时给它挂重伤，重复命中最多 3 层', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    p.level = 20
    p.facing = 0
    room.players.set(p.id, p)
    const slot = CLASSES.youxia.moves.findIndex((m) => m.name === '疾如雷电')
    const spec = CLASSES.youxia.moves[slot].spec
    if (spec.kind !== 'line_aoe') throw new Error('应为 line_aoe')
    // 正东方 60px，在线形范围内
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 60, y: p.y })
    m.hp = 999999
    room.mobs.set(m.id, m)
    expect(spec.applies?.some((a) => a.id === 'zhongshang')).toBe(true)
    resolvePlayerAction(room, p, slot)
    resolvePlayerAction(room, p, slot)
    const zs = m.statuses.find((s) => s.id === 'zhongshang')
    expect(zs).toBeDefined()
    expect(zs!.stacks).toBe(2)
  })
})
