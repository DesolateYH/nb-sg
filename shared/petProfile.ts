/**
 * 宠物资料卡：把一只宠物实例拆成「标签 / 值」行，给面板逐行渲染。
 *
 * 所有数值都从实例现算（形态、血上限、升级所需经验），不另存。
 * 五行中文标签与稀有度星数为 **demo 自创呈现**。纯函数，不进协议、不进存档。
 * 计划调用方：宠物面板的资料页（尚未接线）。
 */
import {
  PET_MAX_LEVEL,
  PET_SPECIES,
  petExpToNext,
  petFormOf,
  petMaxHp,
  petOf,
} from './pet'
import type { PetElement, PetInstance } from './pet'

/** 五行中文标签。demo 自创呈现 */
export const PET_ELEMENT_LABEL: Readonly<Record<PetElement, string>> = Object.freeze({
  shui: '水',
  mu: '木',
  bing: '冰',
  jin: '金',
  huo: '火',
  tu: '土',
})

export interface PetProfileRow {
  readonly label: string
  readonly value: string
}

export function petProfileRows(pet: PetInstance | null | undefined): PetProfileRow[] {
  if (!pet) return []
  const species = petOf(pet.id)
  const form = petFormOf(pet)
  if (!species || form === 'unknown') return []
  const formName = PET_SPECIES[form].name
  const maxLv = PET_MAX_LEVEL
  const expValue = pet.level >= maxLv ? '已满级' : `${pet.exp}/${petExpToNext(pet)}`
  return [
    { label: '名称', value: species.name },
    { label: '昵称', value: pet.nick },
    { label: '五行', value: PET_ELEMENT_LABEL[species.element] },
    { label: '稀有度', value: '★'.repeat(species.rarity) },
    { label: '形态', value: formName },
    { label: '等级', value: `${pet.level}/${maxLv}` },
    { label: '经验', value: expValue },
    { label: '血量', value: `${pet.hp}/${petMaxHp(pet)}` },
    { label: '出战', value: pet.active ? '出战中' : '休息中' },
  ]
}
