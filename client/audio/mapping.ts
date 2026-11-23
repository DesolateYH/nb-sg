/**
 * 事件 → 音效的映射。**demo 自创**的语义判断，原本是 GameScene 里散落的
 * 三元表达式，抽到这里才能单测：「五铢用硬币声」这类规则一旦写错，
 * 在混战里只会被当成「音效没响」，听不出是映射错了还是别的问题。
 *
 * 纯函数，只返回 SfxId，不发声、不碰 Web Audio。
 */
import type { SfxId } from './sfx'

/** 拾取：五铢是钱，落地一声脆响；其它掉落是「捡起来」 */
export function pickupSfx(itemId: string): SfxId {
  return typeof itemId === 'string' && itemId === 'wuzhu' ? 'coin' : 'pickup'
}

/** 交易公告：买卖落成是钱声，其余公告是「这事办不成」的拒绝声 */
export function tradeSfx(text: string): SfxId {
  return typeof text === 'string' && /买入|卖出/.test(text) ? 'coin' : 'deny'
}

/** 受击：打到自己是闷响，打到别人是脆响 */
export function damageSfx(onMe: boolean): SfxId {
  return onMe ? 'hurt' : 'hit'
}
