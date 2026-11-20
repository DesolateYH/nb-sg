import type { Terrain } from '../../shared/map'
import { zoneLevelBand } from '../../shared/zoneEcology'
import { zoneDangerText } from '../../shared/zoneDanger'
import { zoneTitle } from './zoneBanner'

/**
 * 分区一句话 —— 带名 + 推荐等级带 + 危险星级。
 * 把三个既有派生拼成一句，供悬赏页/出发提示/图鉴复用；放在 client/ui 以便
 * 复用同为表现的 zoneTitle，不污染 shared 纯数据层。措辞 demo 自创。
 */
export function zoneSummary(t: Terrain): string {
  if (typeof t !== 'string') return ''
  const band = zoneLevelBand(t)
  if (band.min === 0) return ''
  const stars = zoneDangerText(t)
  return `${zoneTitle(t).name} · 推荐 Lv.${band.min}-${band.max}${stars === '' ? '' : ` · ${stars}`}`
}
