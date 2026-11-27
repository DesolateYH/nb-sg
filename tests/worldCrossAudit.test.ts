/**
 * 九域跨表体检（shared/world/worldCrossAudit.ts）的行为测试。
 *
 * 把九域层的七个既有审计逐条带前缀汇总成一份报告；worldAudit() 那六项
 * 旧子系统的形状不动。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import {
  CROSS_KEYS, worldCrossAudit, worldCrossAuditData,
} from '../shared/world/worldCrossAudit'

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
