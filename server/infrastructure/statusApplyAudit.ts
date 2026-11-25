/**
 * 挂状态守门不变量审计 —— 把 G06 全套约束做成一份可复跑、可证伪的报告。
 *
 * 为什么值得单独一层：applyStatus 的拒绝全是静默 `return`，一次运行看不出
 * 坏列表 / 只读容器 / 坏条目守门是否已经失效。这份报告每次都真跑这些场景，
 * 任一行红就说明守门在当前输入下已经失守。输入可注入：喂未知 id 或坏时长
 * 必须报红，所以审计器自己也能被证伪，不是一句 `return {ok:true}` 的装饰。
 *
 * 纯派生：不改任何被检查对象的共享状态，不进协议、不进存档。
 */
import {
  applyStatus, type StatusApply, type StatusId, type StatusInstance,
} from '../../shared/status'
import {
  classifyApply, statusApplyReport,
} from '../../shared/statusApplyReport'
import { applyAll } from '../combatResolve'

export interface StatusApplyAuditInput {
  /** 应当能成功挂上的状态 id */
  id: string
  /** 应当能成功挂上的时长（秒） */
  duration: number
  mag: number
}

export interface StatusApplyAuditRow {
  name: string
  ok: boolean
  detail: string
}

export interface StatusApplyAuditReport {
  ok: boolean
  rows: StatusApplyAuditRow[]
  failures: string[]
}

function realInput(): StatusApplyAuditInput {
  return { id: 'zhongdu', duration: 5, mag: 3 }
}

export function statusApplyAudit(
  input: StatusApplyAuditInput = realInput(),
): StatusApplyAuditReport {
  const rows: StatusApplyAuditRow[] = []
  const add = (name: string, ok: boolean, detail: string): void => {
    rows.push({ name, ok, detail })
  }
  const { id, duration, mag } = input
  const apply: StatusApply = { id: id as StatusId, duration, mag }

  // 核心场景：注入的 (id, duration) 必须真能挂上且读数一致
  const list: StatusInstance[] = []
  let threw = false
  try { applyStatus(list, id as StatusId, duration, mag) } catch { threw = true }
  add('valid-apply',
    !threw && list.length === 1 && list[0].id === id && list[0].remain === duration,
    `threw=${threw} count=${list.length} id=${list[0]?.id}`)

  let badListThrew = false
  try {
    applyStatus(null as any, id as StatusId, duration, mag)
    applyStatus(42 as any, id as StatusId, duration, mag)
    applyStatus('x' as any, id as StatusId, duration, mag)
  } catch { badListThrew = true }
  add('bad-list-silent', !badListThrew, `threw=${badListThrew}`)

  const junk: any[] = [null, undefined, 7]
  let junkThrew = false
  try { applyStatus(junk, id as StatusId, duration, mag) } catch { junkThrew = true }
  add('junk-entry-skipped',
    !junkThrew && junk.filter((s) => s && s.id === id).length === 1,
    `threw=${junkThrew}`)

  const frozenList: any = Object.freeze([] as StatusInstance[])
  let frozenThrew = false
  try { applyStatus(frozenList, id as StatusId, duration, mag) } catch { frozenThrew = true }
  add('read-only-container', !frozenThrew && frozenList.length === 0,
    `threw=${frozenThrew} count=${frozenList.length}`)

  const frozenEntry = Object.freeze({ id, remain: 9, mag: 2, acc: 0, stacks: 1 })
  const withFrozen: any[] = [frozenEntry]
  let frozenEntryThrew = false
  try { applyStatus(withFrozen, id as StatusId, duration, mag) } catch { frozenEntryThrew = true }
  add('read-only-entry',
    !frozenEntryThrew && withFrozen.length === 1
      && withFrozen.filter((s) => s && s.id === id).length === 1,
    `threw=${frozenEntryThrew} count=${withFrozen.length}`)

  let applyAllThrew = false
  try {
    applyAll(null as any, 'x' as any)
    applyAll({ statuses: [] }, null as any)
    applyAll({ statuses: [] }, [null, {}, 7] as any)
  } catch { applyAllThrew = true }
  add('applyall-guards', !applyAllThrew, `threw=${applyAllThrew}`)

  const target = { statuses: [] as StatusInstance[] }
  applyAll(target, [null, {}, apply] as any)
  add('applyall-lands',
    target.statuses.length === 1 && target.statuses[0].id === id,
    `count=${target.statuses.length} id=${target.statuses[0]?.id}`)

  const verdict = classifyApply([], apply)
  const report = statusApplyReport([], [apply])
  add('classify-agrees',
    verdict === 'applied' && report.applied === 1 && report.added === 1,
    `verdict=${verdict} applied=${report.applied} added=${report.added}`)

  const twiceList: StatusInstance[] = []
  applyStatus(twiceList, id as StatusId, duration, mag)
  applyStatus(twiceList, id as StatusId, duration, mag)
  const dupReport = statusApplyReport([], [apply, apply])
  add('added-net',
    dupReport.applied === 2 && dupReport.added === 1
      && twiceList.length === dupReport.added,
    `applied=${dupReport.applied} added=${dupReport.added} real=${twiceList.length}`)

  const guardList: StatusInstance[] = []
  applyStatus(guardList, 'toString' as StatusId, 5)
  applyStatus(guardList, 'zhongdu', Number.isFinite(duration) && duration > 0 ? duration : 5, 3)
  applyStatus(guardList, 'zhongdu', NaN, 3)
  const finite = guardList.length === 1 && guardList[0].id === 'zhongdu'
    && Number.isFinite(guardList[0].remain) && Number.isFinite(guardList[0].mag)
    && Number.isFinite(guardList[0].acc) && Number.isFinite(guardList[0].stacks)
  add('finite-guard', finite, `count=${guardList.length}`)

  const snap = (): string => JSON.stringify(classifyApply([], apply))
    + JSON.stringify(statusApplyReport([], [apply, apply]))
  add('determinism', snap() === snap(), 'two identical classifier snapshots')

  const failures = rows.filter((r) => !r.ok).map((r) => `${r.name}: ${r.detail}`)
  return { ok: failures.length === 0, rows, failures }
}
