import { Y_SCALE } from './project'

/**
 * 角色朝向在屏幕空间的投影。
 *
 * 抽成独立模块是因为它是纯函数（不碰 Phaser），能直接单测；
 * 画法层 Actors.ts 只消费这个结果。
 */
export interface Dir {
  /** 屏幕空间的前向单位向量 */
  dx: number
  dy: number
  /** 屏幕空间的右手侧单位向量（前向转 90°） */
  px: number
  py: number
  /** 面朝镜头的程度：+1 看得见脸，-1 背对 */
  toward: number
  /** 侧向程度：-1 朝屏幕左，+1 朝屏幕右 */
  side: number
}

/**
 * 把世界朝向投影成屏幕方向。**纵向必须压 Y_SCALE**，否则斜向的武器
 * 指出去的角度和角色实际走的方向对不上。
 *
 * 性能：同一个角度的 cos/sin 只算一次，rx/ry 与 toward/side 共用，
 * 每个角色每帧省掉两次三角调用（同屏几十个角色，每帧都跑）。
 */
export function dirOf(facing: number): Dir {
  // 快照里的朝向可能是 NaN/Infinity：cos/sin 得 NaN 后整只角色的几何都是 NaN。
  // `|| 1` 只挡得住 len 为 0，挡不住 NaN —— 在计算前先把非有限朝向归一成 0。
  const f = Number.isFinite(facing) ? facing : 0
  const side = Math.cos(f)
  const toward = Math.sin(f)
  const rx = side
  const ry = toward * Y_SCALE
  const len = Math.hypot(rx, ry) || 1
  const dx = rx / len
  const dy = ry / len
  return { dx, dy, px: -dy, py: dx, toward, side }
}
