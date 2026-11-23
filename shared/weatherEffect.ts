import { weatherAt, type WeatherId } from './weather'

/**
 * 天气影响玩法 —— 把「纯表现」的天气升级为「影响判定」的纯数据系数。
 *
 * 原天气（shared/weather）刻意只做色罩：雨不减速、雾不缩视野。那是对的 ——
 * 要让两端都认一场"会改数值"的天气，就得把它升级成世界状态。但那里有一条
 * 现成的通道可走：天气从 tick 现算，两端同值，所以任何**从天气现算的倍率**
 * 也天然两端同值。本模块就是这条通道上的系数表：服务端结算移速/伤害时调它，
 * 客户端画移动预测时调同一个函数，不存在"服务器在下雨、客户端是晴天"。
 *
 * 它**不进协议、不落存档**：和 `attrsOf(cls, level)` 从 level 现算一样是纯派生。
 * 系数按天气强度插值，换场时强度为 0，所以倍率平滑回到 1，不会在某一帧
 * 突然把人拖慢 —— 需求与天气本体的梯形包络一致。
 *
 * ⚠ 全部倍率与插值规则都是 demo 自创：官方没有天气影响玩法的数值体系，
 * 量级压在"能被感觉到、但不改变职业强弱序"（最慢也只慢 15%）。
 */

export interface WeatherEffect {
  /** 移速倍率，<= 1（越恶劣越慢） */
  moveMul: number
  /** 受到伤害倍率，>= 1（恶劣天气里更脆） */
  dmgTakenMul: number
}

/**
 * 每种天气满强度时的系数。晴是中性 —— 它是这张图地面配色定的基准。
 * 雨天最慢（"雨天路滑"），扬尘次之，起雾只轻微拖慢。
 */
export const WEATHER_EFFECT: Record<WeatherId, WeatherEffect> = {
  clear: { moveMul: 1, dmgTakenMul: 1 },
  rain: { moveMul: 0.85, dmgTakenMul: 1.05 },
  fog: { moveMul: 0.95, dmgTakenMul: 1 },
  dust: { moveMul: 0.9, dmgTakenMul: 1.02 },
}

/**
 * 这一刻天气对玩法的系数。强度 s 把满强度系数往中性拉：
 * `mul = 1 + (full - 1) * s`，s∈[0,1]，所以换场（s=0）恒为中性。
 * 非有限 tick 经 weatherAt 退成晴、强度 0，结果恒为 {1,1}。
 */
export function weatherEffectAt(tick: number): WeatherEffect {
  const w = weatherAt(tick)
  const full = WEATHER_EFFECT[w.id]
  const s = w.strength
  return {
    moveMul: 1 + (full.moveMul - 1) * s,
    dmgTakenMul: 1 + (full.dmgTakenMul - 1) * s,
  }
}
