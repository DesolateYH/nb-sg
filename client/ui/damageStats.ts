import type { Stats } from '../../shared/stats'

/**
 * 「伤害统计」面板的三行读数。**纯函数**，不碰 Phaser / DOM。
 *
 * 这个 demo 的 Stats 只有四项（击杀 / 精英 / 阵亡 / 悬赏），官方从不公布
 * 玩家的输出/承受总量，所以没有真正的伤害累计可显示。这三行把已有的战绩
 * 换成「输出 / 精英 / 承受」的战斗读数，给 HUD 一个能一眼扫过的战况面板；
 * 数值口径全是 demo 自创，且与 render/hudLayout 那套面板配色一致。
 *
 * 坏值一律归零，和 shared/stats.ts 的 statsLines 同一口径。
 */
export interface StatLine {
  label: string
  value: string
  desc: string
}

const n = (v: unknown): number =>
  Number.isFinite(v) && (v as number) >= 0 ? Math.floor(v as number) : 0

/**
 * 三行：输出（击杀为代理）/ 精英 / 承受（阵亡为代理）。
 * null / 非对象返回空数组，坏字段归零。
 */
export function damageStatLines(s: Stats): StatLine[] {
  if (!s || typeof s !== 'object') return []
  const kills = n(s.kills)
  const elites = Math.min(kills, n(s.elites)) // 精英是击杀的子集
  const deaths = n(s.deaths)
  return [
    { label: '输出', value: String(kills), desc: '累计击杀数（伤害总量 demo 不统计）' },
    { label: '精英', value: String(elites), desc: '其中守关精英' },
    { label: '承受', value: String(deaths), desc: '累计阵亡数' },
  ]
}
