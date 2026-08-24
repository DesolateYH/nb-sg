import Phaser from 'phaser'

/**
 * 摄像机后处理：暗角 + 调色。
 *
 * 为什么需要：在这之前整幅画面是**没有任何全局处理**的一堆填色图元。
 * 草地是一整片 0x466b34、砂地一整片 0x8a7a55，中间隔一条边界——放大看每个
 * 物件都做得很细，缩到一屏看却是「几块纯色拼在一起」。缺的不是细节，
 * 是把这些细节统到一起的那一层光学处理：
 *
 *   1. **暗角**让四角压暗，视线自然落到画面中心的角色上。没有它，一整屏
 *      同等亮度的地面到处都在抢注意力。
 *   2. **调色**给全场压一层暖调并提一点对比。程序化配色最容易掉进
 *      「每个色号单看都对、放一起偏灰」的坑，一层统一的色偏就能收住。
 *
 * **摄像机上不挂泛光。** 试过，结果是整幅图糊成一层雾。泛光的前提是画面里
 * 有真实的动态范围——暗底 + 几处高亮；而这是个大白天的俯视场景，地面本身
 * 就是中等偏亮的一大片，泛光会把它整片抬起来。要让发光的东西发光，得把
 * glow 挂在**那个物件**上（技能特效、弹丸、石灯的火），不是挂在摄像机上。
 *
 * **全部是 WebGL only。** Canvas 渲染器下 postFX 是 null，所以每一步都要
 * 判空——不判的话在没有 WebGL 的环境里直接报错，比没有效果糟得多。
 * 顺带一条基建教训：截图脚本原来带 --disable-gpu，Phaser 于是退回 Canvas，
 * 这一层在验收里**完全不生效**却看不出来，参数只能靠猜。已改成 SwiftShader。
 */

/**
 * 调色参数。抽成一个常量对象而不是散在调用里，是为了能单测「值在合法区间」——
 * 这几个数任何一个手滑（暗角强度给 2、饱和给 5）都会让画面直接不可用，
 * 而这种错误在截图里未必立刻分得清是「风格」还是「坏了」。
 */
export const GRADE = {
  /** 暗角半径，0..1。越小压得越狠。0.9 大约是「四角能感觉到、边中央无感」 */
  vignetteRadius: 0.9,
  /** 暗角强度。0.5 以上就成了从管子里看画面 */
  vignetteStrength: 0.3,
  /** 饱和度。程序化配色偏灰，提一点让绿更绿、砂更黄 */
  saturate: 0.16,
  /** 对比。抬一点让阴影更沉、受光面更跳 */
  contrast: 0.12,
  /** 暖调偏移。正数偏暖（黄红），负数偏冷 */
  warmth: 0.055,
} as const

/** 参数的合法区间。单测按这张表检查 GRADE，改坏了直接红 */
export const GRADE_LIMITS: Record<keyof typeof GRADE, readonly [number, number]> = {
  vignetteRadius: [0.3, 1],
  vignetteStrength: [0, 0.5],
  saturate: [-0.5, 0.5],
  contrast: [-0.5, 0.5],
  warmth: [-0.3, 0.3],
}

/**
 * 暖调的色彩矩阵。手写 4×5 而不是叠 Phaser 的 sepia / warm ——
 * 那两个预设都太重（sepia 直接把绿抽干），而这里只要一点点。
 *
 * 做法：红通道多拿一点自己、蓝通道少拿一点自己，绿不动。
 * k 是偏移量，0 时是恒等矩阵。
 */
export function warmMatrix(k: number): number[] {
  return [
    1 + k, 0, 0, 0, 0,
    0, 1, 0, 0, 0,
    0, 0, 1 - k, 0, 0,
    0, 0, 0, 1, 0,
  ]
}

/**
 * 装上后处理。**没有 WebGL 就静默跳过**，返回 false 让调用方知道。
 *
 * 顺序：调色 → 暗角。调色在最前，暗角处理的是已经定了调的图像；
 * 反过来的话四角会先被压暗、再被提对比，压暗那一圈就带上一道硬边。
 */
export function installGrade(cam: Phaser.Cameras.Scene2D.Camera): boolean {
  const fx = cam.postFX
  if (!fx) return false

  const cm = fx.addColorMatrix()
  cm.saturate(GRADE.saturate, true)
  cm.contrast(GRADE.contrast, true)
  // 暖调必须另开一次 ColorMatrix：Phaser 的 ColorMatrix 只有 set()（整体覆盖）
  // 而没有 multiply(matrix)，写进上面那条会把 saturate / contrast 冲掉
  const warm = fx.addColorMatrix()
  warm.set(warmMatrix(GRADE.warmth))

  fx.addVignette(0.5, 0.5, GRADE.vignetteRadius, GRADE.vignetteStrength)
  return true
}
