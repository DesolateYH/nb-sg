import { describe, it, expect } from 'vitest'
import { safeIntervalMs, DEFAULT_INTERVAL_MS, MIN_INTERVAL_MS, waitPlan, waitPlanText, auditWaitGuards, waitGuardSelfCheck, AUDIT_MAX_PROBES } from '../scripts/lib/waitUntilGuard.mjs'
import { waitUntil } from '../scripts/lib/waitUntil.mjs'

describe('waitUntil interval 守门（边界 / 极值）', () => {
  it('合法间隔原样保留', () => {
    expect(safeIntervalMs(200)).toBe(200)
    expect(safeIntervalMs(50)).toBe(50)
    expect(safeIntervalMs(1)).toBe(1)
    expect(safeIntervalMs(1e308)).toBe(1e308)
  })

  it('非正 / 非有限 / 过小 / 非数字统一退化为默认 200ms', () => {
    for (const v of [0, -0, -1, -Infinity, Infinity, NaN, Number.MIN_VALUE, 0.5, null, undefined, '200', {}, true]) {
      expect(safeIntervalMs(v), `bad interval ${String(v)}`).toBe(DEFAULT_INTERVAL_MS)
    }
  })

  it('自定义 fallback 合法时生效，非法时回落到 200', () => {
    expect(safeIntervalMs(0, 25)).toBe(25)
    expect(safeIntervalMs(0, 0)).toBe(200)
    expect(safeIntervalMs(0, NaN)).toBe(200)
    expect(safeIntervalMs(0, Infinity)).toBe(200)
  })

  it('常量自洽：默认值本身必然是合法步长', () => {
    expect(DEFAULT_INTERVAL_MS).toBeGreaterThanOrEqual(MIN_INTERVAL_MS)
    expect(safeIntervalMs(DEFAULT_INTERVAL_MS)).toBe(DEFAULT_INTERVAL_MS)
  })

  it('统一出口暴露守门，且与 waitUntil 实际步长同源', async () => {
    const H = await import('./helpers/index')
    expect(H, 'helpers 缺少 safeIntervalMs').toHaveProperty('safeIntervalMs')
    expect(H.safeIntervalMs).toBe(safeIntervalMs)
    expect(H.DEFAULT_INTERVAL_MS).toBe(DEFAULT_INTERVAL_MS)
    expect(H.MIN_INTERVAL_MS).toBe(MIN_INTERVAL_MS)

    const sleeps: number[] = []
    const v = await H.waitUntil(async () => 1, () => false, 500, async (ms) => { sleeps.push(ms) }, 0)
    expect(sleeps).toEqual([H.DEFAULT_INTERVAL_MS, H.DEFAULT_INTERVAL_MS, H.DEFAULT_INTERVAL_MS])
    expect(v).toBe(1)
  })
})

describe('waitUntil 派生数据与呈现', () => {
  it('waitPlan 按 i*interval<ms 的循环口径算出探针次数', () => {
    expect(waitPlan(600, 200)).toEqual({ interval: 200, probes: 3, guarded: false })
    expect(waitPlan(500, 200)).toEqual({ interval: 200, probes: 3, guarded: false })
    expect(waitPlan(0, 200)).toEqual({ interval: 200, probes: 0, guarded: false })
    expect(waitPlan(-10, 200)).toEqual({ interval: 200, probes: 0, guarded: false })
  })

  it('非法 interval 标为 guarded，探针数按守门后的默认步长算', () => {
    for (const bad of [0, -5, NaN, Infinity, Number.MIN_VALUE, 'x']) {
      const plan = waitPlan(1000, bad)
      expect(plan.interval, `bad interval ${String(bad)}`).toBe(DEFAULT_INTERVAL_MS)
      expect(plan.probes).toBe(5)
      expect(plan.guarded).toBe(true)
    }
  })

  it('非有限 ms 视为不发起轮询', () => {
    expect(waitPlan(Infinity, 200).probes).toBe(0)
    expect(waitPlan(NaN, 200).probes).toBe(0)
  })

  it('waitPlanText 产出稳定中文文案并标注修正', () => {
    expect(waitPlanText(waitPlan(600, 200))).toBe('每 200ms 探一次，最多 3 次')
    expect(waitPlanText(waitPlan(1000, 0))).toBe('每 200ms 探一次，最多 5 次（非法间隔已修正）')
  })

  it('plan.probes 与 waitUntil 实际探针次数一致', async () => {
    const plan = waitPlan(500, 0)
    let calls = 0
    await waitUntil(async () => { calls++; return calls }, () => false, 500, async () => {}, 0)
    expect(calls).toBe(plan.probes)
  })
})

describe('waitUntil 守门不变量审计', () => {
  it('空样本与合法/非法混合样本都干净', () => {
    expect(auditWaitGuards([])).toEqual({ ok: true, anomalies: [] })
    const samples = [
      { ms: 600, intervalMs: 200 },
      { ms: 1000, intervalMs: 0 },
      { ms: 500, intervalMs: -5 },
      { ms: 1000, intervalMs: NaN },
      { ms: 1000, intervalMs: Infinity },
      { ms: 1000, intervalMs: Number.MIN_VALUE },
      { ms: 0, intervalMs: 200 },
      { ms: -10, intervalMs: 200 },
      { ms: Infinity, intervalMs: 200 },
    ]
    expect(auditWaitGuards(samples)).toEqual({ ok: true, anomalies: [] })
  })

  it('声称的 plan 与派生结果不一致会被逐字段报出', () => {
    const wrong = [
      { ms: 1000, intervalMs: 0, plan: { interval: 50, probes: 5, guarded: true } },
      { ms: 1000, intervalMs: 0, plan: { interval: 200, probes: 99, guarded: true } },
      { ms: 1000, intervalMs: 0, plan: { interval: 200, probes: 5, guarded: false } },
    ]
    const r = auditWaitGuards(wrong)
    expect(r.ok).toBe(false)
    expect(r.anomalies.map((a: { reason: string }) => a.reason)).toEqual([
      'plan.interval 不一致', 'plan.probes 不一致', 'plan.guarded 不一致',
    ])
  })

  it('坏样本不抛错，逐条记为 anomaly', () => {
    const r = auditWaitGuards([null, 'bad', 42])
    expect(r.ok).toBe(false)
    expect(r.anomalies.map((a: { reason: string }) => a.reason)).toEqual(['样本非对象', '样本非对象', '样本非对象'])
  })

  it('自检覆盖全部已知非法 interval 且规模有上限', () => {
    expect(AUDIT_MAX_PROBES).toBeGreaterThan(0)
    const r = waitGuardSelfCheck()
    expect(r.ok).toBe(true)
    expect(r.samples).toBeGreaterThan(50)
  })

  it('确定性 fuzz 样本下循环口径与派生探针数恒一致', () => {
    let seed = 20261127
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
    const samples = Array.from({ length: 500 }, () => ({ ms: rnd() * 5000, intervalMs: 1 + rnd() * 500 }))
    expect(auditWaitGuards(samples).anomalies).toEqual([])
  })
})
