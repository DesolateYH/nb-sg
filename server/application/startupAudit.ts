/**
 * 服务端启动自检 —— 把四个原本没有任何生产消费者的服务端不变量审计
 * （批次上限 / 时钟 / 重登落点 / 状态施加）汇到一处，开服时跑一遍。
 *
 * 只调用各模块自带的纯审计函数，不改协议、不改存档、不对外发报文。
 */
import { MAX_BATCH_INTENTS } from '../slotBatch'
import { clockAudit } from '../infrastructure/clockAudit'
import { reloginPositionAudit } from '../infrastructure/reloginPositionAudit'
import { statusApplyAudit } from '../infrastructure/statusApplyAudit'

export interface StartupAuditSummary {
  ok: boolean
  /** 一条输入消息允许的最大消费意图数 */
  maxBatchIntents: number
  /** 三项审计跑过的断言总数 */
  checks: number
  failures: string[]
}

export function startupAudit(): StartupAuditSummary {
  const reports = [clockAudit(), reloginPositionAudit(), statusApplyAudit()]
  const failures = reports.flatMap((r) => r.failures)
  return {
    ok: failures.length === 0,
    maxBatchIntents: MAX_BATCH_INTENTS,
    checks: reports.reduce((n, r) => n + r.rows.length, 0),
    failures,
  }
}
