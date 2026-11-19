import { describe, it, expect } from 'vitest'
import { hurtPlayer, resolvePlayerAction } from '../server/combatResolve'
import { handleDuelAccept, handleDuelRequest } from '../server/net'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { MOBS } from '../shared/mobs'
import {
  STATUSES, applyStatus, damageTakenMulOf, type StatusInstance,
} from '../shared/status'

function statuses(specs: [id: 'xiandun', remain: number, mag: number][]): StatusInstance[] {
  const list: StatusInstance[] = []
  for (const [id, remain, mag] of specs) applyStatus(list, id, remain, mag)
  return list
}

describe('受伤乘数状态（dmgTakenMul）', () => {
  it('目录里有玄盾，且它是有益状态、无跳间隔', () => {
    expect(STATUSES.xiandun).toMatchObject({ name: '玄盾', harmful: false, effect: 'dmgTakenMul' })
    expect(STATUSES.xiandun.interval).toBeUndefined()
  })

  it('没有减伤状态时乘数为 1，一处受伤都不打折', () => {
    expect(damageTakenMulOf([])).toBe(1)
  })

  it('单层减伤取 mag 本身，漏传 mag 时按 1（不把人变成无敌）', () => {
    expect(damageTakenMulOf(statuses([['xiandun', 10, 0.9]]))).toBeCloseTo(0.9)
    const list: StatusInstance[] = []
    applyStatus(list, 'xiandun', 10)
    expect(damageTakenMulOf(list)).toBe(1)
  })

  it('多来源同类减伤取最强的一个，不相乘也不累加', () => {
    const list = statuses([['xiandun', 10, 0.9], ['xiandun', 10, 0.7]])
    // 同名状态其实会合并实例；这里直接构造两条独立实例，验证合并规则取最强
    const two: StatusInstance[] = [
      { id: 'xiandun', remain: 10, mag: 0.9, acc: 0, stacks: 1 },
      { id: 'xiandun', remain: 10, mag: 0.7, acc: 0, stacks: 1 },
    ]
    expect(damageTakenMulOf(two)).toBeCloseTo(0.7)
    // 同名状态走 applyStatus 的刷新语义：后一次的 0.7 直接顶掉 0.9
    expect(damageTakenMulOf(list)).toBeCloseTo(0.7)
  })

  it('增强类 mag>1 取最强放大，不与减伤互相抵消', () => {
    const two: StatusInstance[] = [
      { id: 'xiandun', remain: 10, mag: 0.9, acc: 0, stacks: 1 },
      { id: 'xiandun', remain: 10, mag: 1.2, acc: 0, stacks: 1 },
    ]
    expect(damageTakenMulOf(two)).toBeCloseTo(0.9 * 1.2)
  })

  it('不可叠状态即便被塞进伪造的 stacks，也只按目录上限 1 层算', () => {
    const list: StatusInstance[] = [{
      id: 'xiandun', remain: 10, mag: 0.8, acc: 0, stacks: 3,
    }]
    expect(damageTakenMulOf(list)).toBeCloseTo(0.8)
  })

  it('脏 mag / 未知 id / 非数组都不溶解乘数', () => {
    expect(damageTakenMulOf(null as unknown as StatusInstance[])).toBe(1)
    expect(damageTakenMulOf([{ id: 'no-such', remain: 10, mag: 0.1, acc: 0, stacks: 1 } as unknown as StatusInstance])).toBe(1)
    expect(damageTakenMulOf([{ id: 'xiandun', remain: 10, mag: -3, acc: 0, stacks: 1 }])).toBe(1)
    expect(damageTakenMulOf([{ id: 'xiandun', remain: 10, mag: Infinity, acc: 0, stacks: 1 }])).toBe(1)
  })
})

describe('减伤在受伤结算里真正生效', () => {
  it('怪打玩家：带玄盾时只掉九成血', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    p.hp = 100
    room.players.set(p.id, p)
    applyStatus(p.statuses, 'xiandun', 10, 0.9)
    hurtPlayer(room, p, 100)
    expect(p.hp).toBe(10)
    const ev = room.events.find((e) => e.type === 'damage')
    expect(ev).toMatchObject({ amount: 90 })
  })

  it('没有玄盾时伤害逐位不变（回归守住）', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'jianshi', room.map)
    p.hp = 100
    room.players.set(p.id, p)
    hurtPlayer(room, p, 100)
    expect(p.hp).toBe(0)
  })

  it('切磋受击也吃减伤，且与其他场次隔离', () => {
    const mk = (shielded: boolean) => {
      const room = new Room()
      const a = newPlayer('a', '甲', 'jianshi', room.map)
      const f = newPlayer('f', '乙', 'haojie', room.map)
      f.level = 60
      f.maxHp = 100000
      f.hp = f.maxHp
      room.players.set(a.id, a)
      room.players.set(f.id, f)
      handleDuelRequest(room, a.id, f.id)
      handleDuelAccept(room, f.id)
      a.targetId = f.id
      if (shielded) applyStatus(f.statuses, 'xiandun', 10, 0.5)
      resolvePlayerAction(room, a, -1)
      return f.maxHp - f.hp
    }
    const normal = mk(false)
    const reduced = mk(true)
    expect(normal).toBeGreaterThan(0)
    expect(reduced).toBeCloseTo(normal * 0.5, 0)
  })
})

describe('游侠 1 级箭神护体', () => {
  it('是 1 级招且挂玄盾，出招后自身带减伤', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    room.players.set(p.id, p)
    const slot = room.players.get('p')!.cls === 'youxia' ? 1 : -1
    // 箭神护体是新增的 1 级招，排在箭阵之后（slot 1）
    resolvePlayerAction(room, p, slot)
    expect(p.statuses.some((s) => s.id === 'xiandun')).toBe(true)
    expect(damageTakenMulOf(p.statuses)).toBeLessThan(1)
  })

  it('怪仍在场上时，箭神护体不会误伤它（无伤害招）', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'youxia', room.map)
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 20, y: p.y })
    room.mobs.set(m.id, m)
    const before = m.hp
    resolvePlayerAction(room, p, 1)
    expect(m.hp).toBe(before)
    expect(MOBS.zhuyeqing).toBeDefined()
  })
})
