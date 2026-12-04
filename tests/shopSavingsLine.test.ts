import { describe, expect, it } from 'vitest'
import { STOCK } from '../shared/npc'
import { shopSavingsLine } from '../client/ui/shopSavingsLine'

const maxPrice = Math.max(...Object.values(STOCK).filter((p): p is number => typeof p === 'number'))

describe('shopSavingsLine 货郎商店页「攒钱目标」一行', () => {
  it('手上钱不够买货郎的货：说出下一件要攒的东西与还差多少分钟，并标明是估算', () => {
    const line = shopSavingsLine(0)
    expect(line.startsWith('下一件想买：')).toBe(true)
    expect(line).toMatch(/还差约 \d+ 分钟/)
    expect(line).toContain('按每小时打')
    expect(line).toContain('只竹叶青估算')
  })

  it('钱已经够买货郎的每一件：没有可攒的目标，不画这一行', () => {
    expect(shopSavingsLine(maxPrice)).toBe('')
    expect(shopSavingsLine(maxPrice * 10)).toBe('')
  })

  it('五铢不是非负安全整数（负数、小数、NaN、字符串）：不画这一行，永不抛错', () => {
    expect(shopSavingsLine(-1)).toBe('')
    expect(shopSavingsLine(1.5)).toBe('')
    expect(shopSavingsLine(Number.NaN)).toBe('')
    expect(shopSavingsLine('12' as unknown as number)).toBe('')
  })
})
