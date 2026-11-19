import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES, powerFor } from '../shared/classes'
import {
  STATUSES, applyStatus, attrPenaltyOf, tickStatuses, type StatusInstance,
} from '../shared/status'

describe('虚弱（官方全属性 −3）', () => {
  it('目录里有虚弱，有害，削减四条属性，无跳间隔', () => {
    expect(STATUSES.xuruo).toMatchObject({
      name: '虚弱', harmful: true, effect: 'attrDown',
      attrs: ['wuli', 'zhili', 'tizhi', 'minjie'],
    })
    expect(STATUSES.xuruo.interval).toBeUndefined()
    const list: StatusInstance[] = []
    applyStatus(list, 'xuruo', 9, 3)
    expect(tickStatuses(list, 9)).toEqual([])
  })

  it('四属性都被扣 3，且不叠层', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'xuruo', 9, 3)
    applyStatus(list, 'xuruo', 9, 3)
    expect(list).toHaveLength(1)
    expect(attrPenaltyOf(list)).toEqual({ wuli: -3, zhili: -3, tizhi: -3, minjie: -3 })
  })

  it('出伤基数按削减后的主属性算，体敏派生维持原有结算时点', () => {
    const penalty = attrPenaltyOf([{ id: 'xuruo', remain: 9, mag: 3, acc: 0, stacks: 1 }])
    expect(powerFor('jianshi', 1, 'phys')).toBe(12)
    expect(powerFor('jianshi', 1, 'phys', undefined, penalty)).toBe(9)
    expect(powerFor('yinyangshi', 1, 'magic', undefined, penalty)).toBe(7)
    expect(STATUSES.xuruo.attrs).toContain('tizhi')
  })
})

describe('唤灵 70 级百川激铃', () => {
  it('官方 70 级、多目标、挂虚弱，射程按档位换算', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '百川激铃')
    expect(m).toBeDefined()
    expect(m!.level).toBe(70)
    expect(m!.official).toMatchObject({ level: 70 })
    expect(m!.spec.kind).toBe('line_aoe')
    if (m!.spec.kind !== 'line_aoe') return
    expect(m!.spec.applies?.some((a) => a.id === 'xuruo' && a.mag === 3)).toBe(true)
  })

  it('命中前方多个目标时各自挂虚弱', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.level = 70
    p.facing = 0
    room.players.set(p.id, p)
    const slot = CLASSES.huanling.moves.findIndex((x) => x.name === '百川激铃')
    const mk = (id: string, dx: number) => {
      const m = newMob({ id, type: 'zhuyeqing', x: p.x + dx, y: p.y })
      m.x = p.x + dx
      m.y = p.y
      m.maxHp = 999999
      m.hp = 999999
      room.mobs.set(m.id, m)
      return m
    }
    const a = mk('a', 60)
    const b = mk('b', 120)
    resolvePlayerAction(room, p, slot)
    expect(a.statuses.some((s) => s.id === 'xuruo')).toBe(true)
    expect(b.statuses.some((s) => s.id === 'xuruo')).toBe(true)
  })
})
