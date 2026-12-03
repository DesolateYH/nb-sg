import { describe, expect, it } from 'vitest'
import { KEY } from '../client/input/Keys'
import { TIPS } from '../client/ui/tipCatalog'
import { keyLabel } from '../client/ui/keyHints'
import { CAST, PANEL, TIP_LINE } from '../client/ui/hudLayout'

describe('小贴士表 TIPS', () => {
  it('条目 id 不重复、文案不为空', () => {
    const ids = TIPS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const t of TIPS) expect(t.text.trim().length).toBeGreaterThan(0)
  })

  it('按键写法从 KEY 现取，改键位时文案自动跟着变', () => {
    const map = TIPS.find((t) => t.id === 'map')
    expect(map?.text).toContain(keyLabel(KEY.map))
    const bag = TIPS.find((t) => t.id === 'bag')
    expect(bag?.text).toContain(keyLabel(KEY.bag))
  })

  it('不印原始键码（如 KeyM / Digit1），只印玩家看到的字母或数字', () => {
    for (const t of TIPS) expect(t.text).not.toMatch(/Key[A-Z]|Digit\d/)
  })

  it('文案不超过 28 个字符，免得撑宽左上那一行', () => {
    for (const t of TIPS) expect(t.text.length).toBeLessThanOrEqual(28)
  })
})

describe('小贴士行的位置', () => {
  it('摆在面板与蓄气条之下，蓄气时两行不叠字', () => {
    expect(TIP_LINE.x).toBe(PANEL.x + 12)
    expect(TIP_LINE.y).toBeGreaterThanOrEqual(CAST.y + CAST.h)
  })
})
