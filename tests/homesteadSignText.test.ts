import { describe, expect, it } from 'vitest'
import { homesteadSignText, SIGN_NAME_MAX } from '../shared/homestead/signText'

describe('homesteadSignText 家园门牌字', () => {
  it('短名直接接上「的家园」', () => {
    expect(homesteadSignText('青云')).toBe('青云的家园')
  })

  it(`名字超过 ${SIGN_NAME_MAX} 个码点时截断后再接`, () => {
    expect(SIGN_NAME_MAX).toBe(6)
    expect(homesteadSignText('abcdefghij')).toBe('abcdef的家园')
  })

  it('控制符先净化，首尾空白修剪', () => {
    expect(homesteadSignText('\u0007青云\u0007')).toBe('青云的家园')
  })

  it('非字符串或净化后为空，回落为「无名的家园」', () => {
    expect(homesteadSignText('')).toBe('无名的家园')
    expect(homesteadSignText(undefined)).toBe('无名的家园')
    expect(homesteadSignText('   ')).toBe('无名的家园')
  })
})
