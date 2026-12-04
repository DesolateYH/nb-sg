/**
 * 出战阵容五行覆盖的一行文案，如「克制覆盖：火、土；缺口：水、木、金」。
 *
 * 覆盖与缺口由 shared/petRosterCoverage 给出，本模块只负责把属性名译成中文。
 * 五行链上每只灵兽都必然克住一个属性，所以「覆盖为空」等价于「没有有效灵兽」。
 * 计划调用方：出战选择面板的阵容提示行（尚未接线）。纯函数，不进协议、不进存档。
 */
import { petRosterCoverage } from './petRosterCoverage'
import { PET_ELEMENT_LABEL } from './petProfile'

export function petRosterCoverageText(pets: unknown): string {
  const cov = petRosterCoverage(pets)
  if (cov.covers.length === 0) return '尚无出战灵兽'
  const covers = cov.gaps.length === 0
    ? '全部五行'
    : cov.covers.map((el) => PET_ELEMENT_LABEL[el]).join('、')
  const gaps = cov.gaps.length === 0
    ? '无'
    : cov.gaps.map((el) => PET_ELEMENT_LABEL[el]).join('、')
  return `克制覆盖：${covers}；缺口：${gaps}`
}
