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
 * 一块贴图的边长。
 *
 * **上限**由 GPU 定：4096 是大多数移动 GPU 的极限，2048 是几乎所有 WebGL
 * 实现都保得住的那一档。赌 4096 的代价是某些机器上整张地面不显示。
 *
 * 但实际取的是 **800**，比上限小得多，理由是**流式加载的粒度**：
 * 贴图按需烤、走远了销毁（见 GameScene.streamGroundTiles），而块越大
 * 「常驻多少」就越粗 —— 2048 那一档下 4800×2880 只切出 6 块，站在图中心
 * 六块全在视野外扩的范围里，等于没有流式。800 切出 24 块，任何一刻常驻
 * 八九块（约 18 MB），且**与地图大小无关**：地图再翻一倍还是这几块。
 *
 * 代价是每帧多十几次贴图绘制。相对原来那上万条 Graphics 指令仍然可以忽略。
 */
export const MAX_BAKE_TILE = 800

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
const TILE_GRID_CACHE_MAX = 64
const tileGridCache = new Map<string, BakeTile[]>()

export function tileGrid(w: number, h: number, max: number): BakeTile[] {
  // 宽高不合法时没有图可切。负数会切出负宽块，NaN 切出零块；Infinity 会
  // 让 splitAxis 的 n 是 Infinity，循环到内存爆炸。这里统一返回空数组。
  if (!Number.isFinite(w) || !Number.isFinite(h)) return []
  const W = Math.floor(w)
  const H = Math.floor(h)
  if (W <= 0 || H <= 0) return []
  // max 非法时没有「块上限」可言，整张图当一块返回。
  // 不能退回 1：0 会让 `total / max` 变成 Infinity、循环永远停不下来，
  // 而 1 会切出一堆 1px 的碎块 —— 两者都不是「退化成整张图」该有的样子
  if (!Number.isFinite(max) || max < 1) return [{ x: 0, y: 0, w: W, h: H }]
  const key = `${W},${H},${max}`
  const cached = tileGridCache.get(key)
  if (cached) return cached
  const tiles: BakeTile[] = []
  for (const row of splitAxis(H, max)) {
    for (const col of splitAxis(W, max)) {
      tiles.push({ x: col.at, y: row.at, w: col.len, h: row.len })
    }
  }
  tileGridCache.set(key, tiles)
  if (tileGridCache.size > TILE_GRID_CACHE_MAX) {
    const first = tileGridCache.keys().next().value
    if (first !== undefined) tileGridCache.delete(first)
  }
  return tiles
}

/**
 * 一块地图贴图**该不该现在存在**：它与「摄像机视野往外扩 margin」相交吗。
 *
 * 纯函数，所以「走到哪几块会在」能直接单测。view 是**投影空间**的矩形
 * （摄像机的 worldView），tile 的坐标也是投影空间 —— 两者同一套坐标。
 */
export function tileWanted(
  t: BakeTile, view: { x: number; y: number; right: number; bottom: number },
  margin: number,
): boolean {
  // 非有限外扩（NaN）会让四段比较全假，等于一块都不烤；负外扩只会缩小视野。
  // 两者都按 0 处理 —— 视野外扩少一点是卡顿，多一点是反正的，但没有不烤。
  const m = Number.isFinite(margin) && margin > 0 ? margin : 0
  return t.x < view.right + m && t.x + t.w > view.x - m
    && t.y < view.bottom + m && t.y + t.h > view.y - m
}

/**
 * 视野外扩多少才烤。
 *
 * 400 的位置：块是 800 宽，走 400 px 需要 1.8 秒（剑侍 220 px/s），
 * 而补一块只要一帧 —— 一屏的余量（900）反而会把常驻块数顶到十六七块，
 * 那就白流式了。留 400 既来得及补，又把常驻压在八九块。
 */
export const TILE_MARGIN = 400
