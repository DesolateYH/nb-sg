/**
 * 核心配置读数：把常量表里的几个关键值收成一行，供设置/调试页显示。
 */
import { TICK_RATE, MAP_W, MAP_H, MAX_SKILL_SLOTS } from '../constants'

export function configGuide() {
  return {
    tickRate: TICK_RATE,
    mapW: MAP_W,
    mapH: MAP_H,
    slots: MAX_SKILL_SLOTS,
    text: `${TICK_RATE}Hz · ${MAP_W}×${MAP_H} · ${MAX_SKILL_SLOTS} 技能格`,
  }
}
