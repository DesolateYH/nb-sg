import type { Terrain } from '../../shared/map'
import { zoneDangerText } from '../../shared/zoneDanger'
import { zoneTitle } from './zoneBanner'

/**
 * 跨带横幅副题 —— 原地带说明 + 危险评级。
 *
 * 横幅副题（zoneTitle.sub）只说「这一带的怪多强」的文字版，但玩家一眼扫
 * 副题时读不出一个量尺。危险评级（shared/zoneDanger）已经有星串，这里拼
 * 到副题末尾，让跨带那一刻同时看到说明与星级。
 *
 * 放在独立模块：zoneBanner.ts 的 zoneTitle 有测试与 HUD 依赖，不改它本身，
 * 副题的拼装另放一处，GameScene 想用时直接调。
 */
export function zoneBannerSub(t: Terrain): string {
  const base = zoneTitle(t).sub
  const stars = zoneDangerText(t)
  return stars === '' ? base : `${base} · ${stars}`
}
