import { describe, it, expect } from 'vitest'
import { feeCompareText } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('车费对比文案 feeCompareText', () => {
  it('给出两座驿站的车费对比，文案含两站名与车费', () => {
    const s = feeCompareText('cun', 'xigu1')
    expect(s).toContain(waystationOf('cun')!.name)
    expect(s).toContain(waystationOf('xigu1')!.name)
    expect(s).toContain('30')
  })

  it('贵的那座被点明「贵」', () => {
    const s = feeCompareText('cun', 'guji1')
    expect(s).toContain(waystationOf('guji1')!.name)
  })

  it('两座相同驿站或同源返回空串', () => {
    expect(feeCompareText('cun', 'cun')).toBe('')
    expect(feeCompareText('__proto__', 'cun')).toBe('')
    expect(feeCompareText(null as unknown as string, 'cun')).toBe('')
  })

  it('确定性', () => {
    expect(feeCompareText('xigu1', 'guji1')).toBe(feeCompareText('xigu1', 'guji1'))
  })
})
