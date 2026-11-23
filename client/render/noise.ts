/**
 * 可平铺的值噪声，用来给地面加一层颗粒。
 *
 * 为什么需要：ground.ts 已经在地上撒了几千件小图元（草簇、卵石、碎砖），
 * 可**图元之间的空隙仍然是一整片纯色**。缩到一屏看，草地是 0x466b34
 * 铺满几十万像素，砂地是 0x8a7a55 铺满另外几十万——第一眼读到的不是
 * 「一片草地」而是「一块绿色」。这一层不加任何可辨识的物件，只把那些纯色
 * 打成有起伏的颗粒，让底色本身有质感。
 *
 * 为什么自己写而不装 simplex-noise：需要的是**能平铺**的噪声。
 * 一张 256×256 的图要在整张 9600×9600 的地面上铺几十次，接缝处不连续的话
 * 地面上会出现规则的网格线，比纯色更糟。simplex 噪声本身不带周期，
 * 要它平铺得自己再包一层；而值噪声只要把格点索引取模就天然是周期的，
 * 四十行就够，还能整段单测。
 *
 * 纯函数，不碰 Phaser——建贴图那一步在 groundTexture.ts。
 */

/**
 * 二维格点哈希 → 0..1。
 *
 * 用整数乘加 + 异或搅拌，不用 Math.sin(x*12.9898) 那个常见套路：
 * 后者在不同平台的浮点实现下结果会飘，而地形要求「每次打开长得一样」。
 */
export function hash2(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1)) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

/** 五次平滑（Perlin 的 fade）。比三次的 smoothstep 少一点格点方向上的十字痕 */
function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/**
 * 值噪声。(x, y) 取 [0,1) 的归一化坐标，period 是这一层的格点数（整数）。
 *
 * **格点索引一律取模 period**，所以 x=0 与 x=1 落在同一个格点上，图能平铺。
 * 返回 0..1。
 */
export function valueNoise(x: number, y: number, period: number, seed: number): number {
  const gx = x * period
  const gy = y * period
  const ix = Math.floor(gx)
  const iy = Math.floor(gy)
  const fx = fade(gx - ix)
  const fy = fade(gy - iy)
  // 取模用 ((n % p) + p) % p：x 可能是负的，JS 的 % 对负数给负结果
  const m = (n: number) => ((n % period) + period) % period
  const x0 = m(ix)
  const x1 = m(ix + 1)
  const y0 = m(iy)
  const y1 = m(iy + 1)
  const a = hash2(x0, y0, seed)
  const b = hash2(x1, y0, seed)
  const c = hash2(x0, y1, seed)
  const d = hash2(x1, y1, seed)
  const top = a + (b - a) * fx
  const bot = c + (d - c) * fx
  return top + (bot - top) * fy
}

/**
 * 分形叠加。octaves 层，第 k 层格点数翻倍、权重减半。
 *
 * **每一层的格点数都必须是整数且整除关系成立**，否则各层的周期不一致，
 * 叠出来的图就不平铺了。base 取 2 的幂，翻倍之后自然还是整数。
 */
export function fbm(
  x: number, y: number, seed: number, base = 4, octaves = 4,
): number {
  // 层数 0/负数/非有限会让循环一圈都不跑、norm 停在 0，最后 0/0 得 NaN。
  // 至少叠一层，语义与单层退化一致。
  const n = Number.isFinite(octaves) ? Math.max(1, Math.floor(octaves)) : 1
  let sum = 0
  let amp = 1
  let norm = 0
  for (let k = 0; k < n; k++) {
    // 每层换一个 seed，否则各层在格点上同相，叠出来是放大的同一张图
    sum += valueNoise(x, y, base << k, seed + k * 7919) * amp
    norm += amp
    amp *= 0.5
  }
  // octaves<=0 时一层都没叠，norm 还是 0，直接除会得到 0/0=NaN，
  // 一路传进 noiseTileData 后 alpha 被 Uint8ClampedArray 夹成 0，整张瓦片全透明。
  // 零层的自然极限是噪声的中值 0.5（valueNoise 的均值）—— 有限、落在 0..1，
  // 表示「没有起伏」，而不是一个会在下游变成 NaN 的除零结果。
  if (norm === 0) return 0.5
  return sum / norm
}

/** 一张噪声瓦片的参数 */
export interface TileOpts {
  /** 边长，像素。必须是 2 的幂，否则 base<<k 的格点落不到整像素上 */
  size: number
  seed: number
  /** 最粗那一层的格点数 */
  base?: number
  /** 叠几层。层数越多越细碎，也越贵（一次性的，只在启动时算） */
  octaves?: number
  /** 颗粒最大不透明度。0.1 上下就够，再高地面会显得脏 */
  amount?: number
  /**
   * 对比：把噪声往两端推。0 是原样，1 是几乎二值化。
   * 值噪声的分布集中在中间，不推的话大半像素的 alpha 都接近 0，等于没画。
   */
  contrast?: number
}

/**
 * 生成一张 RGBA 噪声瓦片的像素数据。
 *
 * 编码方式：噪声高于中值的像素画**白**、低于的画**黑**，alpha 取偏离中值的
 * 程度。这样用普通的 alpha 混合就能既提亮又压暗，不需要 multiply 混合模式
 * ——RenderTexture.draw 对混合模式的支持在 Canvas / WebGL 两条路上不一致，
 * 能不依赖就不依赖。
 */
export function noiseTileData(o: TileOpts): Uint8ClampedArray {
  const { size, seed } = o
  const base = o.base ?? 4
  const octaves = o.octaves ?? 4
  const amount = o.amount ?? 0.09
  const contrast = o.contrast ?? 0.55
  // contrast=0 时指数正好是 1，Math.sign(d)*pow(|d|,1) 恒等于 d。
  // 噪声瓦片 size² 个像素，逐像素白调一次 pow 没必要。
  const exponent = 1 - contrast
  const out = new Uint8ClampedArray(size * size * 4)
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const n = fbm(px / size, py / size, seed, base, octaves)
      // -1..1，0 是中值
      let d = (n - 0.5) * 2
      // 往两端推：sign(d) * |d|^(1-contrast)。contrast=0 时是恒等，直接跳过 pow
      if (exponent !== 1) d = Math.sign(d) * Math.pow(Math.abs(d), exponent)
      const i = (py * size + px) * 4
      const white = d > 0
      out[i] = white ? 255 : 0
      out[i + 1] = white ? 255 : 0
      out[i + 2] = white ? 255 : 0
      out[i + 3] = Math.round(Math.abs(d) * amount * 255)
    }
  }
  return out
}

/**
 * 斑块的**衰减权重**：离斑心越远越可能不画。纯函数，可单测。
 *
 * 为什么需要：一片残存的铺石如果按矩形或整椭圆铺满，边界是一条干净的线，
 * 读作「有人在这儿贴了一块瓷砖」。真实的残存铺石是**中间还密、往外越来越
 * 稀疏**，最后化进土里。所以每一格的绘制概率按到斑心的归一化距离衰减。
 *
 * 用 1 - r² 而不是 1 - r：前者在斑心附近下降很慢、靠边缘急剧掉到 0，
 * 正好是「中间成片、边上零星」的分布；线性衰减出来的密度梯度是均匀的，
 * 看着像刷了一层渐变。
 */
export function cellFalloff(dx: number, dy: number, rx: number, ry: number): number {
  if (!(rx > 0) || !(ry > 0)) return 0
  // dx/dy 非有限（NaN/±Infinity）时 (dx/rx)**2 会把 NaN 传进权重，
  // 下游 rng() < w 恒为 false，整片铺石被静默丢弃；与半径守护一致返回 0。
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0
  const r2 = (dx / rx) ** 2 + (dy / ry) ** 2
  return Math.max(0, 1 - r2)
}
