import { describe, it, expect } from 'vitest'
import { applyStatus, type StatusInstance } from '../shared/status'

describe('applyStatus 坏列表核心守门', () => {
  it('非数组列表不抛错，也不会挂上任何状态', () => {
    for (const bad of [null, undefined, 42, 'x', {}, { find() {}, push() {} }]) {
      expect(() => applyStatus(bad as any, 'zhongdu', 5, 3)).not.toThrow()
    }
  })

  it('列表含 null/undefined 空洞时跳过坏条目，仍能挂上新状态', () => {
    const list: any[] = [null, undefined]
    expect(() => applyStatus(list, 'zhongdu', 5, 3)).not.toThrow()
    const found = list.filter((s) => s && s.id === 'zhongdu')
    expect(found).toHaveLength(1)
    expect(found[0].remain).toBe(5)
  })

  it('坏条目在前时同名刷新不抛错，且只刷新真正的状态条目', () => {
    const list: any[] = [null, { id: 'zhongdu', remain: 2, mag: 1, acc: 0, stacks: 1 }]
    expect(() => applyStatus(list, 'zhongdu', 6, 4)).not.toThrow()
    expect(list).toHaveLength(2)
    expect(list[1]).toMatchObject({ id: 'zhongdu', remain: 6, mag: 4 })
  })

  it('合法列表行为不变：同名刷新取较大时长、最新强度', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 5, 2)
    applyStatus(list, 'zhongdu', 3, 7)
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ remain: 5, mag: 7, stacks: 1 })
  })
})
