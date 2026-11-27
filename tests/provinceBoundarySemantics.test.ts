import { describe, it, expect } from 'vitest'
import {
  BOUNDARY_PROBES, semanticsOfLookup, boundaryLookupSemantics,
  boundaryProbeTable, boundaryAgreement, boundaryExtremes,
  boundaryConsumerSemantics, consumerObservedAt, boundaryAnchorAgreement,
  boundaryLegendRows, boundaryConsumerRows, boundarySemanticsText,
  provinceBoundaryAudit, boundarySemanticsSnapshot, BOUNDARY_CONSUMER_DECLARATIONS,
} from '../shared/world/provinceBoundarySemantics'
import type { ConsumerDeclarationInput } from '../shared/world/provinceBoundarySemantics'
import { provinceAt as boundsProvinceAt } from '../shared/world/worldBounds'
import { provinceAt as dataProvinceAt } from '../shared/world/provinces'
import { provinceAt as segmentProvinceAt } from '../shared/world/borderSegments'

describe('P04-R1 两套边界归属口径的核心声明', () => {
  it('四条外缘探针：东 (28800,4800) / 北 (14400,0) / 西 (0,4800) / 南 (14400,28800)', () => {
    expect(BOUNDARY_PROBES.map((p) => [p.x, p.y])).toEqual([
      [28800, 4800], [14400, 0], [0, 4800], [14400, 28800],
    ])
  })

  it('semanticsOfLookup 按上界实测把三份 provinceAt 分成两套口径', () => {
    expect(semanticsOfLookup(boundsProvinceAt)).toBe('inclusive')
    expect(semanticsOfLookup(dataProvinceAt)).toBe('half-open')
    expect(semanticsOfLookup(segmentProvinceAt)).toBe('half-open')
  })

  it('边界归属清单逐项声明三份 provinceAt 的口径', () => {
    expect(boundaryLookupSemantics()).toEqual([
      { lookup: 'worldBounds.provinceAt', semantics: 'inclusive' },
      { lookup: 'provinces.provinceAt', semantics: 'half-open' },
      { lookup: 'borderSegments.provinceAt', semantics: 'half-open' },
    ])
  })
})

describe('P04-R2 四条边界的口径差异与极值守门', () => {
  it('东/南上界两缘三份判定分歧，北/西下界两缘三份一致', () => {
    const rows = boundaryProbeTable()
    expect(rows.map((r) => [r.probe, r.agreement])).toEqual([
      ['east', 'diverge'], ['north', 'agree'], ['west', 'agree'], ['south', 'diverge'],
    ])
    expect(rows[0]).toMatchObject({
      coordinate: '(28800,4800)', worldBounds: true, provinces: false, segments: false,
    })
    expect(rows[3]).toMatchObject({
      worldBounds: true, provinces: false, segments: false,
    })
    expect(rows[1]).toMatchObject({
      worldBounds: true, provinces: true, segments: true,
    })
    expect(rows[2]).toMatchObject({
      worldBounds: true, provinces: true, segments: true,
    })
  })

  it('boundaryAgreement 按探针 id 给出分歧，未知 id 返回 null', () => {
    expect(boundaryAgreement('east')).toBe('diverge')
    expect(boundaryAgreement('north')).toBe('agree')
    expect(boundaryAgreement('nope')).toBeNull()
  })

  it('极值：紧贴内侧都归属，上界角点只有 inclusive 归属，界外/非有限全拒', () => {
    expect(boundaryExtremes().map((e) => [
      e.name, e.inBounds, e.bounds, e.data, e.segments,
    ])).toEqual([
      ['justInsideEast', true, true, true, true],
      ['justInsideSouth', true, true, true, true],
      ['corner', true, true, false, false],
      ['outside', false, false, false, false],
      ['nan', false, false, false, false],
      ['infinity', false, false, false, false],
    ])
  })

  it('semanticsOfLookup 对拿不到域的 lookup（null/undefined/抛错）一律判 half-open', () => {
    expect(semanticsOfLookup(() => null)).toBe('half-open')
    expect(semanticsOfLookup(() => undefined)).toBe('half-open')
    expect(semanticsOfLookup(() => { throw new Error('boom') })).toBe('half-open')
    expect(semanticsOfLookup(() => ({ id: 'zhongzhou' }))).toBe('inclusive')
  })
})

describe('P04-R3 与真实消费者 / 既有锚点集成', () => {
  it('天气与边界守门用 inclusive，时钟与关隘用 half-open，实测与声明一致', () => {
    const rows = boundaryConsumerSemantics()
    expect(rows.map((r) => [r.consumer, r.declared, r.observed, r.matches])).toEqual([
      ['weather', 'inclusive', 'inclusive', true],
      ['clock', 'half-open', 'half-open', true],
      ['boundary-guard', 'inclusive', 'inclusive', true],
      ['border-gate', 'half-open', 'half-open', true],
    ])
    expect(rows.every((r) => r.matches)).toBe(true)
  })

  it('consumerObservedAt 实测东缘，未知消费者/原型链键返回 null', () => {
    expect(consumerObservedAt('weather')).toBe('inclusive')
    expect(consumerObservedAt('clock')).toBe('half-open')
    expect(consumerObservedAt('boundary-guard')).toBe('inclusive')
    expect(consumerObservedAt('border-gate')).toBe('half-open')
    expect(consumerObservedAt('nope')).toBeNull()
    expect(consumerObservedAt('toString')).toBeNull()
  })

  it('既有地标与驿站都不落在争议上界，两份 provinceAt 对它们结论一致', () => {
    const report = boundaryAnchorAgreement()
    expect(report.anchors).toBeGreaterThan(0)
    expect(report.disagree).toEqual([])
    expect(report.onUpperEdge).toEqual([])
  })
})

describe('P04-R4 派生呈现与语义文案', () => {
  it('边界图例四条，上界标记由坐标现算，分歧/一致文案来自实测', () => {
    const rows = boundaryLegendRows()
    expect(rows.map((r) => [r.probe, r.upperEdge, r.agreement, r.note])).toEqual([
      ['east', true, 'diverge', '边界归属分歧：含上界口径归域，half-open 口径归界外'],
      ['north', false, 'agree', '边界归属一致：三份判定都归域'],
      ['west', false, 'agree', '边界归属一致：三份判定都归域'],
      ['south', true, 'diverge', '边界归属分歧：含上界口径归域，half-open 口径归界外'],
    ])
    expect(rows[0]).toMatchObject({
      name: '东缘', coordinate: '(28800,4800)', inclusiveHit: true, halfOpenHit: false,
    })
  })

  it('消费者文案行逐方给出口径与实测一致性', () => {
    expect(boundaryConsumerRows().map((r) => r.line)).toEqual([
      '天气（weather）用含上界口径；实测与声明一致',
      '时钟（clock）用 half-open 口径；实测与声明一致',
      '边界守门（boundary-guard）用含上界口径；实测与声明一致',
      '关隘（border-gate）用 half-open 口径；实测与声明一致',
    ])
  })

  it('语义总览点名两条分歧上界与四方口径，重复调用结果相同', () => {
    const text = boundarySemanticsText()
    expect(text).toContain('(28800,4800)')
    expect(text).toContain('(14400,28800)')
    expect(text).toContain('天气')
    expect(text).toContain('时钟')
    expect(text).toContain('half-open')
    expect(boundarySemanticsText()).toBe(text)
  })
})

describe('P04-R5 不变量审计与 falsifier 加固', () => {
  it('真实数据审计全绿，十项逐行核对口径/边界/消费者/极值/锚点/确定性', () => {
    const report = provinceBoundaryAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.rows.map((r) => [r.name, r.ok])).toEqual([
      ['probe-shape', true],
      ['probe-coordinates', true],
      ['lookup-semantics', true],
      ['upper-edges-diverge', true],
      ['lower-edges-agree', true],
      ['declaration-shape', true],
      ['declaration-behavior', true],
      ['extremes', true],
      ['anchors', true],
      ['deterministic', true],
    ])
  })

  it('注入被改坏的声明会被点名，审计不再 ok', () => {
    const tampered = BOUNDARY_CONSUMER_DECLARATIONS.map((d) =>
      d.consumer === 'clock' ? { ...d, declared: 'inclusive' as const } : d)
    const report = provinceBoundaryAudit(tampered)
    expect(report.ok).toBe(false)
    expect(report.rows.find((r) => r.name === 'declaration-behavior')?.ok).toBe(false)
    expect(report.failures.join(' ')).toContain('clock')
  })

  it('声明形状非法（原型链键/未知口径/空值）先被形状闸拦下', () => {
    const bad = [
      { consumer: 'toString', name: 'toString', declared: 'inclusive' as const },
      { consumer: 'weather', name: '坏口径', declared: 'sideways' as never },
      null as unknown as ConsumerDeclarationInput,
    ]
    const report = provinceBoundaryAudit(bad)
    expect(report.ok).toBe(false)
    expect(report.rows.find((r) => r.name === 'declaration-shape')?.ok).toBe(false)
  })

  it('单独注入原型链键声明时形状闸就拦下，不等到行为闸', () => {
    const bad = [{ consumer: 'toString', name: '原型链键', declared: 'inclusive' as const }]
    const report = provinceBoundaryAudit(bad)
    expect(report.rows.find((r) => r.name === 'declaration-shape')?.ok).toBe(false)
  })

  it('确定性快照两次调用逐字相同，且含两套口径与四方声明', () => {
    const snap = boundarySemanticsSnapshot()
    expect(snap).toBe(boundarySemanticsSnapshot())
    expect(snap).toContain('worldBounds.provinceAt')
    expect(snap).toContain('boundary-guard')
  })
})
