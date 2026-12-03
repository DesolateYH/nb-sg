import { describe, it, expect } from 'vitest'
import { scaleBar } from '../shared/world/worldMapOverlay'

// 契约：比例尺不超过 120px。没有任何整档距离能满足时，宁可不画（null），
// 也不能画一条超宽的线。
const vp = (span: number) => ({ wx0: 0, wy0: 0, span } as never)

describe('比例尺永不超过 120px 的上限', () => {
  it('span 960 在 1280px 宽时，100 单位约 133px 超限，必须返回 null', () => {
    const bar = scaleBar(vp(960), 1280)
    expect(bar === null || bar.px <= 120).toBe(true)
    expect(bar).toBeNull()
  })

  it('能放下的情形照常给出不超过 120px 的整档', () => {
    const bar = scaleBar(vp(960), 800)
    expect(bar).not.toBeNull()
    expect(bar!.px).toBeLessThanOrEqual(120)
  })
})
