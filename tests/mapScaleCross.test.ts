import { describe, expect, it } from 'vitest'
import { CLASSES } from '../shared/classes'
import { crossMapText } from '../client/ui/mapScaleCross'

describe('crossMapText — 横穿全图要多少秒', () => {
  it('默认按剑侍步速 220 算，9600 / 220 向上取整为 44 秒', () => {
    expect(CLASSES.jianshi.speed).toBe(220)
    expect(crossMapText()).toBe('横穿全图约 44 秒')
  })

  it('步速翻倍时时间减半，向上取整', () => {
    expect(crossMapText(440)).toBe('横穿全图约 22 秒')
    expect(crossMapText(400)).toBe('横穿全图约 24 秒')
  })

  it('零速、负速与非有限步速返回空串，不画出 Infinity 秒', () => {
    expect(crossMapText(0)).toBe('')
    expect(crossMapText(-220)).toBe('')
    expect(crossMapText(NaN)).toBe('')
    expect(crossMapText(Infinity)).toBe('')
  })
})
