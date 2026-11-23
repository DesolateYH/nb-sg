import { describe, it, expect } from 'vitest'
import { fbm, hash2, noiseTileData, valueNoise } from '../client/render/noise'

describe('hash2', () => {
  it('落在 0..1', () => {
    for (let i = 0; i < 200; i++) {
      const v = hash2(i * 13, i * 7 + 3, 99)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('确定式 —— 同一格点每次都给同一个值，地形才「每次打开长得一样」', () => {
    expect(hash2(17, 42, 5)).toBe(hash2(17, 42, 5))
  })

  it('相邻格点不相关 —— 相关的话噪声会退化成条纹', () => {
    const a = hash2(10, 10, 1)
    expect(Math.abs(hash2(11, 10, 1) - a)).toBeGreaterThan(0.01)
    expect(Math.abs(hash2(10, 11, 1) - a)).toBeGreaterThan(0.01)
  })

  it('换 seed 就换一张图', () => {
    expect(hash2(3, 4, 1)).not.toBe(hash2(3, 4, 2))
  })

  it('x 与 y 不对称 —— 对称的话对角线上会出现镜像痕', () => {
    expect(hash2(3, 9, 1)).not.toBe(hash2(9, 3, 1))
  })

  it('负坐标也给合法值', () => {
    const v = hash2(-5, -9, 7)
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThan(1)
  })
})

describe('valueNoise', () => {
  it('落在 0..1', () => {
    for (let i = 0; i < 500; i++) {
      const v = valueNoise((i * 0.017) % 1, (i * 0.031) % 1, 8, 3)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('横向可平铺 —— x=0 与 x=1 完全相等，否则铺开后有竖直接缝', () => {
    for (const y of [0, 0.13, 0.5, 0.77]) {
      expect(valueNoise(1, y, 8, 3)).toBeCloseTo(valueNoise(0, y, 8, 3), 10)
    }
  })

  it('纵向可平铺 —— y=0 与 y=1 完全相等', () => {
    for (const x of [0, 0.21, 0.5, 0.93]) {
      expect(valueNoise(x, 1, 8, 3)).toBeCloseTo(valueNoise(x, 0, 8, 3), 10)
    }
  })

  it('接缝处连续 —— 不只是端点相等，跨过边界的斜率也要接上', () => {
    const e = 1 / 4096
    // x 稍微越过 1 与稍微超过 0，应该给几乎一样的值
    expect(valueNoise(1 + e, 0.3, 8, 3)).toBeCloseTo(valueNoise(e, 0.3, 8, 3), 10)
  })

  it('是连续的 —— 相邻像素之间不会跳变', () => {
    const step = 1 / 512
    let maxJump = 0
    for (let i = 0; i < 512; i++) {
      const a = valueNoise(i * step, 0.4, 8, 3)
      const b = valueNoise((i + 1) * step, 0.4, 8, 3)
      maxJump = Math.max(maxJump, Math.abs(b - a))
    }
    expect(maxJump).toBeLessThan(0.1)
  })

  it('格点数越大变化越密', () => {
    const variation = (period: number): number => {
      let sum = 0
      const step = 1 / 256
      for (let i = 0; i < 256; i++) {
        sum += Math.abs(
          valueNoise((i + 1) * step, 0.4, period, 3) - valueNoise(i * step, 0.4, period, 3),
        )
      }
      return sum
    }
    expect(variation(32)).toBeGreaterThan(variation(4))
  })
})

describe('fbm', () => {
  it('落在 0..1', () => {
    for (let i = 0; i < 400; i++) {
      const v = fbm((i * 0.023) % 1, (i * 0.041) % 1, 11)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('各层周期一致，所以整体仍然可平铺', () => {
    for (const y of [0, 0.37, 0.8]) {
      expect(fbm(1, y, 11)).toBeCloseTo(fbm(0, y, 11), 10)
      expect(fbm(y, 1, 11)).toBeCloseTo(fbm(y, 0, 11), 10)
    }
  })

  it('叠得越多层，细碎程度越高', () => {
    const roughness = (oct: number): number => {
      let sum = 0
      const step = 1 / 256
      for (let i = 0; i < 256; i++) {
        sum += Math.abs(fbm((i + 1) * step, 0.4, 11, 4, oct) - fbm(i * step, 0.4, 11, 4, oct))
      }
      return sum
    }
    expect(roughness(5)).toBeGreaterThan(roughness(1))
  })

  it('单层就退化成 valueNoise', () => {
    expect(fbm(0.3, 0.7, 11, 4, 1)).toBeCloseTo(valueNoise(0.3, 0.7, 4, 11), 10)
  })

  it('层数为 0/负数/非有限时不除零产出 NaN', () => {
    for (const octaves of [0, -1, NaN, Infinity, -Infinity]) {
      const v = fbm(0.3, 0.7, 11, 4, octaves)
      expect(Number.isFinite(v), `octaves=${octaves}`).toBe(true)
      expect(v, `octaves=${octaves}`).toBeGreaterThanOrEqual(0)
      expect(v, `octaves=${octaves}`).toBeLessThanOrEqual(1)
    }
  })
})

describe('noiseTileData', () => {
  const SIZE = 32
  const data = noiseTileData({ size: SIZE, seed: 4093, amount: 0.1 })

  it('长度是 size² × 4', () => {
    expect(data).toHaveLength(SIZE * SIZE * 4)
  })

  it('每个像素只有黑或白两种颜色 —— 明暗靠 alpha 表达', () => {
    for (let i = 0; i < data.length; i += 4) {
      expect([0, 255]).toContain(data[i])
      expect(data[i + 1]).toBe(data[i])
      expect(data[i + 2]).toBe(data[i])
    }
  })

  it('黑白像素都有 —— 只有一种的话这层只会整体压暗或整体提亮', () => {
    let white = 0
    let black = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === 255) white++
      else black++
    }
    expect(white).toBeGreaterThan(0)
    expect(black).toBeGreaterThan(0)
    // 大致对半，偏得太狠就是整体色偏
    const ratio = white / (white + black)
    expect(ratio).toBeGreaterThan(0.3)
    expect(ratio).toBeLessThan(0.7)
  })

  it('alpha 不超过 amount —— 这一层是颗粒，不该盖住底色', () => {
    const cap = Math.round(0.1 * 255)
    for (let i = 3; i < data.length; i += 4) {
      expect(data[i]).toBeLessThanOrEqual(cap)
    }
  })

  it('平均 alpha 不能太低 —— 太低等于什么都没画', () => {
    let sum = 0
    for (let i = 3; i < data.length; i += 4) sum += data[i]
    const mean = sum / (SIZE * SIZE)
    expect(mean).toBeGreaterThan(0.1 * 255 * 0.25)
  })

  it('contrast 越高，alpha 的平均值越高（更多像素被推到两端）', () => {
    const meanAlpha = (contrast: number): number => {
      const d = noiseTileData({ size: SIZE, seed: 4093, amount: 0.1, contrast })
      let s = 0
      for (let i = 3; i < d.length; i += 4) s += d[i]
      return s / (SIZE * SIZE)
    }
    expect(meanAlpha(0.8)).toBeGreaterThan(meanAlpha(0))
  })

  it('同一 seed 给同一张图', () => {
    expect(noiseTileData({ size: SIZE, seed: 4093, amount: 0.1 })).toEqual(data)
  })
})
