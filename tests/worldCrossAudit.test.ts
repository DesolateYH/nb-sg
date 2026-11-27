/**
 * 九域跨表体检（shared/world/worldCrossAudit.ts）的行为测试。
 *
 * 把九域层的七个既有审计逐条带前缀汇总成一份报告；worldAudit() 那六项
 * 旧子系统的形状不动。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import {
  CROSS_KEYS, CROSS_PREFIX, worldCrossAudit, worldCrossAuditData,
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
