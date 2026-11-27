export interface ArgAuditResult {
  ok: boolean
  runs: number
  mismatch: string[]
}

/** 对 argv 取值的跨函数不变量做确定性抽查。 */
export function argAudit(runs?: number): ArgAuditResult
