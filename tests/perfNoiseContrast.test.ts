import { describe, it, expect, vi, afterEach } from 'vitest'
import { noiseTileData, fbm } from '../client/render/noise'

/**
 * 性能：contrast=0 时 noiseTileData 里 `Math.pow(abs(d), 1)` 是恒等映射，
 * 却对噪声瓦片的每个像素（size² 次）都真的调一次 pow。
 * 用 spy 数 Math.pow 的调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('noiseTileData 跳过恒等 pow', () => {
  it('contrast=0 时一次 pow 都不做，产物与 contrast 缺省路径同形状', () => {
    const spy = vi.spyOn(Math, 'pow')
    const data = noiseTileData({ size: 4, seed: 7, contrast: 0 })
    expect(spy).not.toHaveBeenCalled()
    expect(data).toHaveLength(4 * 4 * 4)
  })

  it('contrast>0 时仍逐像素调用 pow（早退不能吃掉正常路径）', () => {
    const spy = vi.spyOn(Math, 'pow')
    noiseTileData({ size: 4, seed: 7, contrast: 0.5 })
    expect(spy).toHaveBeenCalledTimes(16)
  })

  it('contrast=0 的产物逐字节等于手写的恒等公式（行为逐位不变）', () => {
    const size = 8
    const seed = 3
    const amount = 0.09
    const got = noiseTileData({ size, seed, contrast: 0 })
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const n = fbm(px / size, py / size, seed, 4, 4)
        const d = (n - 0.5) * 2
        const i = (py * size + px) * 4
        expect(got[i]).toBe(d > 0 ? 255 : 0)
        expect(got[i + 3]).toBe(Math.round(Math.abs(d) * amount * 255))
      }
    }
  })
})
