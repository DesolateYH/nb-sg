import { describe, it, expect } from 'vitest'
import { canBorrowFx } from '../client/render/impactFeel'

/**
 * 特效对象池的借出判定。borrowText / borrowGraphics 原来各写一遍 `live >= cap`：
 * 一是重复，二是 scene.data 被写坏（NaN/Infinity）时比较为假，会一路新建对象、
 * 冲过「同屏最多 24 个飘字」的上界。抽成纯函数后，坏读数一律拒绝借出。
 */
describe('canBorrowFx', () => {
  it('池未满可借，达到或超过上限拒绝', () => {
    expect(canBorrowFx(0, 24)).toBe(true)
    expect(canBorrowFx(23, 24)).toBe(true)
    expect(canBorrowFx(24, 24)).toBe(false)
    expect(canBorrowFx(25, 24)).toBe(false)
  })

  it('负数 live 视为还有余量（与旧比较式一致）', () => {
    expect(canBorrowFx(-1, 24)).toBe(true)
  })

  it('上限为 0 时不借（负数 live 仍按旧比较式有余量）', () => {
    expect(canBorrowFx(0, 0)).toBe(false)
    // 旧式 `live >= cap`：-1 >= 0 为假 → 会借；保持这一语义
    expect(canBorrowFx(-1, 0)).toBe(true)
  })

  it('非有限 live / cap 一律拒绝，不新建对象冲破上界', () => {
    expect(canBorrowFx(Number.NaN, 24)).toBe(false)
    expect(canBorrowFx(24, Number.NaN)).toBe(false)
    expect(canBorrowFx(Number.POSITIVE_INFINITY, 24)).toBe(false)
    expect(canBorrowFx(0, Number.POSITIVE_INFINITY)).toBe(false)
  })
})
