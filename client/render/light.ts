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
  // NaN 系数会把每个通道算成 NaN → 位移成 0 → 整片压成黑。按恒等处理 ——
  // 「不知道该压多少」时不改色，比发黑安全。±Infinity 等极值则继续走
  // 逐通道夹位，与有限大数行为一致（+Inf 是白，-Inf 是黑）。
  const kk = Number.isNaN(k) ? 1 : k
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 0xff) * kk)))
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 0xff) * kk)))
  const b = Math.min(255, Math.max(0, Math.round((c & 0xff) * kk)))
  return (r << 16) | (g << 8) | b
}

/** 两色线性插值。t=0 取 a，t=1 取 b。受击闪白就是往白色混 */
export function mix(a: number, b: number, t: number): number {
  // 与 shade 同理：NaN 会把三通道全变 NaN → 0（发黑）。按不混合处理；
  // ±Infinity 走已有的夹位，分别是 b 与 a。
  const tt = Number.isNaN(t) ? 0 : t
  const u = 1 - Math.min(1, Math.max(0, tt))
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
  // 非有限法线（NaN/Inf 分量）与零向量一样当顶面 —— 不然点积是 NaN，
  // 整片亮度跟着变成 NaN，litColor 再压成黑。
  if (!Number.isFinite(len) || len < 1e-6) return 1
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
  // contrast 夹在 0..1：负数会把明暗翻过来，超过 1 让背光面直接发黑。
  // 非有限按默认处理 —— NaN 会让 shade 系数是 NaN，颜色变黑。
  const ct = Number.isFinite(contrast) ? Math.min(1, Math.max(0, contrast)) : 0.4
  // lit 在 [AMBIENT, 1]，映射到 [1 - ct, 1 + ct * 0.35]：
  // 往暗的一侧走得比往亮的一侧远，因为高光另有一层专门画，
  // 这里再提亮会让受光面糊成一片白
  const t = (lit - AMBIENT) / (1 - AMBIENT)
  return shade(c, 1 - ct + t * ct * 1.35)
}

/**
 * 影子长度随一天里的位置变化的倍率。**demo 自创的数值**，无官方出处；
 * 光向仍是左上那一套，这里只改影子的长度，不动方向。
 *
 * 为什么不是「夜里影子最长」：太阳落山时斜射确实把影子拉长（黄昏那段
 * 给到 1.25），但天全黑之后光源从直射的太阳换成漫射的天光与灯火，
 * 方向性没了，只剩脚下一圈接触影——深夜给 0.4。拂晓太阳再起来时恢复。
 *
 * t 是 sky.ts 的 dayTimeOf(tick)，0..1；不传时刻的调用方拿到的是正午的 1。
 */
interface ShadowStop { t: number; k: number }

const SHADOW_STOPS: ShadowStop[] = [
  { t: 0.00, k: 1.00 },   // 白昼：基准
  { t: 0.38, k: 1.00 },
  { t: 0.50, k: 1.25 },   // 黄昏斜射，影子最长
  { t: 0.62, k: 0.65 },   // 入夜：光源换成天光，方向性骤减
  { t: 0.84, k: 0.40 },   // 深夜：几乎只剩接触影
  { t: 0.94, k: 1.00 },   // 拂晓
  { t: 1.00, k: 1.00 },   // 与 t=0 同值，首尾接得上
]

/** 五次平滑，两端导数为 0；与 sky.ts 的 easeInOut 同源，不跨层引用 */
function shadowEase(k: number): number {
  const x = Math.min(1, Math.max(0, k))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

export function shadowLengthAt(t: number): number {
  // 非有限时刻退化成正午：NaN 会把影子算到 NaN 处，整层静默消失
  if (!Number.isFinite(t)) return 1
  const x = ((t % 1) + 1) % 1
  for (let i = 1; i < SHADOW_STOPS.length; i++) {
    const a = SHADOW_STOPS[i - 1]
    const b = SHADOW_STOPS[i]
    if (x > b.t) continue
    const k = b.t === a.t ? 0 : shadowEase((x - a.t) / (b.t - a.t))
    return a.k + (b.k - a.k) * k
  }
  return 1
}

/**
 * 高 h 的物体在地面上的影子偏移（屏幕像素）。
 *
 * 不是 h × 光向那么简单：俯视角下地面本身已经被压过 Y_SCALE，
 * 影子躺在地面上所以纵向也要压。系数 0.42 是「太阳仰角约 67°」——
 * 拉得太长（正午之外的斜射）会让每个物件拖一条黑尾巴，一屏几十个物件
 * 时那些尾巴互相交叠，地面读起来是脏的而不是有光的。
 */
export function shadowOffset(h: number, t?: number): { dx: number; dy: number } {
  // 高度非有限或负数时没有影子 —— NaN 会让影子画到 NaN 处，负高度则
  // 影子偏到光的那一侧。负高度不存在，让 0 处理。
  const hh = Number.isFinite(h) && h > 0 ? h : 0
  // 不传时刻走原来的正午倍率 1：既有静态层（房子、石头、断墙）是烤进
  // 贴图的，没有「当前时刻」，也不该跟着天色变——那要重烤整张地面。
  const len = t === undefined ? 1 : shadowLengthAt(t)
  const k = hh * 0.42 * len
  return { dx: SHADOW_X * k, dy: SHADOW_Y * k * 0.6 }
}

/**
 * 一天里的环境光。**demo 自创数值**，无官方出处。
 *
 * 与 sky.ts 的全屏色罩是两层不同的东西：那层是「空气是什么色」，这里是
 * 「物件本身被什么光照」。两层都动才能读出「黄昏的暖光打在竹子上」，
 * 只动色罩的话物件像隔了一片有色玻璃，自己没被照到。
 *
 * 光向仍然不动：SUN_X/SUN_Y 是全渲染层的锚点，转光向要重算每个物件的高光
 * 与投影；这里只改亮度与色温。夜里 ambient 留到 0.55，配合已有的
 * litColor 环境光下限，背光面不会切出全黑。
 */
interface DaylightStop { t: number; ambient: number; warmth: number }

const DAYLIGHT_STOPS: DaylightStop[] = [
  { t: 0.00, ambient: 1.00, warmth: 0.00 },   // 白昼：基准
  { t: 0.38, ambient: 1.00, warmth: 0.02 },
  { t: 0.50, ambient: 0.80, warmth: 0.12 },   // 黄昏：暖橙
  { t: 0.62, ambient: 0.65, warmth: -0.04 },
  { t: 0.84, ambient: 0.55, warmth: -0.10 },  // 深夜：冷蓝，最暗
  { t: 0.94, ambient: 0.80, warmth: 0.06 },   // 拂晓：回暖
  { t: 1.00, ambient: 1.00, warmth: 0.00 },   // 与 t=0 同值
]

/** 黄昏往这个色偏（暖），深夜往另一个色偏（冷）。幅度都很小 */
const WARM_TINT = 0xffd9a0
const COOL_TINT = 0x9fb4d8

export function daylightAt(t: number): { ambient: number; warmth: number } {
  if (!Number.isFinite(t)) return daylightAt(0)
  const x = ((t % 1) + 1) % 1
  for (let i = 1; i < DAYLIGHT_STOPS.length; i++) {
    const a = DAYLIGHT_STOPS[i - 1]
    const b = DAYLIGHT_STOPS[i]
    if (x > b.t) continue
    const k = b.t === a.t ? 0 : shadowEase((x - a.t) / (b.t - a.t))
    return {
      ambient: a.ambient + (b.ambient - a.ambient) * k,
      warmth: a.warmth + (b.warmth - a.warmth) * k,
    }
  }
  return { ambient: 1, warmth: 0 }
}

/**
 * 一个面在当时光色下该用的颜色。**t 省略 / 传 0 时与 litColor 逐字相同**，
 * 所以静态烤进贴图的旧画法一行都不用改；逐帧重画的物件可传入 dayTimeOf(tick)。
 */
export function litColorAt(
  c: number, nx: number, ny: number, t: number, contrast = 0.4,
): number {
  const base = litColor(c, nx, ny, contrast)
  const d = daylightAt(t)
  const dimmed = shade(base, d.ambient)
  // 正值往暖色偏，负值往冷色偏；mix 自己会夹 t 并处理非有限值
  if (d.warmth > 0) return mix(dimmed, WARM_TINT, d.warmth)
  if (d.warmth < 0) return mix(dimmed, COOL_TINT, -d.warmth)
  return dimmed
}
