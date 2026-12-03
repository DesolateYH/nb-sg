import { describe, it, expect } from 'vitest'
import { loadView, type LoadStage } from '../client/ui/loadProgress'

describe('loadView 遇到表里没有的阶段名不得返回残缺视图', () => {
  it.each(['toString', 'constructor', '__proto__', 'nope'])(
    '阶段 %s 退化为 idle（百分比为数字、done 为 false）',
    (bad) => {
      const v = loadView(bad as LoadStage)
      expect(typeof v.percent).toBe('number')
      expect(Number.isFinite(v.percent)).toBe(true)
      expect(v.done).toBe(false)
      expect(v).toEqual(loadView('idle'))
    },
  )

  it('合法阶段照常返回（守门不改正常值）', () => {
    expect(loadView('baking').percent).toBe(55)
    expect(loadView('worldReady')).toEqual({ percent: 100, label: '一切就绪', done: true })
  })
})
