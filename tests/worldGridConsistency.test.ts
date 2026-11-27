import { describe, it, expect } from 'vitest'
import {
  canonicalProvinceName,
  resolveProvinceId,
  gridCellSources,
  realGridCells,
  auditGridCells,
  gridConsistency,
} from '../shared/world/worldGridConsistency'

describe('worldGridConsistency R1 — 核心：四表逐格核对与规范域名', () => {
  it('canonicalProvinceName 以 provinces 表为准，tianqiong 规范名是「天穹」', () => {
    expect(canonicalProvinceName('tianqiong')).toBe('天穹')
    expect(canonicalProvinceName('zhongzhou')).toBe('中州')
  })

  it('canonicalProvinceName 能把展示别名「凌霄」收敛回规范名', () => {
    expect(canonicalProvinceName('凌霄')).toBe('天穹')
    expect(canonicalProvinceName('凌霄宗')).toBe('天穹')
    expect(canonicalProvinceName('凌霄脊')).toBe('天穹')
  })

  it('未知 id / 原型链键 / 非字符串返回空串，不抛错', () => {
    expect(canonicalProvinceName('toString')).toBe('')
    expect(canonicalProvinceName('nope')).toBe('')
    expect(canonicalProvinceName(null)).toBe('')
    expect(resolveProvinceId('constructor')).toBeNull()
  })

  it('resolveProvinceId 把规范名与别名都映射回域 id', () => {
    expect(resolveProvinceId('凌霄')).toBe('tianqiong')
    expect(resolveProvinceId('天穹')).toBe('tianqiong')
    expect(resolveProvinceId('tianqiong')).toBe('tianqiong')
    expect(resolveProvinceId('中州')).toBe('zhongzhou')
  })

  it('四表逐格核对：真实数据九格全一致，无分歧', () => {
    const report = gridConsistency()
    expect(report.cells).toHaveLength(9)
    expect(report.ok).toBe(true)
    expect(report.mismatch).toEqual([])
    expect(report.cells.every((c) => c.consistent)).toBe(true)
  })

  it('gridCellSources 在 (0,1) 四表都指向 tianqiong / 天穹', () => {
    const cell = gridCellSources(0, 1)
    expect(cell).not.toBeNull()
    expect(cell!.worldBounds).toBe('tianqiong')
    expect(cell!.provinces).toBe('tianqiong')
    expect(cell!.gateNetwork).toBe('tianqiong')
    expect(cell!.borderSegments).toBe('天穹')
  })

  it('auditGridCells 把被改坏的展示名逐格点名，不再报干净', () => {
    const cells = realGridCells()
    cells[1] = { ...cells[1], borderSegments: '凌霄' }
    const report = auditGridCells(cells)
    expect(report.ok).toBe(false)
    expect(report.mismatch.some((m) => m.includes('r0c1') && m.includes('borderSegments'))).toBe(true)
  })
})
