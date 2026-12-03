import { describe, it, expect } from 'vitest'
import { comboAdviceText } from '../shared/companion/comboAdvice'

describe('连击提示的连数与倍率口径一致：非有限连数按 0 显示', () => {
  it('Infinity 连数显示为 0 连（倍率 1.00 也是按 0 算的）', () => {
    const text = comboAdviceText(Infinity)
    expect(text).not.toMatch(/Infinity/)
    expect(text).toBe('0 连 · 1.00 倍')
  })

  it('NaN 连数同样显示为 0 连', () => {
    expect(comboAdviceText(NaN)).toBe('0 连 · 1.00 倍')
  })

  it('合法连数照常显示（守门不改正常值）', () => {
    expect(comboAdviceText(3)).toMatch(/^3 连 · /)
  })
})
