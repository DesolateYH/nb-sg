import { MAP_W } from '../../shared/constants'

/**
 * 小地图比例尺的「整步长」选取：纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：比例尺条的长度要随小地图宽度变，固定写死 1000 步在窄图上会撑出框外。
 * 这里从候选整步长里挑出预算内最大的一档，条上的字就是整数步，读起来顺。
 *
 * ⚠ 候选步长表与换算口径是 demo 自创（官方没有小地图比例尺）。
 */

/** 候选整步长（世界单位，升序）；demo 自创 */
export const RULER_STEPS: readonly number[] = [50, 100, 200, 500, 1000, 2000]

/**
 * 小地图宽 rectW（像素）对应全图 MAP_W，挑像素宽不超过 maxPx 的最大整步长。
 * 一档都放不下返回 0；坏输入同样返回 0。
 */
export function pickRulerStep(rectW: number, maxPx: number): number {
  if (!Number.isFinite(rectW) || rectW <= 0) return 0
  if (!Number.isFinite(maxPx) || maxPx <= 0) return 0
  const pxPerStep = rectW / MAP_W
  let best = 0
  for (const s of RULER_STEPS) {
    if (s * pxPerStep <= maxPx) best = s
  }
  return best
}

/** 一整步（step 世界单位）在宽 rectW 像素的小地图上占的像素长；坏输入返回 0 */
export function rulerPx(rectW: number, step: number): number {
  if (!Number.isFinite(rectW) || rectW <= 0) return 0
  if (!Number.isFinite(step) || step <= 0) return 0
  const px = step * (rectW / MAP_W)
  return Number.isFinite(px) ? px : 0
}

export interface RulerBar {
  /** 整步长（世界步），0 表示预算内一档都放不下 */
  step: number
  /** 这一整步占的像素长 */
  px: number
  /** 「2000 步」；无整步时为空串 */
  label: string
}

/** 按像素预算选出一段比例尺：整步、像素长与标签一次给全 */
export function rulerBar(rectW: number, maxPx: number): RulerBar {
  const step = pickRulerStep(rectW, maxPx)
  if (step === 0) return { step: 0, px: 0, label: '' }
  return { step, px: rulerPx(rectW, step), label: `${step} 步` }
}
