import { describe, expect, it } from 'vitest'
import { refreshCooldownsOnKill, remainingAfterRefresh } from '../shared/cooldown'

describe('击杀刷新冷却（demo 自创）', () => {
  it('击杀后指定槽位 CD 清零，其他槽位逐位不变', () => {
    expect(refreshCooldownsOnKill([5, 3, 8], [0])).toEqual([0, 3, 8])
    expect(refreshCooldownsOnKill([5, 3, 8], [0, 2])).toEqual([0, 3, 0])
  })

  it('空刷新名单时原样返回新数组', () => {
    const cds = [5, 3]
    const out = refreshCooldownsOnKill(cds, [])
    expect(out).toEqual(cds)
    expect(out).not.toBe(cds)
  })

  it('remainingAfterRefresh 按比例削减剩余 CD', () => {
    expect(remainingAfterRefresh(10, 1)).toBe(0)
    expect(remainingAfterRefresh(10, 0.5)).toBe(5)
    expect(remainingAfterRefresh(10, 0)).toBe(10)
  })

  it('脏输入不抛错不产 NaN / 负冷却', () => {
    expect(refreshCooldownsOnKill(null as unknown as number[], [0])).toEqual([])
    expect(refreshCooldownsOnKill([5], null as unknown as number[])).toEqual([5])
    expect(refreshCooldownsOnKill([Number.NaN, -3], [0, 1])).toEqual([0, 0])
    expect(remainingAfterRefresh(Number.NaN, 1)).toBe(0)
    expect(remainingAfterRefresh(10, Number.NaN)).toBe(10)
    expect(remainingAfterRefresh(10, -1)).toBe(10)
  })
})
