import { describe, expect, it } from 'vitest'
import { EQUIPS, PART_NAME } from '../shared/equip'
import { itemName } from '../shared/items'
import { equipCompareLine } from '../client/ui/equipCompare'

const label = (k: string): string => (
  ({ wuli: '武力', zhili: '智力', tizhi: '体质', minjie: '敏捷' } as Record<string, string>)[k] ?? k
)

const def = (id: keyof typeof EQUIPS) => EQUIPS[id]!

describe('equipCompareLine（背包里的装备 vs 身上同部位）', () => {
  it('同部位空着时只说穿上能得到什么', () => {
    expect(equipCompareLine(def('tiejian'), null, label))
      .toBe(`${PART_NAME.weapon}空着，穿上得 武力 +4`)
  })

  it('替换时列出每项属性的差值，带正负号', () => {
    expect(equipCompareLine(def('jingtiedao'), def('tiejian'), label))
      .toBe(`比身上的${itemName('tiejian')}：武力 +5`)
    expect(equipCompareLine(def('bujia'), def('pijia'), label))
      .toBe(`比身上的${itemName('pijia')}：体质 -8`)
  })

  it('候选有、身上没有的属性也要列出来，按候选的属性顺序排', () => {
    expect(equipCompareLine(def('huyufu'), def('yupei'), label))
      .toBe(`比身上的${itemName('yupei')}：敏捷 +1、体质 +4`)
  })

  it('身上有、候选没有的属性按负差值列出', () => {
    expect(equipCompareLine(def('tiejian'), def('taomuzhang'), label))
      .toBe(`比身上的${itemName('taomuzhang')}：武力 +4、智力 -4`)
  })

  it('加成完全相同时直接说相同，不列零差值', () => {
    expect(equipCompareLine(def('tiejian'), def('tiejian'), label))
      .toBe(`与身上的${itemName('tiejian')}加成相同`)
  })
})
