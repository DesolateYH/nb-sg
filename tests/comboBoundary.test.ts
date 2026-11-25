import { describe, it, expect } from 'vitest'
import { emptyCombo } from '../shared/combo'
import {
  COMBO_EPS,
  comboWindowOpen,
  comboStep,
  comboEdgeDamage,
  normalizeComboState,
  chainBasisPoints,
  comboCastDamage,
  comboChainText,
  comboBoundaryRows,
  comboBoundaryText,
  comboBoundaryAudit,
} from '../shared/comboBoundary'
import type { ComboState } from '../shared/combo'

describe('comboBoundary R1 核心边界判定', () => {
  it('comboWindowOpen 窗口边界含等号，时间倒流/坏值关门', () => {
    expect(COMBO_EPS).toBeGreaterThan(0)
    expect(comboWindowOpen(13, 10)).toBe(true)
    expect(comboWindowOpen(13 + COMBO_EPS / 2, 10)).toBe(true)
    expect(comboWindowOpen(13.0001, 10)).toBe(false)
    expect(comboWindowOpen(9, 10)).toBe(false)
    expect(comboWindowOpen(NaN, 10)).toBe(false)
    expect(comboWindowOpen(10, NaN)).toBe(false)
  })

  it('comboStep 归一化脏状态后委托 advanceCombo，单次出招仍是 1 连', () => {
    expect(comboStep(emptyCombo(), 10, 0).count).toBe(1)
    const dirty = {
      count: Number.MAX_SAFE_INTEGER, lastAt: NaN, lastSlot: 'x',
    } as unknown as ComboState
    expect(comboStep(dirty, 10, 0).count).toBe(1)
    expect(comboStep({ count: 2, lastAt: 10, lastSlot: 1 }, 12, 2).count).toBe(3)
  })

  it('comboEdgeDamage 整数基点加成，坏输入归零', () => {
    expect(comboEdgeDamage(100, { count: 3 } as ComboState, '', '')).toBe(110)
    expect(comboEdgeDamage(100, { count: 1 } as ComboState, '旋风箭', '追风逐电')).toBe(115)
    expect(comboEdgeDamage(100, { count: 3 } as ComboState, '旋风箭', '追风逐电')).toBe(125)
    expect(comboEdgeDamage(NaN, { count: 3 } as ComboState, '', '')).toBe(0)
  })
})

describe('comboBoundary R2 边界/极值/守门', () => {
  it('comboEdgeDamage 超大结果封顶安全整数，不归零', () => {
    expect(comboEdgeDamage(Number.MAX_SAFE_INTEGER,
      { count: 5 } as ComboState, '旋风箭', '追风逐电')).toBe(Number.MAX_SAFE_INTEGER)
    expect(comboEdgeDamage(Number.MAX_SAFE_INTEGER,
      { count: 3 } as ComboState, '', '')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it('comboWindowOpen 极端值与非有限差不误判开窗', () => {
    expect(comboWindowOpen(Number.MAX_VALUE, -Number.MAX_VALUE)).toBe(false)
    expect(comboWindowOpen(Number.MAX_SAFE_INTEGER, 0)).toBe(false)
    expect(comboWindowOpen(-1, -1)).toBe(true)
  })

  it('normalizeComboState 各类脏 count/lastAt/lastSlot', () => {
    expect(normalizeComboState({ count: -5, lastAt: NaN, lastSlot: 1.5 } as unknown as ComboState))
      .toEqual({ count: 0, lastAt: 0, lastSlot: -1 })
    expect(normalizeComboState({ count: 1.9, lastAt: 10, lastSlot: 2 } as ComboState))
      .toEqual({ count: 1, lastAt: 10, lastSlot: 2 })
    expect(normalizeComboState(null)).toEqual(emptyCombo())
  })

  it('comboStep 连击封顶不越界，坏时刻/槽位退化', () => {
    expect(comboStep({ count: 5, lastAt: 10, lastSlot: 1 }, 12, 2).count).toBe(5)
    expect(comboStep(emptyCombo(), NaN, NaN).count).toBe(1)
  })

  it('chainBasisPoints 原型键与非字符串归零', () => {
    expect(chainBasisPoints('constructor', 'toString')).toBe(0)
    expect(chainBasisPoints('', '')).toBe(0)
  })
})

describe('comboBoundary R3 与既有连招数据集成', () => {
  it('comboCastDamage 一步完成推进与结算，与分步调用一致', () => {
    const s0 = emptyCombo()
    const s1 = comboStep(s0, 10, 0)
    const s2 = comboStep(s1, 12, 1)
    expect(comboCastDamage(100, s1, 12, 1, '', ''))
      .toBe(comboEdgeDamage(100, s2, '', ''))
    expect(comboCastDamage(100, s1, 12, 1, '', '')).toBe(105)
    expect(comboCastDamage(100, s1, 12, 1, '旋风箭', '追风逐电')).toBe(120)
  })

  it('comboChainText 复用既有 chainLabel，连环与连击读数同源', () => {
    expect(comboChainText({ count: 3 } as ComboState, '旋风箭', '追风逐电'))
      .toContain('风箭追击')
    expect(comboChainText({ count: 3 } as ComboState, '旋风箭', '追风逐电'))
      .toContain('3 连')
    expect(comboChainText({ count: 3 } as ComboState, '', '')).toContain('未成链')
  })
})

describe('comboBoundary R4 派生/呈现', () => {
  it('comboBoundaryRows 四行读数与状态同源', () => {
    const rows = comboBoundaryRows(
      { count: 3, lastAt: 10, lastSlot: 1 }, 12, '旋风箭', '追风逐电',
    )
    expect(rows.map((r) => r.name)).toEqual(['连击', '窗口', '连招加成', '组合技'])
    expect(rows[0].value).toBe('3 连')
    expect(rows[1].value).toBe('1.0s')
    expect(rows[2].value).toBe('+10%')
    expect(rows[3].value).toBe('+15%')
  })

  it('comboBoundaryText 串联四格，断连/坏输入给可读文案', () => {
    const text = comboBoundaryText(
      { count: 3, lastAt: 10, lastSlot: 1 }, 12, '', '',
    )
    expect(text).toContain('3 连')
    expect(text).toContain('未成链')
    expect(comboBoundaryText(
      { count: 3, lastAt: 10, lastSlot: 1 }, 20, '', '',
    )).toContain('已断')
    expect(comboBoundaryText(null, NaN, '', '')).toContain('0 连')
  })
})

describe('comboBoundary R5 不变量审计', () => {
  it('默认确定性抽查通过全部连招边界不变量', () => {
    const a = comboBoundaryAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(comboBoundaryAudit(0).samples).toBe(0)
    expect(comboBoundaryAudit(-3).samples).toBe(0)
    expect(comboBoundaryAudit(2.5).samples).toBe(0)
    expect(comboBoundaryAudit(1e9).samples).toBe(1000)
    expect(comboBoundaryAudit('10' as unknown as number).samples).toBe(0)
    expect(comboBoundaryAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(comboBoundaryAudit()).toEqual(comboBoundaryAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = comboBoundaryAudit(40)
    comboBoundaryAudit(200)
    const b = comboBoundaryAudit(40)
    expect(a).toEqual(b)
  })
})
