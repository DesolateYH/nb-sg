import { describe, expect, it } from 'vitest'
import { backstabDamage, isBehind } from '../shared/backstab'

describe('背击变异硬化：边界与溢出守卫（demo 自创）', () => {
  it('攻击者正好在目标侧面（点积为 0）不算背后', () => {
    // 目标朝 +x，攻击者在同一竖线 y 方向上：点积恰为 0，应判为正面/侧面而非背后
    expect(isBehind(100, 300, 100, 100, 0)).toBe(false)
    expect(isBehind(100, -100, 100, 100, 0)).toBe(false)
  })

  it('背击放大后溢出为 Infinity 时归零，不把 Infinity 当伤害', () => {
    expect(backstabDamage(Number.MAX_VALUE, true)).toBe(0)
    expect(backstabDamage(Number.MAX_VALUE, false)).toBe(Number.MAX_VALUE)
  })
})
