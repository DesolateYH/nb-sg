import { KEY } from '../input/Keys'
import { keyLabel } from './keyHints'
import { LOW_HP_RATIO } from './lowHpWarning'

/**
 * 血量偏低时那一行印的提示。**纯函数**，不碰 Phaser。
 *
 * 低血量时玩家最需要知道的是「下一步按什么」：有金创药就指向键位，没有就说
 * 脱战后会慢慢回血（shared/regen.ts）。阈值与低血量警示同一条（LOW_HP_RATIO）。
 * 触屏端没有键位，只说用金创药。
 *
 * 血量正常、坏读数都返回空串，由调用方让出这一行。
 */
export function lowHpHint(hp: number, maxHp: number, medicine: number, touch: boolean): string {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0) return ''
  if (hp / maxHp > LOW_HP_RATIO) return ''
  if (!(medicine > 0)) return '血量偏低，脱战后会慢慢回血'
  return touch ? '血量偏低，用金创药' : `血量偏低，按 ${keyLabel(KEY.useMedicine)} 用金创药`
}
