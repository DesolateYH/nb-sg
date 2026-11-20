import type { WeatherId } from './weather'

/**
 * 天气对怪物警觉的提示文案（纯表现）。
 *
 * 天气（shared/weather）现在是纯色罩，不改怪物 AI —— 那要两端都认一场天气
 * 才不打架。但在雾里/雨天「怪物更难发现你」是玩家直觉能懂的说法，这里把
 * 那层感觉写成一句提示供 HUD/地图复用，纯文案，不动 sim、不进协议。
 *
 * ⚠ 文案 demo 自创（天气影响警觉不在官方数值里，只是氛围提示）。
 */
const TEXT: Record<WeatherId, string> = {
  clear: '视野开阔，怪看得见你',
  rain: '雨声盖住脚步，怪更难察觉',
  fog: '雾里视线差，贴近才会被发现',
  dust: '扬尘遮蔽，怪的警觉略降',
}

export function weatherMobAlert(id: WeatherId): string {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(TEXT, id)) return TEXT.clear
  return TEXT[id]
}
