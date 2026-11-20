/**
 * 社交汇总：把称号与声望拼成人物页一行读数。纯函数；不进协议/存档。
 */
import { standingTitle } from './socialStanding'

/**
 * 按累计击杀给出声望档（demo 自创门槛）：0「无名小卒」、<50「小有名气」、
 * <200「一方名宿」、>=200「威震巴郡」。只取决于击杀数，是对玩家投入的读数。
 */
function reputationLabel(kills: number): string {
  if (!Number.isFinite(kills) || kills <= 0) return '无名小卒'
  if (kills < 50) return '小有名气'
  if (kills < 200) return '一方名宿'
  return '威震巴郡'
}

/**
 * 人物页名字下方那一行：「称号 · 声望」。坏等级/击杀按最低档处理。
 */
export function summaryText(level: number, kills: number): string {
  return `${standingTitle(level)} · ${reputationLabel(kills)}`
}
