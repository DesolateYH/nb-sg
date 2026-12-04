import { bandAreaFractions, bandShareText } from './mapScaleBandShare'

/**
 * 全屏地图右下角那一行「竹林 25% · 溪谷 … 」：四带各占全图面积的比例。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：四带的名字只说了「是什么」，没说「占多大」。
 * 口径与带名都来自 mapScaleBandShare（采样近似，不是解析面积）。
 *
 * 采样要扫 48×48 个格心，每次都算不划算：调用方在构造时算一次缓存，不要每帧调。
 */
export function worldBandShareLine(): string {
  return bandShareText(bandAreaFractions())
}
