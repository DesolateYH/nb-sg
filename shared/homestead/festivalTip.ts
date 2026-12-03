/**
 * 节令家园提示（纯派生，家园与限时活动的交叉玩法）。
 *
 * 直接复用 festivalAt(tick) 现算「这一刻在办哪个限时活动」，再配一句家园侧的
 * 行动建议。只给提示、不改任何收益，不进协议、不进存档，两端同值。
 * ⚠ 每个活动配的提示文案是 demo 自创。
 */
import { festivalAt, type FestivalId } from '../festival'

export interface HomesteadFestivalTip {
  id: FestivalId
  name: string
  tip: string
  remainS: number
}

/** 三个活动各配一句家园侧建议。⚠ demo 自创 */
const TIP: Record<FestivalId, string> = {
  doubleExp: '修业期间多练几趟，回家园看看哪座建筑还能升级',
  bountyBonus: '悬赏加急期间接单更划算，交完回家园把收成入库',
  gatherBounty: '山货丰收期间去采几趟，家园的田地也正好收一收',
}

/** 这一刻的节令家园提示；空档或非有限 tick 给 null */
export function homesteadFestivalTip(tick: number): HomesteadFestivalTip | null {
  const f = festivalAt(tick)
  if (f === null) return null
  return { id: f.id, name: f.name, tip: TIP[f.id], remainS: f.remainS }
}
