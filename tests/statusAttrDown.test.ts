import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES, powerFor } from '../shared/classes'
import {
  STATUSES, applyStatus, attrPenaltyOf, type StatusInstance,
} from '../shared/status'

describe('属性削减状态（attrDown / 衰弱）', () => {
  it('目录里有衰弱，有害，削减武力与智力', () => {
    expect(STATUSES.shuairuo).toMatchObject({
      name: '衰弱', harmful: true, effect: 'attrDown', attrs: ['wuli', 'zhili'],
    })
    expect(STATUSES.shuairuo.interval).toBeUndefined()
  })

  it('没有衰弱时没有惩罚（返回值四个字段都是 0）', () => {
    expect(attrPenaltyOf([])).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('单层按 mag 扣对应两条属性，体质敏捷不动', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'shuairuo', 9, 5)
    expect(attrPenaltyOf(list)).toEqual({ wuli: -5, zhili: -5, tizhi: 0, minjie: 0 })
  })

  it('多来源同属性取最强削减，不相加', () => {
    const list: StatusInstance[] = [
      { id: 'shuairuo', remain: 9, mag: 5, acc: 0, stacks: 1 },
      { id: 'shuairuo', remain: 9, mag: 3, acc: 0, stacks: 1 },
    ]
    expect(attrPenaltyOf(list).wuli).toBe(-5)
  })

  it('脏数据一律不溶解惩罚', () => {
    expect(attrPenaltyOf(null as unknown as StatusInstance[])).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(attrPenaltyOf([{ id: 'toString', remain: 9, mag: 5, acc: 0, stacks: 1 } as unknown as StatusInstance]).wuli).toBe(0)
    expect(attrPenaltyOf([{ id: 'shuairuo', remain: 9, mag: -3, acc: 0, stacks: 1 }]).wuli).toBe(0)
  })

  it('powerFor 吃惩罚：豪杰 15 武力被衰弱 −5 后基数变 10', () => {
    const penalty = attrPenaltyOf([{ id: 'shuairuo', remain: 9, mag: 5, acc: 0, stacks: 1 }])
    expect(powerFor('haojie', 1, 'phys')).toBe(15)
    expect(powerFor('haojie', 1, 'phys', undefined, penalty)).toBe(10)
    // 不带惩罚的旧调用逐位不变
    expect(powerFor('haojie', 1, 'phys', undefined)).toBe(15)
  })
})

describe('神工鬼斧补挂衰弱并真正降伤', () => {
  it('招式 applies 含衰弱', () => {
    const m = CLASSES.haojie.moves.find((x) => x.name === '神工鬼斧')!
    expect(m.spec.kind).toBe('targeted')
    if (m.spec.kind !== 'targeted') return
    expect(m.spec.applies?.some((a) => a.id === 'shuairuo')).toBe(true)
  })

  it('自身被衰弱时，单体招式打出的伤害按削减后的武力结算', () => {
    const mk = (weakened: boolean) => {
      const room = new Room()
      const p = newPlayer('p', '甲', 'haojie', room.map)
      p.level = 15
      room.players.set(p.id, p)
      if (weakened) applyStatus(p.statuses, 'shuairuo', 9, 5)
      const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
      m.x = p.x + 30
      m.y = p.y
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      p.targetId = m.id
      const slot = CLASSES.haojie.moves.findIndex((x) => x.name === '神工鬼斧')
      resolvePlayerAction(room, p, slot)
      return m.maxHp - m.hp
    }
    const normal = mk(false)
    const weak = mk(true)
    expect(normal).toBeGreaterThan(0)
    expect(weak).toBeLessThan(normal)
    expect(weak).toBe(Math.round((powerFor('haojie', 15, 'phys') - 5) * 1.5))
  })

  it('命中目标时给它挂衰弱', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'haojie', room.map)
    p.level = 15
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 30, y: p.y })
    m.x = p.x + 30
    m.y = p.y
    m.maxHp = 999999
    m.hp = 999999
    room.mobs.set(m.id, m)
    p.targetId = m.id
    const slot = CLASSES.haojie.moves.findIndex((x) => x.name === '神工鬼斧')
    resolvePlayerAction(room, p, slot)
    expect(m.statuses.some((s) => s.id === 'shuairuo')).toBe(true)
  })
})
