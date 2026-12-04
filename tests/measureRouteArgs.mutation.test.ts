import { describe, expect, it } from 'vitest'
import { auditPlan, planFromArgv } from '../shared/measureRouteArgs'

describe('measureRouteArgs 变异硬化：flag 取值守卫、repeat 下界与等级下界', () => {
  it('未给出的 flag 不会把位置参数误读成取值', () => {
    const r = planFromArgv(['5'])
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.plan.repeat).toBe(1)
  })

  it('--repeat 0 被拒绝（正整数从 1 起），并点名 --repeat', () => {
    const r = planFromArgv(['--repeat', '0'])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.text).toBe('参数错误：--repeat 必须是正整数')
  })

  it('--repeat 非整数（2.5）被拒绝，并点名 --repeat', () => {
    const r = planFromArgv(['--repeat', '2.5'])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.text).toBe('参数错误：--repeat 必须是正整数')
  })

  it('检查点必须是正整数：1 合法，1.5 与 0 都被审计点名', () => {
    const ok = planFromArgv(['--only', 'jianshi:12:solo'])
    if (!ok.ok) throw new Error('前提失败')
    expect(auditPlan({ ...ok.plan, checkpoints: [1] })).toEqual([])
    expect(auditPlan({ ...ok.plan, checkpoints: [1.5] }).length).toBeGreaterThan(0)
    expect(auditPlan({ ...ok.plan, checkpoints: [0] }).length).toBeGreaterThan(0)
  })

  it('spec 等级 1 是合法等级，审计不点名「等级非法」', () => {
    const ok = planFromArgv(['--only', 'jianshi:12:solo'])
    if (!ok.ok) throw new Error('前提失败')
    const problems = auditPlan({ ...ok.plan, spec: { cls: 'jianshi', level: 1, mode: 'solo' } })
    expect(problems.some((p) => p.includes('等级非法'))).toBe(false)
  })
})
