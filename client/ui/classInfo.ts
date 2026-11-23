import { CLASSES, isClassId } from '../../shared/classes'

/**
 * 职业名。**纯函数**：房间快照里可能有比本地客户端更新的职业 id（滚动发布），
 * 裸读 `CLASSES[id].name` 会把组队页打白；不认识的退化成占位文字。
 */
export function classNameOf(cls: unknown): string {
  return isClassId(cls) ? CLASSES[cls].name : '未知职业'
}
