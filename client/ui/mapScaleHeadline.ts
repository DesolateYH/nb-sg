import { MAP_H, MAP_W } from '../../shared/constants'
import { CLASSES } from '../../shared/classes'
import { etaText } from './navHints'

/**
 * 全图规模总述一句：纯函数，不碰 Phaser / DOM，可在 node 里单测。
 *
 * 为什么要：世界地图标题栏只有「中州」之类的名字，玩家不知道这张图有多大。
 * 合成「全图 9600 × 9600 步，横穿全图约 44 秒」，把尺寸和横穿时间放在同一行。
 *
 * 尺寸是硬约束：宽或高为零、负或非有限时整句返回空串。步速坏时只报尺寸，
 * 不拼横穿时间。横穿时间直接用 etaText 按传入的 mapW 算，不复用 crossMapText，
 * 免得尺寸与横穿长度对不上。
 * ⚠ 文案与格式是 demo 自创；步速默认取剑侍 220。
 */
export function mapHeadlineText(
  mapW: number = MAP_W,
  mapH: number = MAP_H,
  speed: number = CLASSES.jianshi.speed,
): string {
  if (!Number.isFinite(mapW) || !Number.isFinite(mapH) || mapW <= 0 || mapH <= 0) return ''
  const w = Math.round(mapW)
  const h = Math.round(mapH)
  // 取整后为零（如 0.4）同样是零尺寸，整句不输出
  if (w <= 0 || h <= 0) return ''
  const size = `全图 ${w} × ${h} 步`
  const eta = etaText(mapW, speed)
  return eta ? `${size}，横穿全图${eta}` : size
}
