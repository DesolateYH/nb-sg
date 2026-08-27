/**
 * 静态地面贴图的**分块**。
 *
 * 起因是地图要变大。原来 bakeStatic 开的是**一张**覆盖全图的 RenderTexture
 * （世界宽 × 世界高 × Y_SCALE）：2400×1440 时没问题，4800×2880 时不行 ——
 * WebGL 的 `MAX_TEXTURE_SIZE` 在桌面上普遍是 8192 或 16384，但在移动 GPU 上
 * 常见的是 4096，更老的一档是 2048。超过上限时 `gl.texImage2D` 直接失败，
 * 表现是整个地面**一片漆黑**，而且只在部分手机上出现 —— 这个 demo 的一条硬
 * 约束正是「手机浏览器打开就能玩」。
 *
 * 切块之后总像素数一个不多不少，只是分散到几张贴图里；每帧多几次贴图绘制，
 * 相对原来那上万条 Graphics 指令仍然便宜到可以忽略。
 *
 * **本文件不出现 Phaser 的运行时值**，所以切法能在 node 环境下单测，
 * 与 water.ts / bambooLayout.ts / rim.ts 同一套路。
 */

export interface BakeTile {
  x: number
  y: number
  w: number
  h: number
}

/**
 * 一块贴图的边长上限。
 *
 * 取 2048 而不是 4096：4096 是**大多数**移动 GPU 的上限，2048 是几乎所有
 * WebGL 实现都保得住的那一档。多切几块的代价是每帧多两三次贴图绘制，
 * 而赌 4096 的代价是某些机器上整张地面不显示 —— 两边不对等。
 */
export const MAX_BAKE_TILE = 2048

/** 一个轴上的切分点：尽量均匀，长度全是整数，加起来正好是 total */
function splitAxis(total: number, max: number): { at: number; len: number }[] {
  const n = Math.max(1, Math.ceil(total / max))
  const out: { at: number; len: number }[] = []
  let at = 0
  for (let i = 0; i < n; i++) {
    // 把余数摊到前几块上，而不是全甩给最后一块。
    // 全甩给最后一块会切出「4096 + 704」那种碎条：一块几乎空着的贴图
    // 仍然要占一个绘制调用，还容易在接缝处露出半像素
    const len = Math.floor(total / n) + (i < total % n ? 1 : 0)
    out.push({ at, len })
    at += len
  }
  return out
}

/**
 * 把 w × h 切成若干块，每块的边长都不超过 max。
 * 块之间不重叠、不留缝，并集正好是整张图。
 */
export function tileGrid(w: number, h: number, max: number): BakeTile[] {
  const tiles: BakeTile[] = []
  for (const row of splitAxis(h, max)) {
    for (const col of splitAxis(w, max)) {
      tiles.push({ x: col.at, y: row.at, w: col.len, h: row.len })
    }
  }
  return tiles
}
