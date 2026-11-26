import { describe, it, expect } from 'vitest'
import {
  statusFuzzCoverage, statusFuzzReaderCheck, statusFuzzViewCheck,
} from '../shared/statusStackFuzzIntegration'
import { STATUSES } from '../shared/status'
import { statusRows } from '../client/ui/statusInfo'

describe('statusStackFuzz 与既有状态模块集成', () => {
  it('覆盖率只用既有状态目录的 id 与效果，确定且坏输入空表', () => {
    const c = statusFuzzCoverage(7, 60)
    expect(c.ids.length).toBeGreaterThan(0)
    expect(c.ids.length).toBeLessThanOrEqual(Object.keys(STATUSES).length)
    for (const id of c.ids) expect(Object.prototype.hasOwnProperty.call(STATUSES, id)).toBe(true)
    expect(c.effects.every((e) => typeof e === 'string' && e.length > 0)).toBe(true)
    expect(statusFuzzCoverage(7, 60)).toEqual(c)
    expect(statusFuzzCoverage(NaN, 0).ids).toEqual([])
  })

  it('叠层结果能被既有读取函数消费，不抛错且读数有限', () => {
    const r = statusFuzzReaderCheck(7, 60)
    expect(r.count).toBeGreaterThanOrEqual(0)
    expect(r.cloneOk).toBe(true)
    expect(r.knownOk).toBe(true)
    expect(Number.isFinite(r.moveMul) && Number.isFinite(r.damageTakenMul)).toBe(true)
    expect(statusFuzzReaderCheck(7, 60)).toEqual(r)
    const bad = statusFuzzReaderCheck(NaN, -1)
    expect(bad.cloneOk && bad.knownOk).toBe(true)
    expect(Number.isFinite(bad.moveMul)).toBe(true)
  })

  it('叠层结果接进人物页状态行，不产出 NaN / undefined', () => {
    const v = statusFuzzViewCheck(7, 60)
    expect(v.rows).toBeGreaterThanOrEqual(0)
    expect(v.texts.every((t) => !t.includes('NaN') && !t.includes('undefined'))).toBe(true)
    expect(statusFuzzViewCheck(7, 60)).toEqual(v)
    const final = statusFuzzCoverage(7, 60)
    expect(final.ids.length).toBeGreaterThan(0)
    expect(statusRows(null)).toEqual([])
  })
})
