import { describe, it, expect } from 'vitest'
import { routeFee } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('沿路车费合计 routeFee', () => {
  it('单座路径车费为 0（目的地是自己）', () => {
    expect(routeFee(['cun'])).toBe(0)
  })

  it('多座路径 = 各目的地车费之和', () => {
    // 车费按目的地档：cun 0, xigu1 30, guji1 60
    expect(routeFee(['cun', 'xigu1', 'guji1'])).toBe(90)
  })

  it('空路径 / 非数组返回 0', () => {
    expect(routeFee([])).toBe(0)
    expect(routeFee(null as unknown as string[])).toBe(0)
  })

  it('未知 id 跳过，不产生 NaN', () => {
    expect(routeFee(['cun', 'nope', 'xigu1', '__proto__'])).toBe(30)
  })

  it('中心村免费，不含在合计里', () => {
    expect(routeFee(['cun', 'cun', 'cun'])).toBe(0)
  })
})
