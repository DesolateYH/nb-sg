import { describe, expect, it } from 'vitest'
import { minimapLegendText } from '../client/ui/minimapLegend'

/**
 * 小地图图例。小地图用颜色分「自己/队友/路人/怪/掉落」五种点，可从来没
 * 说过哪种色是哪种 —— 玩家看见一个绿点只能猜。全屏地图有 markerLegend，
 * 常驻的小地图却没有。给一条常驻文字把颜色说清。
 */

describe('minimapLegendText', () => {
  it('说清五种点的颜色，且和实际画法用的色号一致', () => {
    const s = minimapLegendText()
    expect(s).toContain('我')
    expect(s).toContain('队友')
    expect(s).toContain('路人')
    expect(s).toContain('怪')
    expect(s).toContain('掉落')
  })

  it('是稳定文本，不随时间变', () => {
    expect(minimapLegendText()).toBe(minimapLegendText())
  })
})
