/**
 * 待审批一行（纯派生，帮主面板的审批提示）。
 *
 * 没有待审批的申请给空串；有则写人数，队列满员时加注「队列已满」。
 * 不进协议、不进存档。文案措辞是 demo 自创。
 */
import { APPLY_QUEUE_MAX, type Applicant } from './guildApplyQueue'

export function applyQueueLine(queue: Applicant[] | null | undefined): string {
  const n = Array.isArray(queue) ? queue.length : 0
  if (n === 0) return ''
  if (n >= APPLY_QUEUE_MAX) return `待审批 ${n} 人（队列已满）`
  return `待审批 ${n} 人`
}
