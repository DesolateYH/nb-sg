/**
 * 九域事件轮换时刻表 —— 把九域各一张事件表排成「接下来谁先开窗」的一览。
 *
 * 为什么要做：worldEvents 能回答「此刻哪一域在开窗」，worldEventNextAt 只能回答
 * 「某一张表还要等多久」。玩家更常问的是「下一个是哪里、还有多久」，这里把九张表
 * 的 inS 合成一张按时间排序的表。时刻全部由 tick 现算，两端同值，不进协议、不进存档。
 *
 * ⚠ 排序口径与行数上限都是 demo 自创（官方没有九域事件时刻表）。
 */
import { WORLD_EVENTS, worldEventNextAt, worldEventAt } from './worldEvents'
import { PROVINCES } from './borderSegments'

/** 一览最多给多少行（与九域数一致） */
export const UPCOMING_MAX = 9
/** 不传 limit 或 limit 非有限时的默认行数 */
export const UPCOMING_DEFAULT = 5

export interface UpcomingWorldEvent {
  id: string
  province: string
  provinceName: string
  name: string
  /** 距下次开窗的游戏内秒数；正在窗口内为 0 */
  inS: number
  /** 此刻是否正在窗口内 */
  open: boolean
  text: string
}

/**
 * 按「距开窗秒数」升序列出前 limit 行。tick 非有限时返回空表；
 * limit 按整数截取并夹在 [0, UPCOMING_MAX]，非有限值退回默认行数。
 */
export function worldEventUpcoming(tick: number, limit: number = UPCOMING_DEFAULT): UpcomingWorldEvent[] {
  if (!Number.isFinite(tick)) return []
  const n = Number.isFinite(limit)
    ? Math.min(UPCOMING_MAX, Math.max(0, Math.floor(limit)))
    : UPCOMING_DEFAULT
  const rows: UpcomingWorldEvent[] = []
  for (const def of WORLD_EVENTS) {
    const { inS } = worldEventNextAt(tick, def)
    const open = worldEventAt(tick, def) !== null
    const provinceName = PROVINCES.find((p) => p.key === def.province)?.name ?? '未知域'
    const text = open
      ? `${def.name} · 正在进行`
      : `${def.name} · ${Math.max(1, Math.ceil(inS))} 秒后开窗`
    rows.push({ id: def.id, province: def.province, provinceName, name: def.name, inS, open, text })
  }
  // Array.prototype.sort 稳定：同秒的行保持九域声明顺序
  rows.sort((a, b) => a.inS - b.inS)
  return rows.slice(0, n)
}
