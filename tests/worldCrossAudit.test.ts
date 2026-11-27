/**
 * 九域跨表体检（shared/world/worldCrossAudit.ts）的行为测试。
 *
 * 把九域层的七个既有审计逐条带前缀汇总成一份报告；worldAudit() 那六项
 * 旧子系统的形状不动。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import {
  CROSS_KEYS, CROSS_PREFIX, worldCrossAudit, worldCrossAuditData,
  worldCrossText, worldCrossLegend, worldCrossSelfAudit, worldCrossSelfAuditData,
} from '../shared/world/worldCrossAudit'
import { worldBoundsAudit } from '../shared/world/worldBoundsAudit'
import { provinceAudit } from '../shared/world/provinces'
import { auditGateNetwork } from '../shared/world/gateNetwork'
import { auditBorders } from '../shared/world/borderSegments'
import { worldTravelAudit } from '../shared/world/worldTravel'
import { worldMarkers } from '../shared/world/worldMarkers'
import { auditWorldEvents } from '../shared/world/worldEvents'

describe('worldCrossAudit —— 九域跨表体检核心', () => {
  it('真世界七项全绿、问题零条，报告可复现且确定', () => {
    const r = worldCrossAudit()
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.checked).toBeGreaterThan(0)
    expect(r.deterministic).toBe(true)
    expect(CROSS_KEYS).toHaveLength(7)
    for (const key of CROSS_KEYS) {
      expect(r.parts[key].ok).toBe(true)
      expect(r.parts[key].checked).toBeGreaterThan(0)
    }
    expect(r).toEqual(worldCrossAudit())
  })
})

describe('worldCrossAuditData —— 边界与坏输入守门', () => {
  it('问题清单不是数组时点名清单非法，不把字符串拆成单字问题', () => {
    const r = worldCrossAuditData({
      markers: { ok: false, problems: '坏清单' as unknown as string[], checked: 1 },
    })
    expect(r.ok).toBe(false)
    expect(r.problems).toEqual(['标记:问题清单非法'])
    expect(r.parts.markers.checked).toBe(1)
  })

  it('空白问题行不占比；全空白且 ok=false 时仍报未通过', () => {
    const r = worldCrossAuditData({
      gates: { ok: false, problems: ['', '   ', '真问题'] },
      borders: { ok: false, problems: [' \t '] },
    })
    expect(r.problems).toEqual(['关隘:真问题', '边界:未通过'])
  })

  it('分项计数溢出与负数被收窄，汇总 checked 恒为安全整数', () => {
    const r = worldCrossAuditData({
      bounds: { ok: true, checked: Number.MAX_SAFE_INTEGER },
      province: { ok: true, checked: 1e308 },
      gates: { ok: true, checked: -5 },
      borders: { ok: true, checked: NaN },
    })
    expect(Number.isSafeInteger(r.checked)).toBe(true)
    expect(r.checked).toBe(Number.MAX_SAFE_INTEGER)
    expect(r.parts.gates.checked).toBe(0)
    expect(r.parts.borders.checked).toBe(0)
  })

  it('两次采集读到不同清单时确定性为假', () => {
    let n = 0
    const r = worldCrossAuditData({
      bounds: {
        ok: false,
        get problems() { n += 1; return [`第${n}次`] },
      } as { ok: boolean; problems: string[] },
    })
    expect(r.deterministic).toBe(false)
  })
})

describe('worldCrossAudit —— 与七个既有审计的集成', () => {
  it('来源表按固定顺序列出七项，计数逐项取自真审计', () => {
    const r = worldCrossAudit()
    const sources = r.sources
    expect(sources.map((s) => s.key)).toEqual([...CROSS_KEYS])
    expect(sources.map((s) => s.label)).toEqual(CROSS_KEYS.map((k) => CROSS_PREFIX[k]))
    const want: Record<string, number> = {
      bounds: worldBoundsAudit().rows.length,
      province: provinceAudit().count,
      gates: auditGateNetwork().nodes + auditGateNetwork().gates,
      borders: auditBorders().segments,
      travel: worldTravelAudit().samples,
      markers: worldMarkers().length,
      events: auditWorldEvents().defs,
    }
    for (const s of sources) {
      expect(s.checked).toBe(want[s.key])
      expect(s.ok).toBe(r.parts[s.key].ok)
      expect(s.ok).toBe(true)
    }
    expect(sources.reduce((sum, s) => sum + s.checked, 0)).toBe(r.checked)
  })

  it('注入分项只列出实际提供的来源，坏输入来源表为空', () => {
    const r = worldCrossAuditData({
      province: { ok: true, checked: 9 },
      markers: { ok: false, checked: 3, problems: ['坏标记'] },
    })
    expect(r.sources.map((s) => s.key)).toEqual(['province', 'markers'])
    expect(r.sources[1].label).toBe('标记')
    expect(r.sources[1].ok).toBe(false)
    expect(worldCrossAuditData(null).sources).toEqual([])
  })

  it('超大计数时 checked 夹到安全上限，来源表仍保留分项原始安全值', () => {
    const r = worldCrossAuditData({
      bounds: { ok: true, checked: Number.MAX_SAFE_INTEGER },
      province: { ok: true, checked: 1e308 },
    })
    expect(Number.isSafeInteger(r.checked)).toBe(true)
    expect(r.checked).toBe(Number.MAX_SAFE_INTEGER)
    expect(r.sources.map((s) => s.checked)).toEqual([
      Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER,
    ])
    expect(r.sources.reduce((sum, s) => sum + s.checked, 0)).toBe(
      2 * Number.MAX_SAFE_INTEGER,
    )
  })
})

describe('worldCrossAudit —— 摘要文案与图例', () => {
  const report = worldCrossAudit()

  it('摘要串点名状态、覆盖表数、检查项数与问题数，坏报告给空串', () => {
    const text = worldCrossText(report)
    expect(text).toContain('九域跨表体检')
    expect(text).toContain('通过')
    expect(text).toContain('覆盖 7 表')
    expect(text).toContain(`${report.checked} 项`)
    expect(text).toContain('0 条')
    const bad = { ...report, ok: false, problems: ['域界:格子错'] }
    expect(worldCrossText(bad)).toContain('未通过')
    expect(worldCrossText(bad)).toContain('域界:格子错')
    const many = { ...report, problems: ['第一', '第二', '第三', '第四'] }
    const clipped = worldCrossText(many)
    expect(clipped).toContain('第一')
    expect(clipped).not.toContain('第四')
    expect(worldCrossText(null)).toBe('')
  })

  it('图例七项、色号有限、状态取自分项、每次新数组', () => {
    const rows = worldCrossLegend(report)
    expect(rows).toHaveLength(7)
    expect(rows.map((r) => r.key)).toEqual([...CROSS_KEYS])
    expect(rows.map((r) => r.label)).toEqual(CROSS_KEYS.map((k) => CROSS_PREFIX[k]))
    for (const r of rows) {
      expect(Number.isFinite(r.color)).toBe(true)
      expect(r.ok).toBe(true)
      expect(r.checked).toBe(report.parts[r.key].checked)
    }
    expect(worldCrossLegend(report)).not.toBe(rows)
    rows[0].label = '改过'
    expect(worldCrossLegend(report)[0].label).not.toBe('改过')
    expect(worldCrossLegend(null)).toEqual([])
    const bad = {
      ...report,
      parts: { ...report.parts, gates: { ok: false, checked: 0 } },
    }
    expect(worldCrossLegend(bad).find((r) => r.key === 'gates')?.ok).toBe(false)
  })
})

describe('worldCrossSelfAudit —— 元审计', () => {
  it('真世界自检零问题，报告可复现且确定', () => {
    const r = worldCrossSelfAudit()
    expect(r.ok).toBe(true)
    expect(r.problems).toEqual([])
    expect(r.checked).toBeGreaterThan(0)
    expect(r.deterministic).toBe(true)
    expect(r).toEqual(worldCrossSelfAudit())
  })

  it('坏报告、坏来源与缺项被逐条抓出，坏输入明确拒绝', () => {
    const good = worldCrossAudit()
    const bad = worldCrossSelfAuditData({
      report: {
        ...good,
        ok: false,
        problems: ['域界:出界'],
        sources: good.sources.map((s, i) =>
          i === 0 ? { ...s, checked: s.checked + 1 } : s),
      },
    })
    expect(bad.ok).toBe(false)
    expect(bad.problems.some((p) => p.includes('体检'))).toBe(true)
    expect(bad.problems.some((p) => p.includes('来源'))).toBe(true)

    const missing = worldCrossSelfAuditData({
      report: { ...good, sources: good.sources.slice(0, 6) },
    })
    expect(missing.problems.some((p) => p.includes('来源表'))).toBe(true)

    const dup = worldCrossSelfAuditData({
      report: { ...good, sources: [...good.sources.slice(0, 6), good.sources[0]] },
    })
    expect(dup.problems.some((p) => p.includes('来源'))).toBe(true)

    expect(worldCrossSelfAuditData(null).problems).toEqual(['输入非法'])
  })

  it('坏报告的计数非法时自检 checked 仍为安全整数', () => {
    const good = worldCrossAudit()
    for (const badChecked of [NaN, -Infinity, Infinity, -1]) {
      const r = worldCrossSelfAuditData({
        report: { ...good, checked: badChecked },
      })
      expect(r.problems.some((p) => p.includes('计数非法'))).toBe(true)
      expect(Number.isSafeInteger(r.checked)).toBe(true)
    }
    for (const oddChecked of [
      1.5, 0.1, Number.MAX_SAFE_INTEGER + 4, Number.MAX_SAFE_INTEGER - 3,
    ]) {
      const r = worldCrossSelfAuditData({
        report: { ...good, checked: oddChecked },
      })
      expect(Number.isSafeInteger(r.checked)).toBe(true)
    }
  })

  it('报告分项缺 key 时自检点名缺失', () => {
    const good = worldCrossAudit()
    const parts = Object.fromEntries(
      Object.entries(good.parts).filter(([k]) => k !== 'gates'),
    ) as typeof good.parts
    const r = worldCrossSelfAuditData({ report: { ...good, parts } })
    expect(r.problems.some((p) => p.includes('分项缺失'))).toBe(true)
  })
})
