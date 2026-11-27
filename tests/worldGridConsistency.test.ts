import { describe, it, expect } from 'vitest'
import {
  canonicalProvinceName,
  resolveProvinceId,
  gridCellSources,
  realGridCells,
  auditGridCells,
  gridConsistency,
  PROVINCE_NAME_ALIASES,
  nameSourcesOf,
  divergentNamesOf,
  nameDivergenceReport,
  gridConsistencyText,
  gridCellText,
  provinceDisplayName,
  nameDivergenceText,
  nameLegendRows,
  aliasAudit,
  auditWorldGridConsistency,
} from '../shared/world/worldGridConsistency'
import { climateOf } from '../shared/world/worldWeather'
import { territoryFactionOf } from '../shared/world/factionTerritory'
import { mountainRangeOf } from '../shared/world/mountainRanges'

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

describe('worldGridConsistency R3 — 与既有数据集成：展示名分歧报告', () => {
  it('nameSourcesOf 从七处真表取 tianqiong 的名字，含三处凌霄变体', () => {
    const variants = nameSourcesOf('tianqiong')
    expect(variants).toHaveLength(7)
    expect(variants.map((v) => v.source)).toEqual([
      'worldBounds', 'provinces', 'gateNetwork', 'borderSegments',
      'worldWeather', 'factionTerritory', 'mountainRanges',
    ])
    expect(variants.find((v) => v.source === 'worldWeather')!.name).toBe('凌霄')
    expect(variants.find((v) => v.source === 'factionTerritory')!.name).toBe('凌霄宗')
    expect(variants.find((v) => v.source === 'mountainRanges')!.name).toBe('凌霄脊')
  })

  it('divergentNamesOf 只列出收敛到本域但写法不同的别名，不误报地貌名', () => {
    expect(divergentNamesOf('tianqiong')).toEqual(['凌霄', '凌霄宗', '凌霄脊'])
    expect(divergentNamesOf('beimo')).toEqual([])
    expect(divergentNamesOf('zhongzhou')).toEqual([])
    expect(divergentNamesOf('nope')).toEqual([])
  })

  it('nameDivergenceReport 从真数据里找出唯一分歧域 tianqiong', () => {
    const report = nameDivergenceReport()
    expect(report.rows).toHaveLength(9)
    expect(report.ok).toBe(false)
    expect(report.divergentProvinces).toEqual(['tianqiong'])
    const row = report.rows.find((r) => r.province === 'tianqiong')!
    expect(row.canonical).toBe('天穹')
    expect(row.divergent).toBe(true)
    expect(report.rows.filter((r) => r.divergent)).toHaveLength(1)
  })

  it('报告只是读数，不改源表：真表里 climate / 势力 / 山脊名仍是凌霄', () => {
    nameDivergenceReport()
    expect(climateOf('tianqiong')!.name).toBe('凌霄')
    expect(territoryFactionOf('tianqiong')!.name).toBe('凌霄宗')
    expect(mountainRangeOf('tianqiong')!.name).toBe('凌霄脊')
  })
})

describe('worldGridConsistency R4 — 派生数据/呈现/文案', () => {
  it('gridConsistencyText 对真表给出九格全一致的读数', () => {
    expect(gridConsistencyText(gridConsistency())).toBe('九域格栅四表一致：9/9 格')
  })

  it('gridConsistencyText 对被改坏的报表报出分歧数，不谎报干净', () => {
    const cells = realGridCells()
    cells[1] = { ...cells[1], borderSegments: '凌霄' }
    cells[4] = { ...cells[4], gateNetwork: 'donglai' }
    const text = gridConsistencyText(auditGridCells(cells))
    expect(text).toContain('不一致')
    expect(text).toContain('2 处分歧')
    expect(gridConsistencyText(auditGridCells([]))).toBe('九域格栅四表一致：0/0 格')
  })

  it('gridCellText 一格一行：一致格与分歧格各有说法', () => {
    const cell = gridCellSources(0, 1)!
    expect(gridCellText(auditGridCells([cell]).cells[0])).toBe('r0c1 · 天穹 · 四表一致')
    const bad = auditGridCells([{ ...cell, borderSegments: '凌霄' }]).cells[0]
    expect(gridCellText(bad)).toContain('expected 天穹 got 凌霄')
  })

  it('provinceDisplayName 用规范名，别名与未知各有落点', () => {
    expect(provinceDisplayName('tianqiong')).toBe('天穹')
    expect(provinceDisplayName('凌霄宗')).toBe('天穹')
    expect(provinceDisplayName('nope')).toBe('未知域')
  })

  it('nameDivergenceText 点出歧义写法与规范名', () => {
    expect(nameDivergenceText(nameDivergenceReport()))
      .toBe('域名分歧：天穹 ← 凌霄、凌霄宗、凌霄脊')
    expect(nameDivergenceText({
      ok: true, rows: [], divergentProvinces: [],
    })).toBe('九域展示名一致')
  })

  it('nameLegendRows 给九域各一行，只有 tianqiong 带异名标注', () => {
    const rows = nameLegendRows(nameDivergenceReport())
    expect(rows).toHaveLength(9)
    const tianqiong = rows.find((r) => r.province === 'tianqiong')!
    expect(tianqiong.name).toBe('天穹')
    expect(tianqiong.divergent).toBe(true)
    expect(tianqiong.text).toBe('天穹（另有 凌霄、凌霄宗、凌霄脊）')
    expect(rows.filter((r) => r.divergent)).toHaveLength(1)
    expect(rows.find((r) => r.province === 'beimo')!.text).toBe('北漠')
  })
})

describe('worldGridConsistency R5 — 不变量审计 / falsifier 加固', () => {
  it('auditWorldGridConsistency 真表全绿，同时如实报出一个已知分歧域', () => {
    const audit = auditWorldGridConsistency()
    expect(audit.ok).toBe(true)
    expect(audit.cells).toBe(9)
    expect(audit.gridOk).toBe(true)
    expect(audit.canonicalCount).toBe(9)
    expect(audit.aliasCount).toBe(3)
    expect(audit.aliasProblems).toEqual([])
    expect(audit.divergenceCount).toBe(1)
    expect(audit.divergentProvinces).toEqual(['tianqiong'])
    expect(audit.deterministic).toBe(true)
  })

  it('aliasAudit 点名未知目标 / 空键 / 与规范名同写的假别名', () => {
    expect(aliasAudit({ '凌霄': 'tianqiong' })).toEqual([])
    expect(aliasAudit({ '凌霄': 'nope' })[0]).toContain('unknown target')
    expect(aliasAudit({ '': 'tianqiong' })[0]).toContain('empty key')
    expect(aliasAudit({ '天穹': 'tianqiong' })[0]).toContain('equals canonical')
    expect(aliasAudit(null as unknown as Record<string, string>)).toEqual(['alias table: not an object'])
  })

  it('两次审计逐字相等，且审计过程不改任何源表', () => {
    const a = JSON.stringify(auditWorldGridConsistency())
    const b = JSON.stringify(auditWorldGridConsistency())
    expect(a).toBe(b)
    expect(climateOf('tianqiong')!.name).toBe('凌霄')
    expect(gridConsistency().ok).toBe(true)
  })

  it('别名都能收敛到真域且规范名非空，原型链键不混进别名计数', () => {
    const audit = auditWorldGridConsistency()
    expect(audit.aliasCount).toBe(Object.keys(PROVINCE_NAME_ALIASES).length)
    for (const key of Object.keys(PROVINCE_NAME_ALIASES)) {
      expect(resolveProvinceId(key)).not.toBeNull()
      expect(canonicalProvinceName(key).length).toBeGreaterThan(0)
    }
    expect(Object.keys(PROVINCE_NAME_ALIASES)).not.toContain('__proto__')
  })
})

describe('worldGridConsistency R5 — REJECT 修复：确定性真复算与跨域名假别名', () => {
  it('deterministic 真复算两次：两次读数不同就不报确定', () => {
    let n = 0
    const alternating = () => (n++ % 2 === 0 ? 'A' : 'B')
    const audit = auditWorldGridConsistency(alternating)
    expect(audit.deterministic).toBe(false)
    expect(audit.ok).toBe(false)
    const stable = auditWorldGridConsistency(() => 'SAME')
    expect(stable.deterministic).toBe(true)
    expect(auditWorldGridConsistency().deterministic).toBe(true)
  })

  it('aliasAudit 点名跨域规范名/域 id 写成的假别名，不只查目标自己的名字', () => {
    expect(aliasAudit({ '东莱': 'tianqiong' })[0]).toContain('equals canonical')
    expect(aliasAudit({ '天穹': 'zhongzhou' })[0]).toContain('equals canonical')
    expect(aliasAudit({ 'tianqiong': 'tianqiong' })[0]).toContain('equals canonical')
    expect(aliasAudit(PROVINCE_NAME_ALIASES)).toEqual([])
  })
})
