import { describe, it, expect } from 'vitest'
import { petProfileRows, PET_ELEMENT_LABEL } from '../shared/petProfile'
import {
  newPetInstance,
  petExpToNext,
  petMaxHp,
  PET_MAX_LEVEL,
  PET_SPECIES,
  type PetInstance,
} from '../shared/pet'

function pet(id: string, level: number): PetInstance {
  const p = newPetInstance('owner-1', id, level)
  if (!p) throw new Error(`bad test pet ${id}`)
  return p
}

function valueOf(rows: { label: string; value: string }[], label: string): string | undefined {
  return rows.find((r) => r.label === label)?.value
}

describe('petProfileRows 宠物资料卡', () => {
  it('非法实例返回空数组', () => {
    expect(petProfileRows(null)).toEqual([])
    expect(petProfileRows(undefined)).toEqual([])
    expect(petProfileRows({ ...pet('kun', 1), id: 'nope' as never })).toEqual([])
  })

  it('标签顺序固定，且不重复', () => {
    const labels = petProfileRows(pet('kun', 1)).map((r) => r.label)
    expect(labels).toEqual(['名称', '昵称', '五行', '稀有度', '形态', '等级', '经验', '血量', '出战'])
  })

  it('五行显示为中文标签，与 PET_ELEMENT_LABEL 一致', () => {
    const rows = petProfileRows(pet('kun', 1))
    expect(valueOf(rows, '五行')).toBe(PET_ELEMENT_LABEL[PET_SPECIES.kun.element])
  })

  it('稀有度按星数显示，星数等于稀有度', () => {
    const rows = petProfileRows(pet('kun', 1))
    expect(valueOf(rows, '稀有度')).toBe('★'.repeat(PET_SPECIES.kun.rarity))
  })

  it('经验与血量显示当前值与上限', () => {
    const p = pet('kun', 5)
    const rows = petProfileRows(p)
    expect(valueOf(rows, '经验')).toBe(`${p.exp}/${petExpToNext(p)}`)
    expect(valueOf(rows, '血量')).toBe(`${p.hp}/${petMaxHp(p)}`)
  })

  it('满级时经验一行显示已满级', () => {
    const rows = petProfileRows(pet('kun', PET_MAX_LEVEL))
    expect(valueOf(rows, '经验')).toBe('已满级')
    expect(valueOf(rows, '等级')).toBe(`${PET_MAX_LEVEL}/${PET_MAX_LEVEL}`)
  })

  it('出战状态随实例切换', () => {
    expect(valueOf(petProfileRows(pet('kun', 1)), '出战')).toBe('休息中')
    expect(valueOf(petProfileRows({ ...pet('kun', 1), active: true }), '出战')).toBe('出战中')
  })

  it('昵称原样显示，缺省时就是灵兽名', () => {
    const p = pet('kun', 1)
    expect(valueOf(petProfileRows({ ...p, nick: '小白' }), '昵称')).toBe('小白')
    expect(valueOf(petProfileRows(p), '昵称')).toBe(PET_SPECIES.kun.name)
  })

  it('形态显示当前形态的名字，进化后跟着变', () => {
    const lingdie = pet('lingdie', 1)
    const evolvedAt = PET_SPECIES.lingdie.evolveAt
    const evolved = pet('lingdie', evolvedAt)
    const before = valueOf(petProfileRows(lingdie), '形态')
    const after = valueOf(petProfileRows(evolved), '形态')
    expect(before).toBe(PET_SPECIES.lingdie.name)
    expect(after).not.toBe(before)
  })
})
