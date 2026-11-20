import { edgeArrow } from '../render/edgeArrow'

/**
 * 追踪目标的**边缘指引箭头**。`edgeArrow` 的语义包装：任务追踪 HUD 拿到的是
 * 「自己位置 + 目标位置 + 相机视野」，这里把它转成 edgeArrow 的参数，省得
 * 每处调用都记一遍字段顺序（view / tx / ty / sx / sy 很容易传反）。
 *
 * 纯函数（edgeArrow 本身是纯的），可在 node 单测。产物是屏幕局部坐标的箭头
 * 位置、朝向与距离文本；画法交给渲染层。
 *
 * 为什么需要：悬赏目标、下一座未踏勘驿站都在视野外时，玩家该往哪走全靠这颗
 * 箭头 —— 全屏地图要按 M 才看得到，而战斗中不可能一直开着地图。
 */
export interface QuestArrowView {
  x: number
  y: number
  w: number
  h: number
}

export function questArrowTo(
  view: QuestArrowView,
  selfX: number, selfY: number,
  targetX: number, targetY: number,
): ReturnType<typeof edgeArrow> {
  return edgeArrow({
    view,
    tx: targetX,
    ty: targetY,
    sx: selfX,
    sy: selfY,
  })
}
