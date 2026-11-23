/**
 * 四季 —— 把 tick 轴按「一季 8 分钟」切成春夏秋冬，每季给一句风物与一句采集提示。
 *
 * 为什么要做：天气是 150 秒一轮的短周期，昼夜是 8 分钟，但世界没有「季节」这种
 * 长节奏。四季给采集 / 风物文案一个更慢的呼吸：同样是竹海，春说新笋、秋说落叶。
 * 与天色同一套论证：tick 已在快照里，两端从同一个 tick 算同一季，不进协议、不进存档。
 *
 * ⚠ 四季的周期（8 分钟/季）与全部文案是 demo 自创（官方无季节系统）。
 */
import { DAY_LENGTH_S, TICK_RATE } from '../constants'

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter'

export interface Season {
  id: SeasonId
  name: string
  flavor: string
  gatherHint: string
}

export const TICKS_PER_SEASON = DAY_LENGTH_S * TICK_RATE

export const SEASONS: readonly Season[] = [
  { id: 'spring', name: '春', flavor: '春入东郊，竹笋顶开湿土，溪谷的芦根最嫩。', gatherHint: '春笋正当季，竹林里一茬接一茬。' },
  { id: 'summer', name: '夏', flavor: '夏日漫长，日头压在竹梢上，残玉埋在晒热的石板下。', gatherHint: '天热，芦根水分足，溪谷走一趟值。' },
  { id: 'autumn', name: '秋', flavor: '秋风吹黄了竹叶，古迹带的碎石上落满枯叶。', gatherHint: '秋高气爽，残玉露头的多了。' },
  { id: 'winter', name: '冬', flavor: '冬日谷壁背阴处结了薄霜，赤铁矿的暗红反而更沉。', gatherHint: '冬矿最硬，赤铁矿虽多却难撬。' },
] as const

function safeIndex(tick: number): number {
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return 0
  return Math.floor(tick / TICKS_PER_SEASON) % SEASONS.length
}

export function seasonAt(tick: number): Season {
  return { ...SEASONS[safeIndex(tick)] }
}

export function seasonText(tick: number): string {
  return seasonAt(tick).flavor
}

export function seasonProgress(tick: number): { index: number; remainS: number; text: string } {
  const index = safeIndex(tick)
  const into = Number.isFinite(tick) && tick >= 0 && Number.isInteger(tick)
    ? tick % TICKS_PER_SEASON : 0
  return {
    index,
    remainS: (TICKS_PER_SEASON - into) / TICK_RATE,
    text: `${index + 1} / ${SEASONS.length}`,
  }
}
