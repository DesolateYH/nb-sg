import { describe, it, expect } from 'vitest'
import {
  ATTRS_BASE, ATTRS_GROWTH, ZERO_ATTRS, attrsOf, attackCdOf, mainAttrOf, maxHpOf, powerOf, sumAttrs,
} from '../shared/attrs'
import { CLASS_IDS } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * 转向四属性之前 shared/classes.ts 里的那 18 个数。**故意在这里再写一份**：
 * 派生公式或属性向量被手改了，这张表会立刻抓住。这就是设计文档第 2.4 节
 * 「零重平衡」那条硬约束的可执行凭证。
 */
const BEFORE: Record<ClassId, { maxHp: number; atk: number; attackCd: number }> = {
  jianshi: { maxHp: 120, atk: 12, attackCd: 0.35 },
  haojie: { maxHp: 160, atk: 15, attackCd: 0.6 },
  yinyangshi: { maxHp: 90, atk: 10, attackCd: 0.5 },
  xianshushi: { maxHp: 100, atk: 8, attackCd: 0.5 },
  huanling: { maxHp: 110, atk: 9, attackCd: 0.4 },
  youxia: { maxHp: 95, atk: 13, attackCd: 0.55 },
}

describe('四属性派生', () => {
  it('六职业 1 级的派生结果与转向前的常数逐条相同', () => {
    for (const id of CLASS_IDS) {
      const a = attrsOf(id, 1)
      expect(maxHpOf(a)).toBe(BEFORE[id].maxHp)
      expect(attackCdOf(a)).toBe(BEFORE[id].attackCd)
      expect(powerOf(a, mainAttrOf(id) === 'wuli' ? 'phys' : 'magic')).toBe(BEFORE[id].atk)
    }
  })

  it('派生值与字面量是同一个 double —— 公式先整数后除', () => {
    // 写成 0.75 - 8*0.05 会得到 0.35000000000000003
    expect(attackCdOf(attrsOf('jianshi', 1))).toBe(0.35)
    expect(attackCdOf(attrsOf('haojie', 1))).toBe(0.6)
  })

  it('逐级成长复现转向前的 +20 血 / +3 攻', () => {
    for (const id of CLASS_IDS) {
      const t: 'phys' | 'magic' = mainAttrOf(id) === 'wuli' ? 'phys' : 'magic'
      for (let lv = 1; lv <= 12; lv++) {
        const a = attrsOf(id, lv)
        expect(maxHpOf(a)).toBe(BEFORE[id].maxHp + (lv - 1) * 20)
        expect(powerOf(a, t)).toBe(BEFORE[id].atk + (lv - 1) * 3)
      }
    }
  })

  it('敏捷不随等级涨 —— 本次不做攻速膨胀', () => {
    for (const id of CLASS_IDS) {
      expect(ATTRS_GROWTH[id].minjie).toBe(0)
      expect(attackCdOf(attrsOf(id, 30))).toBe(attackCdOf(attrsOf(id, 1)))
    }
  })

  it('非主属性恒为 0 —— 不造既无出处又无效果的摆设数字', () => {
    for (const id of CLASS_IDS) {
      const other = mainAttrOf(id) === 'wuli' ? 'zhili' : 'wuli'
      expect(ATTRS_BASE[id][other]).toBe(0)
      expect(ATTRS_GROWTH[id][other]).toBe(0)
      expect(attrsOf(id, 40)[other]).toBe(0)
    }
  })

  it('物理三职业吃武力，法系三职业吃智力', () => {
    expect(mainAttrOf('jianshi')).toBe('wuli')
    expect(mainAttrOf('haojie')).toBe('wuli')
    expect(mainAttrOf('youxia')).toBe('wuli')
    expect(mainAttrOf('yinyangshi')).toBe('zhili')
    expect(mainAttrOf('xianshushi')).toBe('zhili')
    expect(mainAttrOf('huanling')).toBe('zhili')
  })

  it('1 级以下夹回 1 级，不出现负成长', () => {
    expect(attrsOf('jianshi', 0)).toEqual(attrsOf('jianshi', 1))
    expect(attrsOf('jianshi', -5)).toEqual(attrsOf('jianshi', 1))
  })

describe('sumAttrs 输入清洗', () => {
  it('空值或非对象一律当全零，不抛错', () => {
    expect(sumAttrs(null as any, null as any)).toEqual(ZERO_ATTRS)
    expect(sumAttrs(undefined as any, { wuli: 1, zhili: 2, tizhi: 3, minjie: 4 })).toEqual({
      wuli: 1, zhili: 2, tizhi: 3, minjie: 4,
    })
  })

  it('非有限字段当 0，不让 NaN 毒进属性', () => {
    const a = { wuli: NaN, zhili: Infinity, tizhi: -Infinity, minjie: 2 } as any
    const b = { wuli: 3, zhili: 4, tizhi: 5, minjie: NaN } as any
    expect(sumAttrs(a, b)).toEqual({ wuli: 3, zhili: 4, tizhi: 5, minjie: 2 })
  })
})

  it('非有限等级退化成 1 级，不把整张属性表变成 NaN', () => {
    // Math.floor(NaN) 还是 NaN，原来的 Math.max(0, NaN) 也是 NaN，
    // 于是四条属性一起变成 NaN。存档被改坏或调用方算错时不该这么烂。
    const one = attrsOf('jianshi', 1)
    for (const bad of [NaN, Infinity, -Infinity]) {
      const a = attrsOf('jianshi', bad)
      expect(a, String(bad)).toEqual(one)
      for (const key of ['wuli', 'zhili', 'tizhi', 'minjie'] as const) {
        expect(Number.isFinite(a[key]), `${bad} ${key}`).toBe(true)
      }
    }
  })

  it('未知职业不抛错 —— 原型链键与脏 id 退回零属性', () => {
    expect(attrsOf('toString' as any, 5)).toEqual(ZERO_ATTRS)
    expect(attrsOf('__proto__' as any, 5)).toEqual(ZERO_ATTRS)
    expect(mainAttrOf('toString' as any)).toBe('zhili')
  })

  it('属性模板冻结：误改不会污染后续推导', () => {
    expect(Object.isFrozen(ATTRS_BASE)).toBe(true)
    expect(Object.isFrozen(ATTRS_GROWTH)).toBe(true)
    expect(Object.isFrozen(ZERO_ATTRS)).toBe(true)
    expect(Object.isFrozen(ATTRS_BASE.jianshi)).toBe(true)
    expect(Object.isFrozen(ATTRS_GROWTH.jianshi)).toBe(true)
    try { (ATTRS_BASE.jianshi as any).wuli = 999 } catch { /* 冻结后赋值会抛，值保持不变 */ }
    expect(ATTRS_BASE.jianshi.wuli).toBe(12)
    expect(attrsOf('jianshi', 1).wuli).toBe(12)
  })

  it('派生函数对 null/NaN Attrs 不抛错且不传播 NaN', () => {
    expect(() => maxHpOf(null as any)).not.toThrow()
    expect(maxHpOf(null as any)).toBe(40)
    expect(maxHpOf({ tizhi: NaN } as any)).toBe(40)
    expect(attackCdOf(null as any)).toBe(0.75)
    expect(attackCdOf({ minjie: NaN } as any)).toBe(0.75)
    expect(powerOf(null as any, 'phys')).toBe(0)
    expect(powerOf({ wuli: NaN } as any, 'phys')).toBe(0)
  })
})
