import { describe, it, expect } from 'vitest'
import { craftSourceHint } from '../shared/craft'

describe('craftSourceHint', () => {
  it('四样采集材料指向各自的产地带', () => {
    expect(craftSourceHint('zhusun')).toContain('竹林')
    expect(craftSourceHint('lugen')).toContain('溪谷')
    expect(craftSourceHint('canyu')).toContain('古迹')
    expect(craftSourceHint('chitiekuang')).toContain('乱石岗')
  })

  it('配方里的掉落材料指向掉它们的怪', () => {
    expect(craftSourceHint('dongwupi')).toContain('猕猴')
    expect(craftSourceHint('diaopi')).toContain('红貂')
  })

  it('非配方材料与原型链键返回空串，不抛错', () => {
    expect(craftSourceHint('wuzhu')).toBe('')
    expect(craftSourceHint('toString' as never)).toBe('')
  })
})
