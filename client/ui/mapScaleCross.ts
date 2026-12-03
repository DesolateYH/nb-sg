import { MAP_W } from '../../shared/constants'
import { CLASSES } from '../../shared/classes'
import { etaText } from './navHints'

/**
 * 横穿全图要多久：纯函数，不碰 Phaser / DOM，可在 node 里单测。
 *
 * 为什么要：图放大到 9600 之后，「横穿全图要多少秒」是玩家最先会问的规模问题。
 * 直接复用 navHints 的 etaText（向上取整、坏输入返回空串），口径与 HUD 的
 * 「约 N 秒」一致；步速默认取剑侍的 220（与 shared/constants 的 44 秒注释同源）。
 *
 * ⚠ 按直线横穿宽度 MAP_W 算，不计绕路与地形；文案是 demo 自创。
 */

/** 「横穿全图约 44 秒」；步速零、负、非有限时返回空串 */
export function crossMapText(speed: number = CLASSES.jianshi.speed): string {
  const eta = etaText(MAP_W, speed)
  return eta ? `横穿全图${eta}` : ''
}
