import { describe, it, expect } from 'vitest'
import { petRosterSummary } from '../shared/petRoster'
import { newPetInstance, PET_IDS, type PetInstance } from '../shared/pet'

function pet(id: string, nick?: string): PetInstance {
  const p = newPetInstance('owner-1', id, 1, nick)
  if (!p) throw new Error(`bad test pet ${id}`)
  return p
}

describe('petRosterSummary 宠物总览', () => {
  it('没有宠物时全部为零，且提示暂无出战', () => {
    const s = petRosterSummary([])
    expect(s.total).toBe(0)
    expect(s.active).toBeNull()
    expect(s.lit).toBe(0)
    expect(s.text).toContain('暂无出战')
  })

  it('非数组输入按空列表处理', () => {
    expect(petRosterSummary(null).total).toBe(0)
    expect(petRosterSummary({ 0: pet('kun') }).total).toBe(0)
  })

  it('无效条目不计入总数，也不计入图鉴', () => {
    const s = petRosterSummary([null, 'kun', { id: 'nope' }, pet('kun')])
    expect(s.total).toBe(1)
    expect(s.lit).toBe(1)
  })

  it('同一物种养了多只，图鉴只点亮一次，总数照常计', () => {
    const s = petRosterSummary([pet('kun'), pet('kun'), pet('lingdie')])
    expect(s.total).toBe(3)
    expect(s.lit).toBe(2)
  })

  it('出战的是列表中第一只出战的宠物，显示其昵称', () => {
    const a = pet('kun', '小白')
    const b = { ...pet('lingdie', '小蓝'), active: true }
    const s = petRosterSummary([a, b])
    expect(s.active?.nick).toBe('小蓝')
    expect(s.text).toContain('小蓝')
  })

  it('没有出战的宠物时 active 为 null', () => {
    expect(petRosterSummary([pet('kun'), pet('lingdie')]).active).toBeNull()
  })

  it('文案写出总数与图鉴进度', () => {
    const s = petRosterSummary([pet('kun')])
    expect(s.text).toContain('1 只')
    expect(s.text).toContain(`1/${PET_IDS.length}`)
  })
})
