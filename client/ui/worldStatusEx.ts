import type { Terrain } from '../../shared/map'
import { worldEventStatusText } from '../../shared/worldEventStatus'
import { worldStatusLine } from './worldMap'

/**
 * 世界状态行扩展 —— 原状态行 + 一句世界事件。
 *
 * 全屏地图顶部那行「此刻 黄昏 · 细雨 · 溪谷」说了时辰、天气、地带，但没说
 * 「此刻世界上在发生什么」。世界事件（shared/worldEventStatus）已经有了，
 * 这里拼到那行后面，让「决定下一步去哪」的那一屏同时读到世道。
 *
 * 独立模块：worldMap.ts 的 worldStatusLine 有精确断言与 HUD 依赖，不改它，
 * 扩展另放一处，想用的地方直接调。
 */
export function worldStatusExLine(tick: number, terrain: Terrain): string {
  const base = worldStatusLine(tick, terrain)
  return `${base} · ${worldEventStatusText(tick)}`
}
