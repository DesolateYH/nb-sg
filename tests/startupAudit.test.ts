import { describe, it, expect } from 'vitest'
import { startupAudit } from '../server/application/startupAudit'
import { MAX_BATCH_INTENTS } from '../server/slotBatch'

describe('服务端启动自检', () => {
  it('把四个服务端审计模块汇到一处并跑出干净结论', () => {
    const report = startupAudit()
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
    expect(report.checks).toBeGreaterThan(0)
    expect(report.maxBatchIntents).toBe(MAX_BATCH_INTENTS)
    expect(Number.isSafeInteger(report.maxBatchIntents)).toBe(true)
  })

  it('每次重跑结果一致（不依赖外部状态）', () => {
    const a = startupAudit()
    const b = startupAudit()
    expect(b).toEqual(a)
  })
})
