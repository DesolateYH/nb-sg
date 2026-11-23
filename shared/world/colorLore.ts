/**
 * 区域色彩志 —— 给四带的地面颜色一句「为什么是这个颜色」的说法。
 *
 * 为什么要做：地图四带靠颜色区分，但颜色只是数据，没人说为什么竹林是绿、乱石岗是灰。
 * 色彩志把配色翻译成世界里的理由——绿是竹叶、青是溪水、褐是断墙石、灰是碎石。
 * 颜色值从 regionPalette 现取，不另抄一份；纯数据，不进协议、不进存档。
 *
 * ⚠ 四条成因文案是 demo 自创（官方无色值考据）。
 */
import { REGIONS, type RegionId } from './regions'
import { regionPalette } from './atlas'

export interface ColorLore {
  region: RegionId
  color: number
  name: string
  reason: string
}

const REASONS: Record<RegionId, string> = {
  bamboo: '绿是竹叶的颜色——整带都被竹海盖着，地面自然绿。',
  creek: '青是水的颜色——溪水绕谷半圈，滩石泡得发青。',
  ruins: '褐是旧石的颜色——断墙与汉阙风化千年，只剩土黄。',
  scree: '灰是碎石的颜色——谷壁崩落的石头没长过草，一片灰白。',
}

const has = (id: unknown): id is RegionId =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(REASONS, id)

export function colorReason(id: unknown): ColorLore | null {
  if (!has(id)) return null
  const region = REGIONS.find((r) => r.id === id)
  return { region: id, color: regionPalette(id).fill, name: region?.name ?? '', reason: REASONS[id] }
}

export function allColorLore(): ColorLore[] {
  return REGIONS.map((r) => colorReason(r.id)!)
}
