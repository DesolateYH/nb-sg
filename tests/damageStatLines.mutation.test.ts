import { describe, expect, it } from 'vitest'
import type { Stats } from '../shared/stats'
import { damageStatLines } from '../client/ui/damageStats'

describe('damageStatLines — 变异硬化（精英是击杀子集、非对象守门）', () => {
  it('精英数超过击杀数时钳到击杀数（精英是击杀的子集）', () => {
    const s = { kills: 3, elites: 7, deaths: 0 } as unknown as Stats
    expect(damageStatLines(s)[1]!.value).toBe('3')
  })

  it('字符串等非对象输入返回空数组，不当成统计对象读出三行 0', () => {
    expect(damageStatLines('kills' as unknown as Stats)).toEqual([])
  })
})
