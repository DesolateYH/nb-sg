import { mix } from './light'

/**
 * 空气透视：越远的东西越淡、越偏天空色。
 *
 * 为什么需要：一丛竹子已经按 depth 分了明暗与粗细，但只调亮度的话，
 * 后排的杆是「深一号的绿」，读起来仍和前排是同一平面上的两批量。
 * 真空气会把远处的颜色往天光洗掉一点——饱和度掉、蓝分量升，这条
 * 色温线索和亮度线索一起用，纵深才立体。
 *
 * 纯函数，不碰 Phaser；数值为 **demo 自创**，无官方出处。
 */

/** 远处天空的雾色。与 rim.ts 的 HAZE 同源，这里重复一份免得 drawing 层互相依赖 */
const HAZE = 0x9fadbf

/** 最远处的雾量。0.28 是「后排明显发灰，但仍认得出是竹子」 */
const MAX_HAZE = 0.28

/**
 * depth 0 = 最后（最远），1 = 最前。返回往雾色混的比例 0..0.28。
 * 非有限深度按「无雾」处理，退化成原色而不是把整根竹子染成怪色。
 */
export function aerialHaze(depth: number): number {
  if (!Number.isFinite(depth)) return 0
  const d = Math.min(1, Math.max(0, depth))
  return MAX_HAZE * (1 - d)
}

/** 把颜色按纵深往雾色混。近处原样，远处更浅更偏蓝 */
export function aerialTint(color: number, depth: number): number {
  if (!Number.isFinite(color)) return 0
  return mix(color, HAZE, aerialHaze(depth))
}
