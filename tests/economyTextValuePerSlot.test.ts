import { describe, it, expect } from 'vitest'
import * as et from '../shared/economyText'

describe('economyText.valuePerSlot', () => {
  it('returns the buyback price per item as a "worth keeping" number', () => {
    // 回收价即每件价值；货郎不收的（货币/造物）与未知 id 返回 0
    expect(et.valuePerSlot('diaopi')).toBe(40)
    expect(et.valuePerSlot('zhusun')).toBe(10)
    expect(et.valuePerSlot('wuzhu')).toBe(0)
    expect(et.valuePerSlot('chitiezhongjian')).toBe(0) // 造物货郎不收
  })

  it('returns 0 for prototype keys and non-string ids', () => {
    expect(et.valuePerSlot('toString' as never)).toBe(0)
    expect(et.valuePerSlot(undefined as never)).toBe(0)
  })
})
