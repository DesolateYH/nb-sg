/**
 * 持续伤害总量（纯派生）。
 *
 * 跳数与 shared/status.ts 的 tickStatuses 一致：每满一个跳间隔结算一跳，
 * 所以 9 秒、间隔 3 秒恰好 3 跳。单跳伤害 = mag（叠层在这里不计，
 * 只算单个状态实例）。tickStatuses 里有一层 EPS 容差，这里用同样的容差，
 * 避免 9 秒被浮点误差算成 2 跳。
 */
import { STATUSES, type StatusApply } from './status'

const EPS = 1e-9
const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 时长内能结算的跳数。非持续伤害、非法时长或间隔返回 0 */
export function dotTickCountOf(duration: number, interval: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0
  if (!Number.isFinite(interval) || interval <= 0) return 0
  return Math.floor(duration / interval + EPS)
}

/** 一条持续伤害 apply 打满时长的总伤害。非 dot 状态、未知 id、非法数值返回 0 */
export function dotTotalOf(a: StatusApply): number {
  if (!a || typeof a !== 'object' || !hasOwn(STATUSES, a.id)) return 0
  const def = STATUSES[a.id]
  if (def.effect !== 'dot' || def.interval === undefined) return 0
  const mag = typeof a.mag === 'number' && Number.isFinite(a.mag) ? a.mag : 0
  const total = dotTickCountOf(a.duration, def.interval) * mag
  return Number.isFinite(total) ? total : 0
}
