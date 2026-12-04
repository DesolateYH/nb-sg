import { describe, it, expect } from 'vitest'
import { miniBandLine } from '../client/ui/minimapOverlay'
import { bandNameText, bandGapText } from '../client/ui/mapScaleBand'
import { CENTER_X, CENTER_Y } from '../shared/constants'

describe('小地图底下「位于哪一带 · 离下一带多远」一行', () => {
  it('内带（中心村附近）：先说所在带，再说离外一带的步数，中间用 · 相连', () => {
    const line = miniBandLine(CENTER_X, CENTER_Y)
    expect(line).toBe(`${bandNameText(CENTER_X, CENTER_Y)} · ${bandGapText(CENTER_X, CENTER_Y)}`)
    expect(line).toContain('步')
  })

  it('最外一带（乱石岗之外没有下一带）：只说所在带，不拼空的距离', () => {
    const x = 0
    const y = 0
    expect(bandGapText(x, y)).toBe('')
    expect(miniBandLine(x, y)).toBe(bandNameText(x, y))
    expect(miniBandLine(x, y)).not.toContain(' · ')
  })

  it('非有限坐标返回空串', () => {
    expect(miniBandLine(NaN, 10)).toBe('')
  })
})
