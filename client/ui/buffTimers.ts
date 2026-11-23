import type { StatusNet } from '../../shared/protocol'
import { STATUSES } from '../../shared/status'

/**
 * 屏幕上的**状态倒计时行**：纯函数，从 StatusNet[] 现算。
 *
 * 为什么要：状态图标只给一个字形与颜色，玩家看得出「中了毒」却不知道还剩
 * 几秒 — 而「快到了 / 还早」决定要不要等、要不要躲。人物页的 statusRows 已经
 * 有同样的读数，但那是整页的、带效果说明；这里是 HUD 上的紧凑一行，按剩余
 * 时间升序排（快到的在前），只认已知 id，坏读数用「—」。
 *
 * off 沿用 statusRows 的口径：有利状态压暗（off=true），有害正常显示。
 */
export interface BuffRow {
  id: string
  name: string
  /** 剩余秒数（如 "3.4s"），坏读数 "—" */
  remain: string
  /** 有利状态压暗 */
  off: boolean
}

export function buffTimerRows(list: StatusNet[] | null, max = 4): BuffRow[] {
  if (!Array.isArray(list)) return []
  // HUD 每帧都调，绝大多数时候角色身上没有状态；空表早退省掉建行、排序与切片。
  if (list.length === 0) return []
  const rows: BuffRow[] = []
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    const def = STATUSES[s.id]
    rows.push({
      id: s.id,
      name: def.name,
      remain: Number.isFinite(s.remain) ? `${Math.max(0, s.remain).toFixed(1)}s` : '—',
      off: !def.harmful,
    })
  }
  rows.sort((a, b) => {
    const na = parseFloat(a.remain)
    const nb = parseFloat(b.remain)
    // 坏读数（— → NaN）排到末尾；同为坏读数保持原顺序（稳定）
    const aBad = !Number.isFinite(na)
    const bBad = !Number.isFinite(nb)
    if (aBad !== bBad) return aBad ? 1 : -1
    return aBad ? 0 : na - nb
  })
  const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 4
  return rows.slice(0, limit)
}
