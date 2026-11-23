import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, knownStatuses, tickStatuses, type StatusInstance } from '../shared/status'

describe('官方命中/回避状态进入状态目录', () => {
  it('颤栗：有害，命中下降（官方游侠飞羽弩箭 −10）', () => {
    expect(STATUSES.zhanli.name).toBe('颤栗')
    expect(STATUSES.zhanli.effect).toBe('accuracyDown')
    expect(STATUSES.zhanli.harmful).toBe(true)
    expect(STATUSES.zhanli.glyph.length).toBe(1)
  })

  it('轻灵：有益，回避上升（官方燕行术 +8）', () => {
    expect(STATUSES.qingling.name).toBe('轻灵')
    expect(STATUSES.qingling.effect).toBe('evasionUp')
    expect(STATUSES.qingling.harmful).toBe(false)
  })

  it('破邪：有益，命中上升（官方凝神静心 +40）', () => {
    expect(STATUSES.poxie.name).toBe('破邪')
    expect(STATUSES.poxie.effect).toBe('accuracyUp')
    expect(STATUSES.poxie.harmful).toBe(false)
  })

  it('三条都能挂、能过 knownStatuses、能到期移除', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhanli', 6, 10)
    applyStatus(list, 'qingling', 6, 8)
    applyStatus(list, 'poxie', 6, 40)
    expect(knownStatuses(list)).toHaveLength(3)
    expect(tickStatuses(list, 7)).toEqual([])
    expect(list).toHaveLength(0)
  })

  it('非 DoT 状态没有 interval，符合目录不变量', () => {
    for (const id of ['zhanli', 'qingling', 'poxie'] as const) {
      expect(STATUSES[id].interval, id).toBeUndefined()
    }
  })
})
