import { BOUNTIES, bountyOf } from '../../shared/bounty'
import { bountyRewardRank } from '../../shared/questView'

/**
 * 悬赏页没接单时开头那句「现在能接几张」。**纯函数，从 BOUNTIES 现算**：
 * 八张悬赏逐行铺开、够级与不够级的混在一起，玩家得逐行看「接下」按不亮
 * 才知道自己现在能接几张。摘要把这件事说在前面（能不能真正接到还取决于
 * 站在不在木牌前，那是每行按钮自己的事，这里只报等级这一维）。
 *
 * 手上有单时返回空串：那一页只显示那一张，摘要帮不上忙。
 */
export function bountySummary(level: number, hasBounty: boolean): string {
  if (hasBounty) return ''
  const lv = Number.isFinite(level) ? Math.max(0, level) : 0
  const n = Object.values(BOUNTIES).filter((b) => b.level <= lv).length
  if (n <= 0) return '现在的等级还接不了任何悬赏 —— 先升几级'
  return `按等级现在可接 ${n} 张，要走到木牌前才接得到`
}

/**
 * 页首那行「现在最划算的是哪张」。排名来自 shared/questView（单位收益分），
 * 只按等级筛——是否在木牌前、手上有没有单由每行按钮决定，这里不抢它的活。
 * 等级不够 / 坏等级 / 排名里查不到定义时返回空串。
 */
export function bountyBestLine(level: number): string {
  const lv = Number.isFinite(level) ? level : 0
  for (const r of bountyRewardRank()) {
    const def = bountyOf(r.id)
    if (!def || def.level > lv || !Number.isFinite(r.score)) continue
    return `最划算的是《${def.title}》：${r.score.toFixed(1)} 单位收益分`
  }
  return ''
}
