/**
 * 新手小贴士的轮换与收起。**纯函数**，不碰 Phaser / DOM / localStorage。
 *
 * 为什么要：引导（guide）只在前几步出现，之后玩家忘了 M 是地图、F2 是背包，
 * 也没有地方再看。这里给一条按周期轮换的小贴士，把全部条目轮一遍就收起。
 *
 * 收起的办法选的是「按本次进场计时，轮完一遍就不再显示」：不存任何东西，
 * 不需要关闭按钮（HUD 上没有空闲的键，点击又会被世界当成走路），
 * 也不会在老玩家身上一直占着一行字。下次进场会重新轮一遍。
 *
 * ⚠ 每条停留 15 秒是 demo 自创，官方没有这类提示。
 */

export interface Tip {
  /** 稳定的 id，同一张表里不能重复 */
  id: string
  text: string
}

/** 每条小贴士停留的毫秒数（demo 自创） */
export const TIP_PERIOD_MS = 15000

/**
 * 进场后第 elapsedMs 毫秒该显示哪一条，返回它在 tips 里的下标。
 * 返回 -1 的情况：没有可用条目、时间不是有限数、或已经轮完一遍。
 * 坏条目（缺 id、id 重复）不参与轮换，只算第一次出现的那个。
 */
export function tipIndexAt(tips: readonly Tip[], elapsedMs: number): number {
  if (!Array.isArray(tips) || !Number.isFinite(elapsedMs) || elapsedMs < 0) return -1
  const seen = new Set<string>()
  const usable: number[] = []
  tips.forEach((t, i) => {
    if (!t || typeof t.id !== 'string' || seen.has(t.id)) return
    seen.add(t.id)
    usable.push(i)
  })
  const n = usable.length
  if (n === 0) return -1
  const slot = Math.floor(elapsedMs / TIP_PERIOD_MS)
  // 轮完一遍就收起：slot 超出条数即为 -1，不再绕回第一条
  return slot < n ? usable[slot] : -1
}
