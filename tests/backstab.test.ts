import { describe, expect, it } from 'vitest'
import { backstabDamage, isBehind, BACKSTAB_BONUS } from '../shared/backstab'

describe('背击：从目标背后攻击有额外伤害（demo 自创）', () => {
  it('目标朝右(+x)，站在其左侧视为背后', () => {
    expect(isBehind(0, 100, 100, 100, 0)).toBe(true) // 攻击者在 x=0，目标在 x=100 朝 +x
    expect(isBehind(300, 100, 100, 100, 0)).toBe(false) // 站在右侧是正面
  })

  it('目标朝上(−y，屏幕坐标)，站在其下方视为背后', () => {
    expect(isBehind(100, 300, 100, 200, -Math.PI / 2)).toBe(true)
  })

  it('伤害加成只在背后生效，倍率封顶且脏输入不写 NaN', () => {
    expect(BACKSTAB_BONUS).toBeGreaterThan(0)
    expect(backstabDamage(100, true)).toBeGreaterThan(100)
    expect(backstabDamage(100, false)).toBe(100)
    expect(backstabDamage(Number.NaN, true)).toBe(0)
    expect(isBehind(Number.NaN, 0, 0, 0, 0)).toBe(false)
  })
})
