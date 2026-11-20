/**
 * 成就顾问：把 shared/achievement.ts 那堆成就读成「下一条该追什么」。
 *
 * 纯函数，两端可共用；不进协议、不进存档（成就本就是纯派生的）。
 */
import { ACHIEVEMENTS, achieved } from './achievement'
import type { AchieveInput } from './achievement'

export interface NextAchievement {
  id: string
  name: string
  /** 当前进度 */
  got: number
  need: number
  /** 还差多少（need - got，已夹到 >= 0） */
  remaining: number
  /** 完成比例 got/need，夹到 0..1 */
  ratio: number
}

/** AchieveInput 是客户端拼的纯派生输入，坏值不该当成进度来源 */
function valid(v: unknown): v is AchieveInput {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  for (const k of ['kills', 'elites', 'deaths', 'bounties'] as const) {
    if (!Number.isFinite((o.stats as Record<string, unknown>)[k])) return false
  }
  // 与 achievement.ts 的 validInput 同口径：visited 必须是数组或缺省。
  // 少了这条，achieved() 会把坏输入全判未达成，挑出一条已经做满的成就。
  if (!Array.isArray(o.visited) && o.visited !== undefined) return false
  return true
}

/**
 * 找出「下一条最值得追」的成就：在所有未达成里挑完成比例最高的（并列时需求小的更近）。
 *
 * 已达成的不算；全部达成返回 null。ratio 夹到 0..1，避免坏 need 造出 >1 的进度条。
 * 坏输入返回 null（不抛）。
 */
export function achieveNext(v: AchieveInput | null | undefined): NextAchievement | null {
  if (!valid(v)) return null
  let best: NextAchievement | null = null
  for (const a of ACHIEVEMENTS) {
    if (achieved(a, v)) continue
    const p = a.progress(v)
    const got = Number.isFinite(p.got) && p.got > 0 ? Math.floor(p.got) : 0
    const need = Number.isFinite(p.need) && p.need > 0 ? Math.floor(p.need) : 0
    if (need === 0) continue
    const ratio = Math.max(0, Math.min(1, got / need))
    const cand: NextAchievement = {
      id: a.id, name: a.name, got, need, remaining: Math.max(0, need - got), ratio,
    }
    if (!best
      || cand.ratio > best.ratio
      || (cand.ratio === best.ratio && cand.need < best.need)) best = cand
  }
  return best
}

/**
 * 把 achieveNext 写成一行提示：「成就『名字』还差 N 就拿到」。
 *
 * 用于人物页标题下那行轻提示。全达成或坏输入（achieveNext 返回 null）给空串，
 * 调用方据此不画这一行。文案两端共用。
 */
export function achieveNextText(v: AchieveInput | null | undefined): string {
  const next = achieveNext(v)
  if (!next || next.remaining <= 0) return ''
  return `成就「${next.name}」还差 ${next.remaining} 就拿到`
}
