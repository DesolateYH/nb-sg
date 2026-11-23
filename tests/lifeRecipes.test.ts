import { describe, it, expect } from 'vitest'
import {
  PROCESS_RECIPES, isProcessId, recipeById, recipeForOutput,
  recipesUsing, processCountOf, stationName,
} from '../shared/lifeRecipes'
import type { ItemId } from '../shared/types'

const IDS = PROCESS_RECIPES.map((r) => r.id)

describe('加工配方图', () => {
  it('六张方子，id 与产物都唯一，门槛是整数', () => {
    expect(PROCESS_RECIPES).toHaveLength(6)
    expect(new Set(IDS).size).toBe(6)
    expect(new Set(PROCESS_RECIPES.map((r) => r.output.itemId)).size).toBe(6)
    for (const r of PROCESS_RECIPES) {
      expect(Number.isSafeInteger(r.level)).toBe(true)
      expect(r.inputs.length).toBeGreaterThan(0)
      expect(r.output.count).toBeGreaterThan(0)
    }
  })

  it('按 id / 产物查方子；原型链键与非字符串查不到', () => {
    expect(recipeById('p_zhusi')?.output.itemId).toBe('zhusi')
    expect(recipeForOutput('zhusi')?.id).toBe('p_zhusi')
    expect(recipeForOutput('zhusun')).toBe(null) // 原料不是加工产物
    for (const bad of ['toString', '__proto__', 'nope', '', null, 42] as any[]) {
      expect(isProcessId(bad)).toBe(false)
      expect(recipeById(bad)).toBe(null)
      expect(recipeForOutput(bad)).toBe(null)
    }
  })

  it('反查谁吃这种原料：芦膏进回春散，竹笋进竹丝；产物查不到上游', () => {
    expect(recipesUsing('lugao').map((r) => r.id)).toEqual(['p_huichunsan'])
    expect(recipesUsing('zhusun').map((r) => r.id)).toEqual(['p_zhusi'])
    expect(recipesUsing('yufu')).toEqual([])
    for (const bad of ['toString', 42, null, ''] as any[]) expect(recipesUsing(bad)).toEqual([])
  })

  it('没有方子吃自己的产物（无自环），所有输入都是已知 id', () => {
    const known = new Set<string>([
      'zhusun', 'lugen', 'canyu', 'chitiekuang',
      ...PROCESS_RECIPES.map((r) => r.output.itemId),
    ])
    for (const r of PROCESS_RECIPES) {
      expect(r.inputs.some((i) => i.itemId === r.output.itemId)).toBe(false)
      for (const i of r.inputs) expect(known.has(i.itemId as string)).toBe(true)
    }
  })

  it('加工次数决定成品件数；坏次数按 0', () => {
    const r = recipeById('p_zhusi')!
    expect(processCountOf(r, 1)).toBe(1)
    expect(processCountOf(r, 5)).toBe(5)
    expect(processCountOf(r, 0)).toBe(0)
    for (const bad of [NaN, -1, 1.5, '5', null, undefined, Infinity] as any[]) {
      expect(processCountOf(r, bad)).toBe(0)
    }
    expect(processCountOf(null, 3)).toBe(0)
  })

  it('工位名：烹饪/雕刻/锻造，未知为空', () => {
    expect(stationName('cook')).toBe('烹饪')
    expect(stationName('carve')).toBe('雕刻')
    expect(stationName('forge')).toBe('锻造')
    for (const bad of ['toString', 'nope', null, 42] as any[]) expect(stationName(bad)).toBe('')
  })

  it('链的两头接得上：回春散吃芦膏+竹丝，玉符吃玉粉+铁锭', () => {
    expect(recipeById('p_huichunsan')?.inputs.map((i) => i.itemId).sort())
      .toEqual(['lugao', 'zhusi'].sort() as ItemId[])
    expect(recipeById('p_yufu')?.inputs.map((i) => i.itemId).sort())
      .toEqual(['tieding', 'yufen'].sort() as ItemId[])
  })
})
