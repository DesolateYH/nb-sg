/**
 * 全局光照约定。**「光从哪来」在整个渲染层只有这一处出处。**
 *
 * 为什么需要这一层：原来光照方向是**散落在各文件的魔法偏移**里的——
 * Sprites.ts 的 boulder 把高光画在 `-r*0.34` 处（左上），ground.ts 的 pebble
 * 把高光画在正上方，Actors.ts 的 torso 把 `sx + 6*w` 那一侧压暗（说明光在左），
 * house 的前坡比后坡亮（说明光在下）。四处各说一套，其中 house 那条和别的
 * 反着。俯视角下光照是**读出体积的唯一线索**，方向自相矛盾时每个物件单看
 * 都立得起来，摆在一起就散了。
 *
 * 约定：光来自**屏幕左上方**，偏角约 33°。选左上是因为三处已有实现里两处
 * 是左上，改动最小；偏角不取 45° 是为了让横向分量小于纵向，俯视角下顶面
 * 该比侧面亮得多。
 *
 * `shade` / `mix` 原来是 Actors.ts 的私有函数，挪到这里由全渲染层共用——
 * 「背光面 = 基色 × k」这条规则不该每个文件各自实现一遍。
 */

/**
 * 光向偏离正上方的角度，弧度。0 = 正上方，往左偏为正。
 * 33° 上下：横向分量约 0.54、纵向约 0.84。
 */
const SUN_TILT = 0.575

/**
 * 指向光源的单位向量（屏幕空间，y 轴向下为正）。
 * 光在左上，所以两个分量都是负的。
 *
 * **必须由角度算出来，不能手写两个小数。** 手写的 (-0.545, -0.838) 长度是
 * 0.99963，litOf 正对光时给 0.99985 而不是 1，contrast 的两端就都差一点。
 * 从角度构造则单位长度是恒等式。
 */
export const SUN_X = -Math.sin(SUN_TILT)
export const SUN_Y = -Math.cos(SUN_TILT)

/**
 * 阴影投射方向：与光反向。有体积的东西在地上的影子往这一侧偏。
 * 幅度由调用方按物体高度决定，见 shadowOffset。
 */
export const SHADOW_X = -SUN_X
export const SHADOW_Y = -SUN_Y

/**
 * 环境光占比。全黑的背光面在俯视角下会把物体切成两半，
 * 所以背光面也要留住六成亮度——户外有天光和地面反射。
 */
export const AMBIENT = 0.6

/** 把颜色按比例压暗（k < 1）或提亮（k > 1）。背光面一律走这条，不手写第二个色号 */
export function shade(c: number, k: number): number {
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 0xff) * k)))
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 0xff) * k)))
  const b = Math.min(255, Math.max(0, Math.round((c & 0xff) * k)))
  return (r << 16) | (g << 8) | b
}

/** 两色线性插值。t=0 取 a，t=1 取 b。受击闪白就是往白色混 */
export function mix(a: number, b: number, t: number): number {
  const u = 1 - Math.min(1, Math.max(0, t))
  const k = 1 - u
  const r = Math.round(((a >> 16) & 0xff) * u + ((b >> 16) & 0xff) * k)
  const g = Math.round(((a >> 8) & 0xff) * u + ((b >> 8) & 0xff) * k)
  const bl = Math.round((a & 0xff) * u + (b & 0xff) * k)
  return (r << 16) | (g << 8) | bl
}

/**
 * 一个朝向 (nx, ny) 的面能收到多少光，0..1。
 *
 * 就是朗伯余弦：法线与光向的点积，夹到 0 之后再混进 AMBIENT。
 * 入参不要求已归一化——零向量当作朝上（顶面），因为俯视角下
 * 「没有指定朝向」最常见的情形就是一块平铺在地上的顶面。
 */
export function litOf(nx: number, ny: number): number {
  const len = Math.hypot(nx, ny)
  if (len < 1e-6) return 1
  const dot = (nx / len) * SUN_X + (ny / len) * SUN_Y
  return AMBIENT + (1 - AMBIENT) * Math.max(0, dot)
}

/**
 * 基色 + 面朝向 → 该面应该用的颜色。
 *
 * contrast 是这块材质的明暗跨度：石头这类硬表面给大一点（0.5），
 * 布料、泥土这类漫反射强的给小一点（0.25）。给 1 会让背光面直接发黑。
 */
export function litColor(c: number, nx: number, ny: number, contrast = 0.4): number {
  const lit = litOf(nx, ny)
  // lit 在 [AMBIENT, 1]，映射到 [1 - contrast, 1 + contrast * 0.35]：
  // 往暗的一侧走得比往亮的一侧远，因为高光另有一层专门画，
  // 这里再提亮会让受光面糊成一片白
  const t = (lit - AMBIENT) / (1 - AMBIENT)
  return shade(c, 1 - contrast + t * contrast * 1.35)
}

/**
 * 高 h 的物体在地面上的影子偏移（屏幕像素）。
 *
 * 不是 h × 光向那么简单：俯视角下地面本身已经被压过 Y_SCALE，
 * 影子躺在地面上所以纵向也要压。系数 0.42 是「太阳仰角约 67°」——
 * 拉得太长（正午之外的斜射）会让每个物件拖一条黑尾巴，一屏几十个物件
 * 时那些尾巴互相交叠，地面读起来是脏的而不是有光的。
 */
export function shadowOffset(h: number): { dx: number; dy: number } {
  const k = h * 0.42
  return { dx: SHADOW_X * k, dy: SHADOW_Y * k * 0.6 }
}
