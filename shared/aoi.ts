import { AOI_RADIUS } from './constants'

/**
 * 视野裁剪（area of interest）。
 *
 * 在这之前，快照里装的是**整张图**的怪、掉落、弹丸与阵法，人人一份完整的。
 * 图只有 2400×2400、十只怪的时候这不是问题；图一大、怪一多，每个人每 tick
 * 都要收下一份「地图另一头正在发生什么」，而那部分他一个像素都看不见。
 *
 * 线上那台机器的上行只有 ~78 KB/s，快照体积是**唯一**决定同时在线人数上限的
 * 东西（见 docs/superpowers/specs/2026-08-26-multiplayer-perf-design.md），
 * 所以「看不见的不发」是把地图做大之前必须先垫上的一块。
 *
 * 判定放在 shared/ 而不是 server/：它是一条世界规则（谁看得见谁），
 * 客户端将来要拿它做同样的预判时不该再写第二份。
 */

export interface Positioned {
  x: number
  y: number
}

/**
 * (ex, ey) 在不在观察者 (px, py) 的视野里。
 *
 * 判的是**欧氏距离**而不是屏幕那个矩形：矩形要认识 Y_SCALE 与摄像机尺寸，
 * 那两样都是渲染层的东西，服务端不该知道。圆比矩形略宽一点，代价是几个
 * 角落里的实体白发了，换来的是服务端完全不依赖客户端的视口。
 *
 * 边界含进来（`<=`）：正好压在半径上的实体反复进出会闪。
 */
export function withinAoi(
  px: number, py: number, ex: number, ey: number, radius = AOI_RADIUS,
): boolean {
  if (!Number.isFinite(px) || !Number.isFinite(py)
    || !Number.isFinite(ex) || !Number.isFinite(ey)
    || !Number.isFinite(radius) || radius < 0) return false
  const dx = ex - px
  const dy = ey - py
  return dx * dx + dy * dy <= radius * radius
}

/** 只留下观察者视野内的那些。顺序不变，元素不复制 */
export function cullAoi<T extends Positioned>(
  items: T[], px: number, py: number, radius = AOI_RADIUS,
): T[] {
  if (!Array.isArray(items)) return []
  // 四类实体里 drops/projectiles/fields 常常整表为空，而每 tick 每客户端都要裁一遍。
  // 空表直接给新空数组，省掉 filter 调用与每次新建的回调闭包（不共享引用）。
  if (items.length === 0) return []
  return items.filter((i) => {
    if (!i || typeof i !== 'object') return false
    if (!Number.isFinite(i.x) || !Number.isFinite(i.y)) return false
    return withinAoi(px, py, i.x, i.y, radius)
  })
}
