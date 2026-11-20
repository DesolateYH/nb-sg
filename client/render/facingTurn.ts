/**
 * 朝向的**最短弧限速**平滑。**纯数据函数**，不碰 Phaser / 时钟。
 *
 * 为什么要限速：切换锁定目标时，新目标可能在身体背后。直接把 facing 设成
 * 新角度会让角色瞬间转 180°，画面上就是「甩头」。按每帧最大步长转过去，
 * 跨 ±PI 边界时走最短弧，既平滑又不会绕远路。
 *
 * 限速本身由调用方给的 maxStep 决定（demo 自创的手感参数），这一层只做
 * 角度数学；权威朝向仍由 sim 按目标位置算，不改既有行为。
 */

const TAU = Math.PI * 2

/** 把角度归一到 [-PI, PI)。坏输入归零 —— 归一化后才知道哪边是「最短」 */
export function normalizeAngle(a: number): number {
  if (!Number.isFinite(a)) return 0
  let x = a % TAU
  if (x >= Math.PI) x -= TAU
  if (x < -Math.PI) x += TAU
  return x
}

/** 从 from 转到 to 的最短有向角差，落在 [-PI, PI] */
export function angleDelta(from: number, to: number): number {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0
  const d = to - from
  if (!Number.isFinite(d)) return 0
  return normalizeAngle(d)
}

/**
 * 当前朝向朝目标转，一步最多 maxStep 弧度，不会越过目标。
 * 坏目标 / 坏步长就停在原地；坏当前朝向归零后再转。
 */
export function turnToward(current: number, target: number, maxStep: number): number {
  const cur = Number.isFinite(current) ? current : 0
  if (!Number.isFinite(maxStep) || maxStep < 0) return normalizeAngle(cur)
  const tgt = Number.isFinite(target) ? target : cur
  const delta = angleDelta(cur, tgt)
  const step = Math.max(-maxStep, Math.min(maxStep, delta))
  return normalizeAngle(cur + step)
}
