import { describe, it, expect } from 'vitest'
import { volumeLabel } from '../client/ui/volumeLabel'

describe('volumeLabel：设置页音量读数', () => {
  it('0 显示为「静音」，和设置页说明「音量拉到 0 就完全静音」一致', () => {
    expect(volumeLabel(0)).toBe('静音')
  })

  it('正常音量显示百分比，四舍五入到整数', () => {
    expect(volumeLabel(0.9)).toBe('90%')
    expect(volumeLabel(1)).toBe('100%')
    expect(volumeLabel(0.555)).toBe('56%')
  })

  it('非有限数显示占位「—」，不显示 NaN%', () => {
    expect(volumeLabel(NaN)).toBe('—')
    expect(volumeLabel(Infinity)).toBe('—')
    expect(volumeLabel(undefined)).toBe('—')
  })
})
