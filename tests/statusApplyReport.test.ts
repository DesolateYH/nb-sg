import { describe, it, expect } from 'vitest'
import {
  applyVerdictText, classifyApply, statusApplyReport, statusApplySummaryText,
  type ApplyVerdict,
} from '../shared/statusApplyReport'
import { applyStatus, type StatusApply, type StatusInstance } from '../shared/status'

describe('statusApplyReport 挂状态结果分类与文案', () => {
  it('合法 apply 判 applied，未知 id（含原型键）判 unknown-id', () => {
    const list: StatusInstance[] = []
    expect(classifyApply(list, { id: 'zhongdu', duration: 5, mag: 3 })).toBe('applied')
    expect(classifyApply(list, { id: 'nope', duration: 5 })).toBe('unknown-id')
    expect(classifyApply(list, { id: 'toString', duration: 5 })).toBe('unknown-id')
    expect(classifyApply(list, { id: 42, duration: 5 })).toBe('bad-entry')
  })

  it('坏列表与坏条目分别归类，坏时长一律 bad-duration', () => {
    const list: StatusInstance[] = []
    for (const bad of [null, undefined, 42, 'x', {}, { find() {}, push() {} }]) {
      expect(classifyApply(bad, { id: 'zhongdu', duration: 5 })).toBe('bad-list')
    }
    for (const bad of [null, undefined, 7, {}, { duration: 5 }]) {
      expect(classifyApply(list, bad)).toBe('bad-entry')
    }
    for (const d of [0, -1, NaN, Infinity, -Infinity, '5']) {
      expect(classifyApply(list, { id: 'zhongdu', duration: d })).toBe('bad-duration')
    }
  })

  it('只读容器与只读同名条目判 read-only，不读坏 id 的属性', () => {
    const frozenList: any = Object.freeze([] as StatusInstance[])
    expect(classifyApply(frozenList, { id: 'zhongdu', duration: 5 })).toBe('read-only')
    const frozenEntry = Object.freeze({ id: 'zhongdu', remain: 9, mag: 2, acc: 0, stacks: 1 })
    expect(classifyApply([frozenEntry], { id: 'zhongdu', duration: 5 })).toBe('read-only')
  })

  it('报告逐行给出可读文案，统计与真实挂状态结果一致', () => {
    const applies: any[] = [
      { id: 'zhongdu', duration: 5, mag: 3 },
      null,
      { id: 'nope', duration: 5 },
      { id: 'jiansu', duration: 0 },
      { id: 'xuanyun', duration: 2 },
    ]
    const list: StatusInstance[] = []
    const report = statusApplyReport(list, applies)
    expect(report.rows).toHaveLength(5)
    expect(report.rows.map((r) => r.verdict)).toEqual([
      'applied', 'bad-entry', 'unknown-id', 'bad-duration', 'applied',
    ] as ApplyVerdict[])
    expect(report.applied).toBe(2)
    expect(report.added).toBe(2)
    expect(report.refused).toBe(3)
    expect(report.ok).toBe(false)
    expect(report.rows.every((r) => applyVerdictText(r.verdict).length > 0)).toBe(true)
    for (const a of applies) if (a) applyStatus(list, a.id, a.duration, a.mag)
    expect(list).toHaveLength(report.added)
    expect(statusApplySummaryText(report)).toContain('已挂 2 条')
    expect(statusApplySummaryText(report)).toContain('忽略 3 条')
  })

  it('同名刷新不算新增：added 与真实批量执行后的净增量一致', () => {
    // falsifier failure_scenario: applied 是「接受」，不是「新增」
    const list: StatusInstance[] = [{ id: 'zhongdu', remain: 5, mag: 3, acc: 0, stacks: 1 }]
    const r = statusApplyReport(list, [{ id: 'zhongdu', duration: 8, mag: 7 }])
    expect(r.rows[0].verdict).toBe('applied')
    expect(r.rows[0].fresh).toBe(false)
    expect(r.applied).toBe(1)
    expect(r.added).toBe(0)
    applyStatus(list, 'zhongdu', 8, 7)
    expect(list).toHaveLength(1 + r.added)

    const dupList: StatusInstance[] = []
    const dup: StatusApply[] = [{ id: 'jiansu', duration: 2 }, { id: 'jiansu', duration: 4 }]
    const r2 = statusApplyReport(dupList, dup)
    expect(r2.applied).toBe(2)
    expect(r2.added).toBe(1)
    expect(r2.rows.map((x) => x.fresh)).toEqual([true, false])
    for (const a of dup) applyStatus(dupList, a.id, a.duration)
    expect(dupList).toHaveLength(r2.added)
  })

  it('全绿报告稳定、确定，且不改动输入列表', () => {
    const list: StatusInstance[] = []
    const applies = [{ id: 'zhongdu', duration: 5 }, { id: 'jiansu', duration: 2 }]
    const a = statusApplyReport(list, applies)
    const b = statusApplyReport(list, applies)
    expect(a.ok).toBe(true)
    expect(a.refused).toBe(0)
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
    expect(statusApplySummaryText(a)).toBe(statusApplySummaryText(b))
    expect(list).toEqual([])
    expect(applies).toHaveLength(2)
  })
})
