import { describe, it, expect } from 'vitest'
import {
  canonicalProvinceName,
  resolveProvinceId,
  gridCellSources,
  realGridCells,
  auditGridCells,
  gridConsistency,
  PROVINCE_NAME_ALIASES,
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

describe('worldGridConsistency R2 — 边界/极值/守门', () => {
  it('gridCellSources 对越界 / 非整数 / 非数字格返回 null', () => {
    expect(gridCellSources(-1, 0)).toBeNull()
    expect(gridCellSources(3, 0)).toBeNull()
    expect(gridCellSources(0, 3)).toBeNull()
    expect(gridCellSources(0.5, 1)).toBeNull()
    expect(gridCellSources(NaN, 0)).toBeNull()
    expect(gridCellSources('1' as unknown as number, 1)).toBeNull()
  })

  it('auditGridCells 空输入报干净但零格', () => {
    const report = auditGridCells([])
    expect(report.ok).toBe(true)
    expect(report.cells).toEqual([])
    expect(report.mismatch).toEqual([])
  })

  it('auditGridCells 遇到坏格点名且不抛错', () => {
    const cells = realGridCells()
    cells[0] = { ...cells[0], row: NaN }
    const report = auditGridCells(cells)
    expect(report.ok).toBe(false)
    expect(report.mismatch.some((m) => m.includes('cell: invalid'))).toBe(true)
    expect(() => auditGridCells([null as unknown as typeof cells[0]])).not.toThrow()
  })

  it('四表全缺的格子逐表点名，四张表都算分歧', () => {
    const cell = { row: 0, col: 1, worldBounds: null, provinces: null, gateNetwork: null, borderSegments: null }
    const report = auditGridCells([cell])
    expect(report.ok).toBe(false)
    expect(report.mismatch).toHaveLength(4)
    expect(report.cells[0].canonical).toBe('天穹')
  })

  it('resolveProvinceId / canonicalProvinceName 拒绝一切非字符串与空串', () => {
    for (const raw of [1, true, {}, [], null, undefined, '', Symbol('x')]) {
      expect(resolveProvinceId(raw)).toBeNull()
      expect(canonicalProvinceName(raw)).toBe('')
    }
  })

  it('别名表冻结，原型链键与 hasOwnProperty/valueOf 都不会收敛成真域', () => {
    expect(Object.isFrozen(PROVINCE_NAME_ALIASES)).toBe(true)
    for (const key of ['__proto__', 'hasOwnProperty', 'valueOf', 'toString', 'constructor']) {
      expect(resolveProvinceId(key)).toBeNull()
      expect(canonicalProvinceName(key)).toBe('')
    }
  })

  it('realGridCells 行优先给出九格，每格四表都有读数', () => {
    const cells = realGridCells()
    expect(cells).toHaveLength(9)
    cells.forEach((cell, i) => {
      expect(cell.row).toBe(Math.floor(i / 3))
      expect(cell.col).toBe(i % 3)
      expect(cell.worldBounds).not.toBeNull()
      expect(cell.provinces).not.toBeNull()
      expect(cell.gateNetwork).not.toBeNull()
      expect(cell.borderSegments).not.toBeNull()
    })
  })
})
