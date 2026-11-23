import { describe, expect, it } from 'vitest'
import { touchLabelAbbrev } from '../client/ui/touchLabels'

describe('touchLabelAbbrev — 窄屏触屏按钮缩写', () => {
  it('短标签原样保留', () => {
    expect(touchLabelAbbrev('攻', 3)).toBe('攻')
    expect(touchLabelAbbrev('药', 3)).toBe('药')
  })

  it('超长标签按上限截断并加省略号', () => {
    expect(touchLabelAbbrev('金创药', 2)).toBe('金…')
    expect(touchLabelAbbrev('回城符', 2)).toBe('回…')
  })

  it('上限小于 2 时只取一字的省略号都不加，返回单字', () => {
    expect(touchLabelAbbrev('金创药', 1)).toBe('金')
  })

  it('空 / 坏输入返回空串', () => {
    expect(touchLabelAbbrev('', 3)).toBe('')
    expect(touchLabelAbbrev(null as unknown as string, 3)).toBe('')
  })
})
