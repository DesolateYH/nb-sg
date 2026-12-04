import { describe, expect, it } from 'vitest'
import { EQUIPS } from '../shared/equip'
import type { EquipDef } from '../shared/equip'
import { equipCompareLine } from '../client/ui/equipCompare'

const label = (k: string): string => (
  ({ wuli: '武力', zhili: '智力', tizhi: '体质', minjie: '敏捷' } as Record<string, string>)[k] ?? k
)

describe('equipCompareLine — 变异硬化（负加成不被当成没有加成）', () => {
  it('空位穿上带负加成的装备时，负项照样列出，不说「没有加成」', () => {
    const cursed = { ...EQUIPS.tiejian!, bonus: { wuli: -2 } } as unknown as EquipDef
    expect(equipCompareLine(cursed, null, label)).not.toContain('没有加成')
  })
})
