import { describe, expect, it } from 'vitest'
import {
  auditTouchLayout, hitButton, touchLayout, touchOverlayText, type TouchButton, type TouchLayout,
} from '../client/ui/touchLayout'

/** 变异硬化：正常布局必须通过审计（含确定性判定）；两圈恰好相切算重叠；非有限触点不命中；空布局不出文案。 */
describe('touchLayout 变异硬化', () => {
  it('正常布局通过审计，且审计报告为确定性', () => {
    const l = touchLayout(390, 844, 4)
    const report = auditTouchLayout(l, { w: 390, h: 844 })
    expect(report.ok).toBe(true)
    expect(report.deterministic).toBe(true)
    expect(report.problems).toEqual([])
  })

  it('两圈恰好相切（圆心距 = 两半径之和）也算重叠', () => {
    const btn = (id: string, x: number, y: number, r: number): TouchButton => (
      { id: id as TouchButton['id'], slot: -1, label: id, x, y, r }
    )
    const l = {
      stick: { x: 60, y: 700, r: 40 },
      buttons: [btn('atk', 200, 400, 20), btn('med', 240, 400, 20)],
    } as unknown as TouchLayout
    const report = auditTouchLayout(l, { w: 390, h: 844 })
    expect(report.problems.some((p) => p.includes('重叠'))).toBe(true)
  })

  it('非有限触点不命中任何按钮，哪怕 x 是 NaN', () => {
    const l = touchLayout(390, 844, 4)
    expect(hitButton(l, NaN, 400)).toBeNull()
    expect(hitButton(l, 400, NaN)).toBeNull()
  })

  it('没有布局时覆盖文案为空串，有布局时给出文案', () => {
    expect(touchOverlayText(null)).toBe('')
    expect(touchOverlayText(touchLayout(390, 844, 4))).not.toBe('')
  })
})
