import { describe, it, expect } from 'vitest'
import { applyAll } from '../server/combatResolve'
import type { StatusInstance } from '../shared/status'

function target(): { statuses: StatusInstance[] } {
  return { statuses: [] }
}

describe('applyAll 坏 applies 列表集成守门', () => {
  it('非数组 applies 不抛错，目标状态不变', () => {
    for (const bad of [null, 42, 'x', {}, { id: 'zhongdu', duration: 5 }]) {
      const t = target()
      expect(() => applyAll(t, bad as any)).not.toThrow()
      expect(t.statuses).toEqual([])
    }
  })

  it('applies 含 null / 非对象 / 无 id 条目时跳过，合法条目照常挂上', () => {
    const t = target()
    const list: any[] = [
      null, undefined, 7, {}, { duration: 3 },
      { id: 'zhongdu', duration: 5, mag: 3 },
    ]
    expect(() => applyAll(t, list)).not.toThrow()
    expect(t.statuses).toHaveLength(1)
    expect(t.statuses[0]).toMatchObject({ id: 'zhongdu', remain: 5, mag: 3 })
  })

  it('坏 target 不抛错', () => {
    for (const bad of [null, undefined, 42, {}]) {
      expect(() => applyAll(bad as any, [{ id: 'zhongdu', duration: 5 }])).not.toThrow()
    }
  })

  it('合法 applies 行为不变：省略 mag 时 moveMul 走缺省 1，传 0.5 则原样透传', () => {
    const t = target()
    applyAll(t, [{ id: 'jiansu', duration: 4 }])
    expect(t.statuses[0]).toMatchObject({ id: 'jiansu', mag: 1 })
    applyAll(t, [{ id: 'jiansu', duration: 6, mag: 0.5 }])
    expect(t.statuses).toHaveLength(1)
    expect(t.statuses[0]).toMatchObject({ remain: 6, mag: 0.5 })
  })
})
