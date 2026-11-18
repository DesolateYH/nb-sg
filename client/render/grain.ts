import Phaser from 'phaser'
import { noiseTileData, type TileOpts } from './noise'

/**
 * 把噪声瓦片做成 Phaser 贴图，再铺满整块地面。
 *
 * 分成两层铺，因为一层做不到「远看有大块起伏、近看有细颗粒」：
 *   - 粗层：格点少、瓦片大，读作光斑与土色的深浅变化
 *   - 细层：格点多、瓦片小，读作草籽土粒那一级的颗粒
 * 一层的话调粗了近看是马赛克，调细了远看还是纯色。
 *
 * 铺法用 TileSprite：一次绘制调用就铺满整张 9600×9600 地面，而不是自己循环几百次
 * drawImage。铺完立刻烤进静态 RenderTexture（见 GameScene.bakeStatic），
 * 所以运行时开销是零。
 */

/** 粗层：一块 512 的瓦片上只有 8×8 个格点，读作大尺度的光斑 */
export const COARSE: TileOpts = {
  size: 512, seed: 20260824, base: 8, octaves: 3, amount: 0.075, contrast: 0.4,
}

/** 细层：一块 128 的瓦片上 16×16 起步叠 4 层，读作土粒 */
export const FINE: TileOpts = {
  size: 128, seed: 771031, base: 16, octaves: 4, amount: 0.055, contrast: 0.6,
}

/**
 * 建一张噪声贴图。已经存在就直接复用——重连或场景重启时不该重算，
 * 512² 那层要跑 26 万次 fbm，白算一遍是几十毫秒的卡顿。
 */
export function ensureNoiseTexture(
  scene: Phaser.Scene, key: string, o: TileOpts,
): void {
  if (scene.textures.exists(key)) return
  const tex = scene.textures.createCanvas(key, o.size, o.size)
  if (!tex) return
  const ctx = tex.getContext()
  const img = ctx.createImageData(o.size, o.size)
  img.data.set(noiseTileData(o))
  ctx.putImageData(img, 0, 0)
  tex.refresh()
}

/**
 * 铺一层颗粒，返回那个 TileSprite 供调用方烤进贴图后销毁。
 *
 * origin 取 (0,0) 且位置放在 (0,0)：地面贴图的左上角就是世界原点
 * （screenY(0) === 0），两者 1:1 对齐，不需要任何偏移。
 */
export function makeGrainLayer(
  scene: Phaser.Scene, w: number, h: number, key: string, o: TileOpts,
): Phaser.GameObjects.TileSprite {
  ensureNoiseTexture(scene, key, o)
  return scene.add.tileSprite(0, 0, w, h, key).setOrigin(0, 0)
}
