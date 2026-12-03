/**
 * 入会申请队列（纯派生，帮主审批列表）。
 *
 * 新申请排在最前；同一人再次申请则挪到最前、只留一条；队列最多 APPLY_QUEUE_MAX 人，
 * 超出挤掉最早的。申请人 id 为空或日序号非法时原样返回。返回新数组，不改入参。
 * 不进协议、不进存档。⚠ 队列上限 10 人是 demo 自创。
 */

/** 队列最多几人。⚠ demo 自创 */
export const APPLY_QUEUE_MAX = 10

export interface Applicant {
  id: string
  name: string
  day: number
}

export function applyQueue(
  queue: Applicant[] | null | undefined,
  applicant: Applicant,
): Applicant[] {
  const base = Array.isArray(queue) ? queue.slice() : []
  if (typeof applicant.id !== 'string' || applicant.id.length === 0) return base
  if (!Number.isSafeInteger(applicant.day)) return base
  const rest = base.filter((x) => x.id !== applicant.id)
  return [{ id: applicant.id, name: applicant.name, day: applicant.day }, ...rest].slice(0, APPLY_QUEUE_MAX)
}
