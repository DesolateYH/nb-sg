import { describe, it, expect } from 'vitest'
import { resolvePlayerAction } from '../server/combatResolve'
import { newPlayer, Room } from '../server/room'
import { newMob } from '../server/spawner'
import { CLASSES } from '../shared/classes'
import {
  STATUSES, actionBlockedOf, applyStatus, moveMulOf, type StatusInstance,
} from '../shared/status'

describe('幻梦（官方：减速，叠 3 层眩晕 2 秒）', () => {
  it('目录里有幻梦：可叠 3 层、减速，并配置满层触发眩晕', () => {
    expect(STATUSES.huanmeng).toMatchObject({
      name: '幻梦', harmful: true, effect: 'moveMul', maxStacks: 3,
      trigger: { id: 'xuanyun', duration: 2 },
    })
  })

  it('叠到 3 层才触发眩晕，前两层只是减速', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'huanmeng', 9, 0.8)
    applyStatus(list, 'huanmeng', 9, 0.8)
    expect(list.find((s) => s.id === 'huanmeng')!.stacks).toBe(2)
    expect(actionBlockedOf(list)).toBe(false)
    expect(moveMulOf(list)).toBeCloseTo(0.8)
    applyStatus(list, 'huanmeng', 9, 0.8)
    expect(list.find((s) => s.id === 'huanmeng')!.stacks).toBe(3)
    expect(actionBlockedOf(list)).toBe(true)
    expect(list.some((s) => s.id === 'xuanyun')).toBe(true)
  })

  it('满层后重复施加不新增多条眩晕，只刷新', () => {
    const list: StatusInstance[] = []
    for (let i = 0; i < 6; i++) applyStatus(list, 'huanmeng', 9, 0.8)
    expect(list.filter((s) => s.id === 'xuanyun')).toHaveLength(1)
    expect(list.find((s) => s.id === 'huanmeng')!.stacks).toBe(3)
  })

  it('其他可叠状态不会凭空触发眩晕', () => {
    const list: StatusInstance[] = []
    for (let i = 0; i < 3; i++) applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(actionBlockedOf(list)).toBe(false)
  })
})

describe('唤灵 140 级灵蝶翩幻梦', () => {
  it('官方招式：多目标、挂幻梦、射程 280', () => {
    const m = CLASSES.huanling.moves.find((x) => x.name === '灵蝶翩幻梦')
    expect(m).toBeDefined()
    expect(m!.level).toBe(140)
    expect(m!.official).toMatchObject({ level: 140, range: 280 })
    expect(m!.spec.kind).toBe('line_aoe')
    if (m!.spec.kind !== 'line_aoe') return
    expect(m!.spec.applies?.some((a) => a.id === 'huanmeng')).toBe(true)
  })

  it('连续命中 3 次后目标被眩晕', () => {
    const room = new Room()
    const p = newPlayer('p', '甲', 'huanling', room.map)
    p.level = 140
    p.facing = 0
    room.players.set(p.id, p)
    const m = newMob({ id: 'm', type: 'zhuyeqing', x: p.x + 60, y: p.y })
    m.x = p.x + 60
    m.y = p.y
    m.maxHp = 999999
    m.hp = 999999
    room.mobs.set(m.id, m)
    const slot = CLASSES.huanling.moves.findIndex((x) => x.name === '灵蝶翩幻梦')
    for (let i = 0; i < 3; i++) resolvePlayerAction(room, p, slot)
    expect(m.statuses.find((s) => s.id === 'huanmeng')!.stacks).toBe(3)
    expect(actionBlockedOf(m.statuses)).toBe(true)
  })
})
