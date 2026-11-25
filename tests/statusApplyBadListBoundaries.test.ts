import { describe, it, expect } from 'vitest'
import { applyStatus, type StatusInstance } from '../shared/status'

describe('applyStatus 只读容器与极值守门', () => {
  it('冻结/密封/不可扩展的列表不抛错，保持原样', () => {
    const frozen: any = Object.freeze([] as StatusInstance[])
    const sealed: any = Object.seal([] as StatusInstance[])
    const nonExtensible: any = Object.preventExtensions([] as StatusInstance[])
    for (const list of [frozen, sealed, nonExtensible]) {
      expect(() => applyStatus(list, 'zhongdu', 5, 3)).not.toThrow()
      expect(list).toHaveLength(0)
    }
  })

  it('冻结列表里已有同名状态也不抛错、读数不变', () => {
    const entry: StatusInstance = { id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 }
    const list: any = Object.freeze([entry])
    expect(() => applyStatus(list, 'zhongdu', 4, 8)).not.toThrow()
    expect(entry).toEqual({ id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 })
  })

  it('可写列表里冻结的同名条目被跳过，不抛错也不写入重复条目', () => {
    const frozenEntry = Object.freeze({ id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 })
    const list: any[] = [frozenEntry]
    expect(() => applyStatus(list, 'zhongdu', 4, 8)).not.toThrow()
    expect(list).toHaveLength(1)
    expect(list[0]).toEqual({ id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 })
  })

  it('冻结条目不影响其它可写条目照常刷新', () => {
    const frozenEntry = Object.freeze({ id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 })
    const writable: StatusInstance = { id: 'jiansu', remain: 1, mag: 0.5, acc: 0, stacks: 1 }
    const list: any[] = [frozenEntry, writable]
    expect(() => applyStatus(list, 'jiansu', 6, 0.8)).not.toThrow()
    expect(writable).toMatchObject({ remain: 6, mag: 0.8 })
    expect(list).toHaveLength(2)
  })

  it('极值时长与强度不抛错、不产生 NaN', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', Number.MAX_VALUE, Number.MAX_VALUE)
    expect(Number.isFinite(list[0].remain)).toBe(true)
    expect(Number.isFinite(list[0].mag)).toBe(true)
    expect(() => applyStatus(list, 'zhongdu', Number.MIN_VALUE, -0)).not.toThrow()
    expect(list).toHaveLength(1)
  })
})
