/**
 * 摄像机跟随的**纯数据**数学层。
 *
 * 为什么单独成文件：测试环境是 node，Phaser 的 Camera 进不来；而「跟随是否
 * 平滑」「死锁目标时构图对不对」这些是要断言的行为。把数学抽成不依赖 Phaser
 * 的纯函数，node 里就能回归，画法本身交给代码审查与 scripts/shot.mjs。
 *
 * ⚠ demo 自创：原作是横版固定视角，没有俯视角镜头跟随；本文件所有参数都是
 * 为这个联机 demo 调的，不是官方数值。
 */

/** 跟随阻尼系数（demo 自创）：越大跟得越紧，9 约合 110ms 走完 63% */
export const CAM_FOLLOW_LAMBDA = 9

/**
 * 指数阻尼：current 朝 target 逼近，dt 秒后走完 1-exp(-lambda*dt) 的比例。
 *
 * 与"每帧减固定量"不同，指数阻尼的收敛轨迹**与帧率无关**——60fps 跑 60 帧
 * 和 30fps 跑 30 帧落在同一个位置。这是跟随平滑的核心：掉帧时镜头不会慢半拍。
 */
export function dampStep(
  current: number, target: number, lambda: number, dt: number,
): number {
  // 非有限一律退化：坏坐标不能污染镜头状态（否则一帧 NaN 之后镜头永久坏掉）。
  // 当前值坏了就当 0，目标坏了就停在原地。
  const c = Number.isFinite(current) ? current : 0
  const t = Number.isFinite(target) ? target : c
  const l = Number.isFinite(lambda) ? Math.max(0, lambda) : 0
  const d = Number.isFinite(dt) ? Math.max(0, dt) : 0
  if (l === 0 || d === 0) return c
  return c + (t - c) * (1 - Math.exp(-l * d))
}
