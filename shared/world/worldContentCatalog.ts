/**
 * 世界内容总目录 —— 由 .self-iteration/gen-world-catalog.mjs 从
 * .self-iteration/consumer-audit.md 的 shared/world/ 孤儿清单生成，请勿手改。
 *
 * 这批 552 个模块原本各写各的、没有任何生产消费者。本文件把它们
 * 全部静态汇聚成一张表，供 client/ui/worldAlmanac.ts 现算世界地图/驿站页文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 展示文案全部从模块自身的静态表派生或 demo 自创，不进协议、不进存档。
 */
import { describeModule, type WorldContentEntry } from './worldContentDescribe'
export type { WorldContentEntry } from './worldContentDescribe'

import * as m0001 from './archipelago'
import * as m0002 from './boundaryGuardsAudit'
import * as m0003 from './caravanTale'
import * as m0004 from './codexQuote'
import * as m0005 from './colorLore'
import * as m0006 from './eliteHuntLog'
import * as m0007 from './explorationBadge'
import * as m0008 from './explorationJournal'
import * as m0009 from './explorerRank'
import * as m0010 from './factionLore'
import * as m0011 from './factionTerritoryAudit'
import * as m0012 from './fieldNote'
import * as m0013 from './firstRide'
import * as m0014 from './fogReveal'
import * as m0015 from './gateCoherence'
import * as m0016 from './gatherLore'
import * as m0017 from './letter'
import * as m0018 from './luckyCoin'
import * as m0019 from './mapAnnotation'
import * as m0020 from './mountainRangesAudit'
import * as m0021 from './mountainRangesView'
import * as m0022 from './nightTalk'
import * as m0023 from './npcAffinity'
import * as m0024 from './npcDialogue'
import * as m0025 from './npcGift'
import * as m0026 from './npcRelationship'
import * as m0027 from './npcRumor'
import * as m0028 from './npcSchedule'
import * as m0029 from './npcSecret'
import * as m0030 from './photoSpot'
import * as m0031 from './provinceBoundarySemantics'
import * as m0032 from './provinceQuests'
import * as m0033 from './recallStory'
import * as m0034 from './regionAmbient'
import * as m0035 from './regionDialect'
import * as m0036 from './regionEcho'
import * as m0037 from './regionHazard'
import * as m0038 from './regionMyth'
import * as m0039 from './regionReveal'
import * as m0040 from './riddle'
import * as m0041 from './skyEvent'
import * as m0042 from './steleInscription'
import * as m0043 from './treasureHunt'
import * as m0044 from './treasureMap'
import * as m0045 from './waystationNetwork'
import * as m0046 from './weatherGreeting'
import * as m0047 from './worldBosses'
import * as m0048 from './worldChronicle'
import * as m0049 from './worldCrossAudit'
import * as m0050 from './worldGridConsistency'
import * as m0051 from './worldMapOverlay'
import * as m0052 from './worldWeatherAudit'
import * as m0053 from './wuxia/ volcanoCaption'
import * as m0054 from './wuxia/ volcanoCompass'
import * as m0055 from './wuxia/ volcanoCycle'
import * as m0056 from './wuxia/ volcanoIndex'
import * as m0057 from './wuxia/ volcanoTier'
import * as m0058 from './wuxia/ancientGateCaption'
import * as m0059 from './wuxia/ancientGateCompass'
import * as m0060 from './wuxia/ancientGateCycle'
import * as m0061 from './wuxia/ancientGateIndex'
import * as m0062 from './wuxia/ancientGateTier'
import * as m0063 from './wuxia/bambooPassCaption'
import * as m0064 from './wuxia/bambooPassCompass'
import * as m0065 from './wuxia/bambooPassCycle'
import * as m0066 from './wuxia/bambooPassIndex'
import * as m0067 from './wuxia/bambooPassTier'
import * as m0068 from './wuxia/bambooSeaCaption'
import * as m0069 from './wuxia/bambooSeaCompass'
import * as m0070 from './wuxia/bambooSeaCycle'
import * as m0071 from './wuxia/bambooSeaIndex'
import * as m0072 from './wuxia/bambooSeaTier'
import * as m0073 from './wuxia/beaconCaption'
import * as m0074 from './wuxia/beaconCompass'
import * as m0075 from './wuxia/beaconCycle'
import * as m0076 from './wuxia/beaconIndex'
import * as m0077 from './wuxia/beaconTier'
import * as m0078 from './wuxia/borderNodeCaption'
import * as m0079 from './wuxia/borderNodeCompass'
import * as m0080 from './wuxia/borderNodeCycle'
import * as m0081 from './wuxia/borderNodeIndex'
import * as m0082 from './wuxia/borderNodeTier'
import * as m0083 from './wuxia/capitalCaption'
import * as m0084 from './wuxia/capitalCompass'
import * as m0085 from './wuxia/capitalCycle'
import * as m0086 from './wuxia/capitalIndex'
import * as m0087 from './wuxia/capitalTier'
import * as m0088 from './wuxia/caravanStopCaption'
import * as m0089 from './wuxia/caravanStopCompass'
import * as m0090 from './wuxia/caravanStopCycle'
import * as m0091 from './wuxia/caravanStopIndex'
import * as m0092 from './wuxia/caravanStopTier'
import * as m0093 from './wuxia/coastMarkCaption'
import * as m0094 from './wuxia/coastMarkCompass'
import * as m0095 from './wuxia/coastMarkCycle'
import * as m0096 from './wuxia/coastMarkIndex'
import * as m0097 from './wuxia/coastMarkTier'
import * as m0098 from './wuxia/coastRoadCaption'
import * as m0099 from './wuxia/coastRoadCompass'
import * as m0100 from './wuxia/coastRoadCycle'
import * as m0101 from './wuxia/coastRoadIndex'
import * as m0102 from './wuxia/coastRoadTier'
import * as m0103 from './wuxia/desertOasisCaption'
import * as m0104 from './wuxia/desertOasisCompass'
import * as m0105 from './wuxia/desertOasisCycle'
import * as m0106 from './wuxia/desertOasisIndex'
import * as m0107 from './wuxia/desertOasisTier'
import * as m0108 from './wuxia/discoveryCaption'
import * as m0109 from './wuxia/discoveryCompass'
import * as m0110 from './wuxia/discoveryCycle'
import * as m0111 from './wuxia/discoveryIndex'
import * as m0112 from './wuxia/discoveryTier'
import * as m0113 from './wuxia/exploreSiteCaption'
import * as m0114 from './wuxia/exploreSiteCompass'
import * as m0115 from './wuxia/exploreSiteCycle'
import * as m0116 from './wuxia/exploreSiteIndex'
import * as m0117 from './wuxia/exploreSiteTier'
import * as m0118 from './wuxia/ferryDistanceCaption'
import * as m0119 from './wuxia/ferryDistanceCompass'
import * as m0120 from './wuxia/ferryDistanceCycle'
import * as m0121 from './wuxia/ferryDistanceIndex'
import * as m0122 from './wuxia/ferryDistanceTier'
import * as m0123 from './wuxia/ferryFareCaption'
import * as m0124 from './wuxia/ferryFareCompass'
import * as m0125 from './wuxia/ferryFareCycle'
import * as m0126 from './wuxia/ferryFareIndex'
import * as m0127 from './wuxia/ferryFareTier'
import * as m0128 from './wuxia/ferryPortCaption'
import * as m0129 from './wuxia/ferryPortCompass'
import * as m0130 from './wuxia/ferryPortCycle'
import * as m0131 from './wuxia/ferryPortIndex'
import * as m0132 from './wuxia/ferryPortTier'
import * as m0133 from './wuxia/ferryTideCaption'
import * as m0134 from './wuxia/ferryTideCompass'
import * as m0135 from './wuxia/ferryTideCycle'
import * as m0136 from './wuxia/ferryTideIndex'
import * as m0137 from './wuxia/ferryTideTier'
import * as m0138 from './wuxia/frontierTownCaption'
import * as m0139 from './wuxia/frontierTownCompass'
import * as m0140 from './wuxia/frontierTownCycle'
import * as m0141 from './wuxia/frontierTownIndex'
import * as m0142 from './wuxia/frontierTownTier'
import * as m0143 from './wuxia/frostFieldCaption'
import * as m0144 from './wuxia/frostFieldCompass'
import * as m0145 from './wuxia/frostFieldCycle'
import * as m0146 from './wuxia/frostFieldIndex'
import * as m0147 from './wuxia/frostFieldTier'
import * as m0148 from './wuxia/gatewayCaption'
import * as m0149 from './wuxia/gatewayCompass'
import * as m0150 from './wuxia/gatewayCycle'
import * as m0151 from './wuxia/gatewayIndex'
import * as m0152 from './wuxia/gatewayTier'
import * as m0153 from './wuxia/granaryCaption'
import * as m0154 from './wuxia/granaryCompass'
import * as m0155 from './wuxia/granaryCycle'
import * as m0156 from './wuxia/granaryIndex'
import * as m0157 from './wuxia/granaryTier'
import * as m0158 from './wuxia/guildHallCaption'
import * as m0159 from './wuxia/guildHallCompass'
import * as m0160 from './wuxia/guildHallCycle'
import * as m0161 from './wuxia/guildHallIndex'
import * as m0162 from './wuxia/guildHallTier'
import * as m0163 from './wuxia/harborCaption'
import * as m0164 from './wuxia/harborCompass'
import * as m0165 from './wuxia/harborCycle'
import * as m0166 from './wuxia/harborIndex'
import * as m0167 from './wuxia/harborTier'
import * as m0168 from './wuxia/highlandCaption'
import * as m0169 from './wuxia/highlandCompass'
import * as m0170 from './wuxia/highlandCycle'
import * as m0171 from './wuxia/highlandIndex'
import * as m0172 from './wuxia/highlandTier'
import * as m0173 from './wuxia/innCaption'
import * as m0174 from './wuxia/innCompass'
import * as m0175 from './wuxia/innCycle'
import * as m0176 from './wuxia/innIndex'
import * as m0177 from './wuxia/innTier'
import * as m0178 from './wuxia/ironMineCaption'
import * as m0179 from './wuxia/ironMineCompass'
import * as m0180 from './wuxia/ironMineCycle'
import * as m0181 from './wuxia/ironMineIndex'
import * as m0182 from './wuxia/ironMineTier'
import * as m0183 from './wuxia/islandHopCaption'
import * as m0184 from './wuxia/islandHopCompass'
import * as m0185 from './wuxia/islandHopCycle'
import * as m0186 from './wuxia/islandHopIndex'
import * as m0187 from './wuxia/islandHopTier'
import * as m0188 from './wuxia/jadeSpringCaption'
import * as m0189 from './wuxia/jadeSpringCompass'
import * as m0190 from './wuxia/jadeSpringCycle'
import * as m0191 from './wuxia/jadeSpringIndex'
import * as m0192 from './wuxia/jadeSpringTier'
import * as m0193 from './wuxia/lakeCaption'
import * as m0194 from './wuxia/lakeCompass'
import * as m0195 from './wuxia/lakeCycle'
import * as m0196 from './wuxia/lakeIndex'
import * as m0197 from './wuxia/lakeTier'
import * as m0198 from './wuxia/landmarkAngleCaption'
import * as m0199 from './wuxia/landmarkAngleCompass'
import * as m0200 from './wuxia/landmarkAngleCycle'
import * as m0201 from './wuxia/landmarkAngleIndex'
import * as m0202 from './wuxia/landmarkAngleTier'
import * as m0203 from './wuxia/landmarkBandCaption'
import * as m0204 from './wuxia/landmarkBandCompass'
import * as m0205 from './wuxia/landmarkBandCycle'
import * as m0206 from './wuxia/landmarkBandIndex'
import * as m0207 from './wuxia/landmarkBandTier'
import * as m0208 from './wuxia/landmarkClusterCaption'
import * as m0209 from './wuxia/landmarkClusterCompass'
import * as m0210 from './wuxia/landmarkClusterCycle'
import * as m0211 from './wuxia/landmarkClusterIndex'
import * as m0212 from './wuxia/landmarkClusterTier'
import * as m0213 from './wuxia/landmarkNoteCaption'
import * as m0214 from './wuxia/landmarkNoteCompass'
import * as m0215 from './wuxia/landmarkNoteCycle'
import * as m0216 from './wuxia/landmarkNoteIndex'
import * as m0217 from './wuxia/landmarkNoteTier'
import * as m0218 from './wuxia/mapAtlasCaption'
import * as m0219 from './wuxia/mapAtlasCompass'
import * as m0220 from './wuxia/mapAtlasCycle'
import * as m0221 from './wuxia/mapAtlasIndex'
import * as m0222 from './wuxia/mapAtlasTier'
import * as m0223 from './wuxia/mapLegendCaption'
import * as m0224 from './wuxia/mapLegendCompass'
import * as m0225 from './wuxia/mapLegendCycle'
import * as m0226 from './wuxia/mapLegendIndex'
import * as m0227 from './wuxia/mapLegendTier'
import * as m0228 from './wuxia/marketTownCaption'
import * as m0229 from './wuxia/marketTownCompass'
import * as m0230 from './wuxia/marketTownCycle'
import * as m0231 from './wuxia/marketTownIndex'
import * as m0232 from './wuxia/marketTownTier'
import * as m0233 from './wuxia/mistMarshCaption'
import * as m0234 from './wuxia/mistMarshCompass'
import * as m0235 from './wuxia/mistMarshCycle'
import * as m0236 from './wuxia/mistMarshIndex'
import * as m0237 from './wuxia/mistMarshTier'
import * as m0238 from './wuxia/mountainPassCaption'
import * as m0239 from './wuxia/mountainPassCompass'
import * as m0240 from './wuxia/mountainPassCycle'
import * as m0241 from './wuxia/mountainPassIndex'
import * as m0242 from './wuxia/mountainPassTier'
import * as m0243 from './wuxia/noticeBoardCaption'
import * as m0244 from './wuxia/noticeBoardCompass'
import * as m0245 from './wuxia/noticeBoardCycle'
import * as m0246 from './wuxia/noticeBoardIndex'
import * as m0247 from './wuxia/noticeBoardTier'
import * as m0248 from './wuxia/npcCoordCaption'
import * as m0249 from './wuxia/npcCoordCompass'
import * as m0250 from './wuxia/npcCoordCycle'
import * as m0251 from './wuxia/npcCoordIndex'
import * as m0252 from './wuxia/npcCoordTier'
import * as m0253 from './wuxia/npcKindCaption'
import * as m0254 from './wuxia/npcKindCompass'
import * as m0255 from './wuxia/npcKindCycle'
import * as m0256 from './wuxia/npcKindIndex'
import * as m0257 from './wuxia/npcKindTier'
import * as m0258 from './wuxia/npcTitleCaption'
import * as m0259 from './wuxia/npcTitleCompass'
import * as m0260 from './wuxia/npcTitleCycle'
import * as m0261 from './wuxia/npcTitleIndex'
import * as m0262 from './wuxia/npcTitleTier'
import * as m0263 from './wuxia/outpostCaption'
import * as m0264 from './wuxia/outpostCompass'
import * as m0265 from './wuxia/outpostCycle'
import * as m0266 from './wuxia/outpostIndex'
import * as m0267 from './wuxia/outpostTier'
import * as m0268 from './wuxia/pineRidgeCaption'
import * as m0269 from './wuxia/pineRidgeCompass'
import * as m0270 from './wuxia/pineRidgeCycle'
import * as m0271 from './wuxia/pineRidgeIndex'
import * as m0272 from './wuxia/pineRidgeTier'
import * as m0273 from './wuxia/portCoordCaption'
import * as m0274 from './wuxia/portCoordCompass'
import * as m0275 from './wuxia/portCoordCycle'
import * as m0276 from './wuxia/portCoordIndex'
import * as m0277 from './wuxia/portCoordTier'
import * as m0278 from './wuxia/portDepthCaption'
import * as m0279 from './wuxia/portDepthCompass'
import * as m0280 from './wuxia/portDepthCycle'
import * as m0281 from './wuxia/portDepthIndex'
import * as m0282 from './wuxia/portDepthTier'
import * as m0283 from './wuxia/portProvinceCaption'
import * as m0284 from './wuxia/portProvinceCompass'
import * as m0285 from './wuxia/portProvinceCycle'
import * as m0286 from './wuxia/portProvinceIndex'
import * as m0287 from './wuxia/portProvinceTier'
import * as m0288 from './wuxia/progressMarkCaption'
import * as m0289 from './wuxia/progressMarkCompass'
import * as m0290 from './wuxia/progressMarkCycle'
import * as m0291 from './wuxia/progressMarkIndex'
import * as m0292 from './wuxia/progressMarkTier'
import * as m0293 from './wuxia/provinceBiomeCaption'
import * as m0294 from './wuxia/provinceBiomeCompass'
import * as m0295 from './wuxia/provinceBiomeCycle'
import * as m0296 from './wuxia/provinceBiomeIndex'
import * as m0297 from './wuxia/provinceBiomeTier'
import * as m0298 from './wuxia/provinceFactionCaption'
import * as m0299 from './wuxia/provinceFactionCompass'
import * as m0300 from './wuxia/provinceFactionCycle'
import * as m0301 from './wuxia/provinceFactionIndex'
import * as m0302 from './wuxia/provinceFactionTier'
import * as m0303 from './wuxia/provinceFieldCaption'
import * as m0304 from './wuxia/provinceFieldCompass'
import * as m0305 from './wuxia/provinceFieldCycle'
import * as m0306 from './wuxia/provinceFieldTier'
import * as m0307 from './wuxia/provinceGateCaption'
import * as m0308 from './wuxia/provinceGateCompass'
import * as m0309 from './wuxia/provinceGateCycle'
import * as m0310 from './wuxia/provinceGateIndex'
import * as m0311 from './wuxia/provinceGateTier'
import * as m0312 from './wuxia/provinceGazetteer'
import * as m0313 from './wuxia/provinceLevelCaption'
import * as m0314 from './wuxia/provinceLevelCompass'
import * as m0315 from './wuxia/provinceLevelCycle'
import * as m0316 from './wuxia/provinceLevelIndex'
import * as m0317 from './wuxia/provinceLevelTier'
import * as m0318 from './wuxia/provinceProductCaption'
import * as m0319 from './wuxia/provinceProductCompass'
import * as m0320 from './wuxia/provinceProductCycle'
import * as m0321 from './wuxia/provinceProductIndex'
import * as m0322 from './wuxia/provinceProductTier'
import * as m0323 from './wuxia/provinceRowCaption'
import * as m0324 from './wuxia/provinceRowCompass'
import * as m0325 from './wuxia/provinceRowCycle'
import * as m0326 from './wuxia/provinceRowIndex'
import * as m0327 from './wuxia/provinceRowTier'
import * as m0328 from './wuxia/regionBandCaption'
import * as m0329 from './wuxia/regionBandCompass'
import * as m0330 from './wuxia/regionBandCycle'
import * as m0331 from './wuxia/regionBandIndex'
import * as m0332 from './wuxia/regionBandTier'
import * as m0333 from './wuxia/regionBlurbCaption'
import * as m0334 from './wuxia/regionBlurbCompass'
import * as m0335 from './wuxia/regionBlurbCycle'
import * as m0336 from './wuxia/regionBlurbIndex'
import * as m0337 from './wuxia/regionBlurbTier'
import * as m0338 from './wuxia/regionBorderCaption'
import * as m0339 from './wuxia/regionBorderCompass'
import * as m0340 from './wuxia/regionBorderCycle'
import * as m0341 from './wuxia/regionBorderIndex'
import * as m0342 from './wuxia/regionBorderTier'
import * as m0343 from './wuxia/regionNameCaption'
import * as m0344 from './wuxia/regionNameCompass'
import * as m0345 from './wuxia/regionNameCycle'
import * as m0346 from './wuxia/regionNameIndex'
import * as m0347 from './wuxia/regionNameTier'
import * as m0348 from './wuxia/relayCostCaption'
import * as m0349 from './wuxia/relayCostCompass'
import * as m0350 from './wuxia/relayCostCycle'
import * as m0351 from './wuxia/relayCostIndex'
import * as m0352 from './wuxia/relayCostTier'
import * as m0353 from './wuxia/relayStationCaption'
import * as m0354 from './wuxia/relayStationCompass'
import * as m0355 from './wuxia/relayStationCycle'
import * as m0356 from './wuxia/relayStationIndex'
import * as m0357 from './wuxia/relayStationTier'
import * as m0358 from './wuxia/riverFordCaption'
import * as m0359 from './wuxia/riverFordCompass'
import * as m0360 from './wuxia/riverFordCycle'
import * as m0361 from './wuxia/riverFordIndex'
import * as m0362 from './wuxia/riverFordTier'
import * as m0363 from './wuxia/riverPortCaption'
import * as m0364 from './wuxia/riverPortCompass'
import * as m0365 from './wuxia/riverPortCycle'
import * as m0366 from './wuxia/riverPortIndex'
import * as m0367 from './wuxia/riverPortTier'
import * as m0368 from './wuxia/roadEdgeCaption'
import * as m0369 from './wuxia/roadEdgeCompass'
import * as m0370 from './wuxia/roadEdgeCycle'
import * as m0371 from './wuxia/roadEdgeIndex'
import * as m0372 from './wuxia/roadEdgeTier'
import * as m0373 from './wuxia/roadGraphCaption'
import * as m0374 from './wuxia/roadGraphCompass'
import * as m0375 from './wuxia/roadGraphCycle'
import * as m0376 from './wuxia/roadGraphIndex'
import * as m0377 from './wuxia/roadGraphTier'
import * as m0378 from './wuxia/roadNodeCaption'
import * as m0379 from './wuxia/roadNodeCompass'
import * as m0380 from './wuxia/roadNodeCycle'
import * as m0381 from './wuxia/roadNodeIndex'
import * as m0382 from './wuxia/roadNodeTier'
import * as m0383 from './wuxia/routeMarkCaption'
import * as m0384 from './wuxia/routeMarkCompass'
import * as m0385 from './wuxia/routeMarkCycle'
import * as m0386 from './wuxia/routeMarkIndex'
import * as m0387 from './wuxia/routeMarkTier'
import * as m0388 from './wuxia/ruinRoadCaption'
import * as m0389 from './wuxia/ruinRoadCompass'
import * as m0390 from './wuxia/ruinRoadCycle'
import * as m0391 from './wuxia/ruinRoadIndex'
import * as m0392 from './wuxia/ruinRoadTier'
import * as m0393 from './wuxia/ruinSiteCaption'
import * as m0394 from './wuxia/ruinSiteCompass'
import * as m0395 from './wuxia/ruinSiteCycle'
import * as m0396 from './wuxia/ruinSiteIndex'
import * as m0397 from './wuxia/ruinSiteTier'
import * as m0398 from './wuxia/saltFieldCaption'
import * as m0399 from './wuxia/saltFieldCompass'
import * as m0400 from './wuxia/saltFieldCycle'
import * as m0401 from './wuxia/saltFieldIndex'
import * as m0402 from './wuxia/saltFieldTier'
import * as m0403 from './wuxia/scenicSpotCaption'
import * as m0404 from './wuxia/scenicSpotCompass'
import * as m0405 from './wuxia/scenicSpotCycle'
import * as m0406 from './wuxia/scenicSpotIndex'
import * as m0407 from './wuxia/scenicSpotTier'
import * as m0408 from './wuxia/seaLaneCaption'
import * as m0409 from './wuxia/seaLaneCompass'
import * as m0410 from './wuxia/seaLaneCycle'
import * as m0411 from './wuxia/seaLaneIndex'
import * as m0412 from './wuxia/seaLaneTier'
import * as m0413 from './wuxia/secretRealmCaption'
import * as m0414 from './wuxia/secretRealmCompass'
import * as m0415 from './wuxia/secretRealmCycle'
import * as m0416 from './wuxia/secretRealmIndex'
import * as m0417 from './wuxia/secretRealmTier'
import * as m0418 from './wuxia/sectBaseCaption'
import * as m0419 from './wuxia/sectBaseCompass'
import * as m0420 from './wuxia/sectBaseCycle'
import * as m0421 from './wuxia/sectBaseIndex'
import * as m0422 from './wuxia/sectBaseTier'
import * as m0423 from './wuxia/shortPathCaption'
import * as m0424 from './wuxia/shortPathCompass'
import * as m0425 from './wuxia/shortPathCycle'
import * as m0426 from './wuxia/shortPathIndex'
import * as m0427 from './wuxia/shortPathTier'
import * as m0428 from './wuxia/skyBridgeCaption'
import * as m0429 from './wuxia/skyBridgeCompass'
import * as m0430 from './wuxia/skyBridgeCycle'
import * as m0431 from './wuxia/skyBridgeIndex'
import * as m0432 from './wuxia/skyBridgeTier'
import * as m0433 from './wuxia/smithyCaption'
import * as m0434 from './wuxia/smithyCompass'
import * as m0435 from './wuxia/smithyCycle'
import * as m0436 from './wuxia/smithyIndex'
import * as m0437 from './wuxia/smithyTier'
import * as m0438 from './wuxia/stationAtlasCaption'
import * as m0439 from './wuxia/stationAtlasCompass'
import * as m0440 from './wuxia/stationAtlasCycle'
import * as m0441 from './wuxia/stationAtlasIndex'
import * as m0442 from './wuxia/stationAtlasTier'
import * as m0443 from './wuxia/stationCoordCaption'
import * as m0444 from './wuxia/stationCoordCompass'
import * as m0445 from './wuxia/stationCoordCycle'
import * as m0446 from './wuxia/stationCoordIndex'
import * as m0447 from './wuxia/stationCoordTier'
import * as m0448 from './wuxia/stationFeeCaption'
import * as m0449 from './wuxia/stationFeeCompass'
import * as m0450 from './wuxia/stationFeeCycle'
import * as m0451 from './wuxia/stationFeeIndex'
import * as m0452 from './wuxia/stationFeeTier'
import * as m0453 from './wuxia/stationNameCaption'
import * as m0454 from './wuxia/stationNameCompass'
import * as m0455 from './wuxia/stationNameCycle'
import * as m0456 from './wuxia/stationNameIndex'
import * as m0457 from './wuxia/stationNameTier'
import * as m0458 from './wuxia/stoneBridgeCaption'
import * as m0459 from './wuxia/stoneBridgeCompass'
import * as m0460 from './wuxia/stoneBridgeCycle'
import * as m0461 from './wuxia/stoneBridgeIndex'
import * as m0462 from './wuxia/stoneBridgeTier'
import * as m0463 from './wuxia/stoneForestCaption'
import * as m0464 from './wuxia/stoneForestCompass'
import * as m0465 from './wuxia/stoneForestCycle'
import * as m0466 from './wuxia/stoneForestIndex'
import * as m0467 from './wuxia/stoneForestTier'
import * as m0468 from './wuxia/sunsetCliffCaption'
import * as m0469 from './wuxia/sunsetCliffCompass'
import * as m0470 from './wuxia/sunsetCliffCycle'
import * as m0471 from './wuxia/sunsetCliffIndex'
import * as m0472 from './wuxia/sunsetCliffTier'
import * as m0473 from './wuxia/teleportNodeCaption'
import * as m0474 from './wuxia/teleportNodeCompass'
import * as m0475 from './wuxia/teleportNodeCycle'
import * as m0476 from './wuxia/teleportNodeIndex'
import * as m0477 from './wuxia/teleportNodeTier'
import * as m0478 from './wuxia/townBandCaption'
import * as m0479 from './wuxia/townBandCompass'
import * as m0480 from './wuxia/townBandCycle'
import * as m0481 from './wuxia/townBandIndex'
import * as m0482 from './wuxia/townBandTier'
import * as m0483 from './wuxia/townCoordCaption'
import * as m0484 from './wuxia/townCoordCompass'
import * as m0485 from './wuxia/townCoordCycle'
import * as m0486 from './wuxia/townCoordIndex'
import * as m0487 from './wuxia/townCoordTier'
import * as m0488 from './wuxia/townTierCaption'
import * as m0489 from './wuxia/townTierCompass'
import * as m0490 from './wuxia/townTierCycle'
import * as m0491 from './wuxia/townTierIndex'
import * as m0492 from './wuxia/townTierTier'
import * as m0493 from './wuxia/tradePostCaption'
import * as m0494 from './wuxia/tradePostCompass'
import * as m0495 from './wuxia/tradePostCycle'
import * as m0496 from './wuxia/tradePostIndex'
import * as m0497 from './wuxia/tradePostTier'
import * as m0498 from './wuxia/travelLegCaption'
import * as m0499 from './wuxia/travelLegCompass'
import * as m0500 from './wuxia/travelLegCycle'
import * as m0501 from './wuxia/travelLegIndex'
import * as m0502 from './wuxia/travelLegTier'
import * as m0503 from './wuxia/travelTimeCaption'
import * as m0504 from './wuxia/travelTimeCompass'
import * as m0505 from './wuxia/travelTimeCycle'
import * as m0506 from './wuxia/travelTimeIndex'
import * as m0507 from './wuxia/travelTimeTier'
import * as m0508 from './wuxia/underGateCaption'
import * as m0509 from './wuxia/underGateCompass'
import * as m0510 from './wuxia/underGateCycle'
import * as m0511 from './wuxia/underGateIndex'
import * as m0512 from './wuxia/underGateTier'
import * as m0513 from './wuxia/unlockGateCaption'
import * as m0514 from './wuxia/unlockGateCompass'
import * as m0515 from './wuxia/unlockGateCycle'
import * as m0516 from './wuxia/unlockGateIndex'
import * as m0517 from './wuxia/unlockGateTier'
import * as m0518 from './wuxia/villageCaption'
import * as m0519 from './wuxia/villageCompass'
import * as m0520 from './wuxia/villageCycle'
import * as m0521 from './wuxia/villageIndex'
import * as m0522 from './wuxia/villageTier'
import * as m0523 from './wuxia/visitedMarkCaption'
import * as m0524 from './wuxia/visitedMarkCompass'
import * as m0525 from './wuxia/visitedMarkCycle'
import * as m0526 from './wuxia/visitedMarkIndex'
import * as m0527 from './wuxia/visitedMarkTier'
import * as m0528 from './wuxia/watchTowerCaption'
import * as m0529 from './wuxia/watchTowerCompass'
import * as m0530 from './wuxia/watchTowerCycle'
import * as m0531 from './wuxia/watchTowerIndex'
import * as m0532 from './wuxia/watchTowerTier'
import * as m0533 from './wuxia/waterfallCaption'
import * as m0534 from './wuxia/waterfallCompass'
import * as m0535 from './wuxia/waterfallCycle'
import * as m0536 from './wuxia/waterfallIndex'
import * as m0537 from './wuxia/waterfallTier'
import * as m0538 from './wuxia/waystoneCaption'
import * as m0539 from './wuxia/waystoneCompass'
import * as m0540 from './wuxia/waystoneCycle'
import * as m0541 from './wuxia/waystoneIndex'
import * as m0542 from './wuxia/waystoneTier'
import * as m0543 from './wuxia/wetlandCaption'
import * as m0544 from './wuxia/wetlandCompass'
import * as m0545 from './wuxia/wetlandCycle'
import * as m0546 from './wuxia/wetlandIndex'
import * as m0547 from './wuxia/wetlandTier'
import * as m0548 from './wuxia/worldMarkCaption'
import * as m0549 from './wuxia/worldMarkCompass'
import * as m0550 from './wuxia/worldMarkCycle'
import * as m0551 from './wuxia/worldMarkIndex'
import * as m0552 from './wuxia/worldMarkTier'

/** 按审计清单顺序排列，索引即条目序号 - 1 */
export const WORLD_CONTENT: readonly WorldContentEntry[] = Object.freeze([
  describeModule('w0001', 'shared/world/archipelago.ts', m0001),
  describeModule('w0002', 'shared/world/boundaryGuardsAudit.ts', m0002),
  describeModule('w0003', 'shared/world/caravanTale.ts', m0003),
  describeModule('w0004', 'shared/world/codexQuote.ts', m0004),
  describeModule('w0005', 'shared/world/colorLore.ts', m0005),
  describeModule('w0006', 'shared/world/eliteHuntLog.ts', m0006),
  describeModule('w0007', 'shared/world/explorationBadge.ts', m0007),
  describeModule('w0008', 'shared/world/explorationJournal.ts', m0008),
  describeModule('w0009', 'shared/world/explorerRank.ts', m0009),
  describeModule('w0010', 'shared/world/factionLore.ts', m0010),
  describeModule('w0011', 'shared/world/factionTerritoryAudit.ts', m0011),
  describeModule('w0012', 'shared/world/fieldNote.ts', m0012),
  describeModule('w0013', 'shared/world/firstRide.ts', m0013),
  describeModule('w0014', 'shared/world/fogReveal.ts', m0014),
  describeModule('w0015', 'shared/world/gateCoherence.ts', m0015),
  describeModule('w0016', 'shared/world/gatherLore.ts', m0016),
  describeModule('w0017', 'shared/world/letter.ts', m0017),
  describeModule('w0018', 'shared/world/luckyCoin.ts', m0018),
  describeModule('w0019', 'shared/world/mapAnnotation.ts', m0019),
  describeModule('w0020', 'shared/world/mountainRangesAudit.ts', m0020),
  describeModule('w0021', 'shared/world/mountainRangesView.ts', m0021),
  describeModule('w0022', 'shared/world/nightTalk.ts', m0022),
  describeModule('w0023', 'shared/world/npcAffinity.ts', m0023),
  describeModule('w0024', 'shared/world/npcDialogue.ts', m0024),
  describeModule('w0025', 'shared/world/npcGift.ts', m0025),
  describeModule('w0026', 'shared/world/npcRelationship.ts', m0026),
  describeModule('w0027', 'shared/world/npcRumor.ts', m0027),
  describeModule('w0028', 'shared/world/npcSchedule.ts', m0028),
  describeModule('w0029', 'shared/world/npcSecret.ts', m0029),
  describeModule('w0030', 'shared/world/photoSpot.ts', m0030),
  describeModule('w0031', 'shared/world/provinceBoundarySemantics.ts', m0031),
  describeModule('w0032', 'shared/world/provinceQuests.ts', m0032),
  describeModule('w0033', 'shared/world/recallStory.ts', m0033),
  describeModule('w0034', 'shared/world/regionAmbient.ts', m0034),
  describeModule('w0035', 'shared/world/regionDialect.ts', m0035),
  describeModule('w0036', 'shared/world/regionEcho.ts', m0036),
  describeModule('w0037', 'shared/world/regionHazard.ts', m0037),
  describeModule('w0038', 'shared/world/regionMyth.ts', m0038),
  describeModule('w0039', 'shared/world/regionReveal.ts', m0039),
  describeModule('w0040', 'shared/world/riddle.ts', m0040),
  describeModule('w0041', 'shared/world/skyEvent.ts', m0041),
  describeModule('w0042', 'shared/world/steleInscription.ts', m0042),
  describeModule('w0043', 'shared/world/treasureHunt.ts', m0043),
  describeModule('w0044', 'shared/world/treasureMap.ts', m0044),
  describeModule('w0045', 'shared/world/waystationNetwork.ts', m0045),
  describeModule('w0046', 'shared/world/weatherGreeting.ts', m0046),
  describeModule('w0047', 'shared/world/worldBosses.ts', m0047),
  describeModule('w0048', 'shared/world/worldChronicle.ts', m0048),
  describeModule('w0049', 'shared/world/worldCrossAudit.ts', m0049),
  describeModule('w0050', 'shared/world/worldGridConsistency.ts', m0050),
  describeModule('w0051', 'shared/world/worldMapOverlay.ts', m0051),
  describeModule('w0052', 'shared/world/worldWeatherAudit.ts', m0052),
  describeModule('w0053', 'shared/world/wuxia/ volcanoCaption.ts', m0053),
  describeModule('w0054', 'shared/world/wuxia/ volcanoCompass.ts', m0054),
  describeModule('w0055', 'shared/world/wuxia/ volcanoCycle.ts', m0055),
  describeModule('w0056', 'shared/world/wuxia/ volcanoIndex.ts', m0056),
  describeModule('w0057', 'shared/world/wuxia/ volcanoTier.ts', m0057),
  describeModule('w0058', 'shared/world/wuxia/ancientGateCaption.ts', m0058),
  describeModule('w0059', 'shared/world/wuxia/ancientGateCompass.ts', m0059),
  describeModule('w0060', 'shared/world/wuxia/ancientGateCycle.ts', m0060),
  describeModule('w0061', 'shared/world/wuxia/ancientGateIndex.ts', m0061),
  describeModule('w0062', 'shared/world/wuxia/ancientGateTier.ts', m0062),
  describeModule('w0063', 'shared/world/wuxia/bambooPassCaption.ts', m0063),
  describeModule('w0064', 'shared/world/wuxia/bambooPassCompass.ts', m0064),
  describeModule('w0065', 'shared/world/wuxia/bambooPassCycle.ts', m0065),
  describeModule('w0066', 'shared/world/wuxia/bambooPassIndex.ts', m0066),
  describeModule('w0067', 'shared/world/wuxia/bambooPassTier.ts', m0067),
  describeModule('w0068', 'shared/world/wuxia/bambooSeaCaption.ts', m0068),
  describeModule('w0069', 'shared/world/wuxia/bambooSeaCompass.ts', m0069),
  describeModule('w0070', 'shared/world/wuxia/bambooSeaCycle.ts', m0070),
  describeModule('w0071', 'shared/world/wuxia/bambooSeaIndex.ts', m0071),
  describeModule('w0072', 'shared/world/wuxia/bambooSeaTier.ts', m0072),
  describeModule('w0073', 'shared/world/wuxia/beaconCaption.ts', m0073),
  describeModule('w0074', 'shared/world/wuxia/beaconCompass.ts', m0074),
  describeModule('w0075', 'shared/world/wuxia/beaconCycle.ts', m0075),
  describeModule('w0076', 'shared/world/wuxia/beaconIndex.ts', m0076),
  describeModule('w0077', 'shared/world/wuxia/beaconTier.ts', m0077),
  describeModule('w0078', 'shared/world/wuxia/borderNodeCaption.ts', m0078),
  describeModule('w0079', 'shared/world/wuxia/borderNodeCompass.ts', m0079),
  describeModule('w0080', 'shared/world/wuxia/borderNodeCycle.ts', m0080),
  describeModule('w0081', 'shared/world/wuxia/borderNodeIndex.ts', m0081),
  describeModule('w0082', 'shared/world/wuxia/borderNodeTier.ts', m0082),
  describeModule('w0083', 'shared/world/wuxia/capitalCaption.ts', m0083),
  describeModule('w0084', 'shared/world/wuxia/capitalCompass.ts', m0084),
  describeModule('w0085', 'shared/world/wuxia/capitalCycle.ts', m0085),
  describeModule('w0086', 'shared/world/wuxia/capitalIndex.ts', m0086),
  describeModule('w0087', 'shared/world/wuxia/capitalTier.ts', m0087),
  describeModule('w0088', 'shared/world/wuxia/caravanStopCaption.ts', m0088),
  describeModule('w0089', 'shared/world/wuxia/caravanStopCompass.ts', m0089),
  describeModule('w0090', 'shared/world/wuxia/caravanStopCycle.ts', m0090),
  describeModule('w0091', 'shared/world/wuxia/caravanStopIndex.ts', m0091),
  describeModule('w0092', 'shared/world/wuxia/caravanStopTier.ts', m0092),
  describeModule('w0093', 'shared/world/wuxia/coastMarkCaption.ts', m0093),
  describeModule('w0094', 'shared/world/wuxia/coastMarkCompass.ts', m0094),
  describeModule('w0095', 'shared/world/wuxia/coastMarkCycle.ts', m0095),
  describeModule('w0096', 'shared/world/wuxia/coastMarkIndex.ts', m0096),
  describeModule('w0097', 'shared/world/wuxia/coastMarkTier.ts', m0097),
  describeModule('w0098', 'shared/world/wuxia/coastRoadCaption.ts', m0098),
  describeModule('w0099', 'shared/world/wuxia/coastRoadCompass.ts', m0099),
  describeModule('w0100', 'shared/world/wuxia/coastRoadCycle.ts', m0100),
  describeModule('w0101', 'shared/world/wuxia/coastRoadIndex.ts', m0101),
  describeModule('w0102', 'shared/world/wuxia/coastRoadTier.ts', m0102),
  describeModule('w0103', 'shared/world/wuxia/desertOasisCaption.ts', m0103),
  describeModule('w0104', 'shared/world/wuxia/desertOasisCompass.ts', m0104),
  describeModule('w0105', 'shared/world/wuxia/desertOasisCycle.ts', m0105),
  describeModule('w0106', 'shared/world/wuxia/desertOasisIndex.ts', m0106),
  describeModule('w0107', 'shared/world/wuxia/desertOasisTier.ts', m0107),
  describeModule('w0108', 'shared/world/wuxia/discoveryCaption.ts', m0108),
  describeModule('w0109', 'shared/world/wuxia/discoveryCompass.ts', m0109),
  describeModule('w0110', 'shared/world/wuxia/discoveryCycle.ts', m0110),
  describeModule('w0111', 'shared/world/wuxia/discoveryIndex.ts', m0111),
  describeModule('w0112', 'shared/world/wuxia/discoveryTier.ts', m0112),
  describeModule('w0113', 'shared/world/wuxia/exploreSiteCaption.ts', m0113),
  describeModule('w0114', 'shared/world/wuxia/exploreSiteCompass.ts', m0114),
  describeModule('w0115', 'shared/world/wuxia/exploreSiteCycle.ts', m0115),
  describeModule('w0116', 'shared/world/wuxia/exploreSiteIndex.ts', m0116),
  describeModule('w0117', 'shared/world/wuxia/exploreSiteTier.ts', m0117),
  describeModule('w0118', 'shared/world/wuxia/ferryDistanceCaption.ts', m0118),
  describeModule('w0119', 'shared/world/wuxia/ferryDistanceCompass.ts', m0119),
  describeModule('w0120', 'shared/world/wuxia/ferryDistanceCycle.ts', m0120),
  describeModule('w0121', 'shared/world/wuxia/ferryDistanceIndex.ts', m0121),
  describeModule('w0122', 'shared/world/wuxia/ferryDistanceTier.ts', m0122),
  describeModule('w0123', 'shared/world/wuxia/ferryFareCaption.ts', m0123),
  describeModule('w0124', 'shared/world/wuxia/ferryFareCompass.ts', m0124),
  describeModule('w0125', 'shared/world/wuxia/ferryFareCycle.ts', m0125),
  describeModule('w0126', 'shared/world/wuxia/ferryFareIndex.ts', m0126),
  describeModule('w0127', 'shared/world/wuxia/ferryFareTier.ts', m0127),
  describeModule('w0128', 'shared/world/wuxia/ferryPortCaption.ts', m0128),
  describeModule('w0129', 'shared/world/wuxia/ferryPortCompass.ts', m0129),
  describeModule('w0130', 'shared/world/wuxia/ferryPortCycle.ts', m0130),
  describeModule('w0131', 'shared/world/wuxia/ferryPortIndex.ts', m0131),
  describeModule('w0132', 'shared/world/wuxia/ferryPortTier.ts', m0132),
  describeModule('w0133', 'shared/world/wuxia/ferryTideCaption.ts', m0133),
  describeModule('w0134', 'shared/world/wuxia/ferryTideCompass.ts', m0134),
  describeModule('w0135', 'shared/world/wuxia/ferryTideCycle.ts', m0135),
  describeModule('w0136', 'shared/world/wuxia/ferryTideIndex.ts', m0136),
  describeModule('w0137', 'shared/world/wuxia/ferryTideTier.ts', m0137),
  describeModule('w0138', 'shared/world/wuxia/frontierTownCaption.ts', m0138),
  describeModule('w0139', 'shared/world/wuxia/frontierTownCompass.ts', m0139),
  describeModule('w0140', 'shared/world/wuxia/frontierTownCycle.ts', m0140),
  describeModule('w0141', 'shared/world/wuxia/frontierTownIndex.ts', m0141),
  describeModule('w0142', 'shared/world/wuxia/frontierTownTier.ts', m0142),
  describeModule('w0143', 'shared/world/wuxia/frostFieldCaption.ts', m0143),
  describeModule('w0144', 'shared/world/wuxia/frostFieldCompass.ts', m0144),
  describeModule('w0145', 'shared/world/wuxia/frostFieldCycle.ts', m0145),
  describeModule('w0146', 'shared/world/wuxia/frostFieldIndex.ts', m0146),
  describeModule('w0147', 'shared/world/wuxia/frostFieldTier.ts', m0147),
  describeModule('w0148', 'shared/world/wuxia/gatewayCaption.ts', m0148),
  describeModule('w0149', 'shared/world/wuxia/gatewayCompass.ts', m0149),
  describeModule('w0150', 'shared/world/wuxia/gatewayCycle.ts', m0150),
  describeModule('w0151', 'shared/world/wuxia/gatewayIndex.ts', m0151),
  describeModule('w0152', 'shared/world/wuxia/gatewayTier.ts', m0152),
  describeModule('w0153', 'shared/world/wuxia/granaryCaption.ts', m0153),
  describeModule('w0154', 'shared/world/wuxia/granaryCompass.ts', m0154),
  describeModule('w0155', 'shared/world/wuxia/granaryCycle.ts', m0155),
  describeModule('w0156', 'shared/world/wuxia/granaryIndex.ts', m0156),
  describeModule('w0157', 'shared/world/wuxia/granaryTier.ts', m0157),
  describeModule('w0158', 'shared/world/wuxia/guildHallCaption.ts', m0158),
  describeModule('w0159', 'shared/world/wuxia/guildHallCompass.ts', m0159),
  describeModule('w0160', 'shared/world/wuxia/guildHallCycle.ts', m0160),
  describeModule('w0161', 'shared/world/wuxia/guildHallIndex.ts', m0161),
  describeModule('w0162', 'shared/world/wuxia/guildHallTier.ts', m0162),
  describeModule('w0163', 'shared/world/wuxia/harborCaption.ts', m0163),
  describeModule('w0164', 'shared/world/wuxia/harborCompass.ts', m0164),
  describeModule('w0165', 'shared/world/wuxia/harborCycle.ts', m0165),
  describeModule('w0166', 'shared/world/wuxia/harborIndex.ts', m0166),
  describeModule('w0167', 'shared/world/wuxia/harborTier.ts', m0167),
  describeModule('w0168', 'shared/world/wuxia/highlandCaption.ts', m0168),
  describeModule('w0169', 'shared/world/wuxia/highlandCompass.ts', m0169),
  describeModule('w0170', 'shared/world/wuxia/highlandCycle.ts', m0170),
  describeModule('w0171', 'shared/world/wuxia/highlandIndex.ts', m0171),
  describeModule('w0172', 'shared/world/wuxia/highlandTier.ts', m0172),
  describeModule('w0173', 'shared/world/wuxia/innCaption.ts', m0173),
  describeModule('w0174', 'shared/world/wuxia/innCompass.ts', m0174),
  describeModule('w0175', 'shared/world/wuxia/innCycle.ts', m0175),
  describeModule('w0176', 'shared/world/wuxia/innIndex.ts', m0176),
  describeModule('w0177', 'shared/world/wuxia/innTier.ts', m0177),
  describeModule('w0178', 'shared/world/wuxia/ironMineCaption.ts', m0178),
  describeModule('w0179', 'shared/world/wuxia/ironMineCompass.ts', m0179),
  describeModule('w0180', 'shared/world/wuxia/ironMineCycle.ts', m0180),
  describeModule('w0181', 'shared/world/wuxia/ironMineIndex.ts', m0181),
  describeModule('w0182', 'shared/world/wuxia/ironMineTier.ts', m0182),
  describeModule('w0183', 'shared/world/wuxia/islandHopCaption.ts', m0183),
  describeModule('w0184', 'shared/world/wuxia/islandHopCompass.ts', m0184),
  describeModule('w0185', 'shared/world/wuxia/islandHopCycle.ts', m0185),
  describeModule('w0186', 'shared/world/wuxia/islandHopIndex.ts', m0186),
  describeModule('w0187', 'shared/world/wuxia/islandHopTier.ts', m0187),
  describeModule('w0188', 'shared/world/wuxia/jadeSpringCaption.ts', m0188),
  describeModule('w0189', 'shared/world/wuxia/jadeSpringCompass.ts', m0189),
  describeModule('w0190', 'shared/world/wuxia/jadeSpringCycle.ts', m0190),
  describeModule('w0191', 'shared/world/wuxia/jadeSpringIndex.ts', m0191),
  describeModule('w0192', 'shared/world/wuxia/jadeSpringTier.ts', m0192),
  describeModule('w0193', 'shared/world/wuxia/lakeCaption.ts', m0193),
  describeModule('w0194', 'shared/world/wuxia/lakeCompass.ts', m0194),
  describeModule('w0195', 'shared/world/wuxia/lakeCycle.ts', m0195),
  describeModule('w0196', 'shared/world/wuxia/lakeIndex.ts', m0196),
  describeModule('w0197', 'shared/world/wuxia/lakeTier.ts', m0197),
  describeModule('w0198', 'shared/world/wuxia/landmarkAngleCaption.ts', m0198),
  describeModule('w0199', 'shared/world/wuxia/landmarkAngleCompass.ts', m0199),
  describeModule('w0200', 'shared/world/wuxia/landmarkAngleCycle.ts', m0200),
  describeModule('w0201', 'shared/world/wuxia/landmarkAngleIndex.ts', m0201),
  describeModule('w0202', 'shared/world/wuxia/landmarkAngleTier.ts', m0202),
  describeModule('w0203', 'shared/world/wuxia/landmarkBandCaption.ts', m0203),
  describeModule('w0204', 'shared/world/wuxia/landmarkBandCompass.ts', m0204),
  describeModule('w0205', 'shared/world/wuxia/landmarkBandCycle.ts', m0205),
  describeModule('w0206', 'shared/world/wuxia/landmarkBandIndex.ts', m0206),
  describeModule('w0207', 'shared/world/wuxia/landmarkBandTier.ts', m0207),
  describeModule('w0208', 'shared/world/wuxia/landmarkClusterCaption.ts', m0208),
  describeModule('w0209', 'shared/world/wuxia/landmarkClusterCompass.ts', m0209),
  describeModule('w0210', 'shared/world/wuxia/landmarkClusterCycle.ts', m0210),
  describeModule('w0211', 'shared/world/wuxia/landmarkClusterIndex.ts', m0211),
  describeModule('w0212', 'shared/world/wuxia/landmarkClusterTier.ts', m0212),
  describeModule('w0213', 'shared/world/wuxia/landmarkNoteCaption.ts', m0213),
  describeModule('w0214', 'shared/world/wuxia/landmarkNoteCompass.ts', m0214),
  describeModule('w0215', 'shared/world/wuxia/landmarkNoteCycle.ts', m0215),
  describeModule('w0216', 'shared/world/wuxia/landmarkNoteIndex.ts', m0216),
  describeModule('w0217', 'shared/world/wuxia/landmarkNoteTier.ts', m0217),
  describeModule('w0218', 'shared/world/wuxia/mapAtlasCaption.ts', m0218),
  describeModule('w0219', 'shared/world/wuxia/mapAtlasCompass.ts', m0219),
  describeModule('w0220', 'shared/world/wuxia/mapAtlasCycle.ts', m0220),
  describeModule('w0221', 'shared/world/wuxia/mapAtlasIndex.ts', m0221),
  describeModule('w0222', 'shared/world/wuxia/mapAtlasTier.ts', m0222),
  describeModule('w0223', 'shared/world/wuxia/mapLegendCaption.ts', m0223),
  describeModule('w0224', 'shared/world/wuxia/mapLegendCompass.ts', m0224),
  describeModule('w0225', 'shared/world/wuxia/mapLegendCycle.ts', m0225),
  describeModule('w0226', 'shared/world/wuxia/mapLegendIndex.ts', m0226),
  describeModule('w0227', 'shared/world/wuxia/mapLegendTier.ts', m0227),
  describeModule('w0228', 'shared/world/wuxia/marketTownCaption.ts', m0228),
  describeModule('w0229', 'shared/world/wuxia/marketTownCompass.ts', m0229),
  describeModule('w0230', 'shared/world/wuxia/marketTownCycle.ts', m0230),
  describeModule('w0231', 'shared/world/wuxia/marketTownIndex.ts', m0231),
  describeModule('w0232', 'shared/world/wuxia/marketTownTier.ts', m0232),
  describeModule('w0233', 'shared/world/wuxia/mistMarshCaption.ts', m0233),
  describeModule('w0234', 'shared/world/wuxia/mistMarshCompass.ts', m0234),
  describeModule('w0235', 'shared/world/wuxia/mistMarshCycle.ts', m0235),
  describeModule('w0236', 'shared/world/wuxia/mistMarshIndex.ts', m0236),
  describeModule('w0237', 'shared/world/wuxia/mistMarshTier.ts', m0237),
  describeModule('w0238', 'shared/world/wuxia/mountainPassCaption.ts', m0238),
  describeModule('w0239', 'shared/world/wuxia/mountainPassCompass.ts', m0239),
  describeModule('w0240', 'shared/world/wuxia/mountainPassCycle.ts', m0240),
  describeModule('w0241', 'shared/world/wuxia/mountainPassIndex.ts', m0241),
  describeModule('w0242', 'shared/world/wuxia/mountainPassTier.ts', m0242),
  describeModule('w0243', 'shared/world/wuxia/noticeBoardCaption.ts', m0243),
  describeModule('w0244', 'shared/world/wuxia/noticeBoardCompass.ts', m0244),
  describeModule('w0245', 'shared/world/wuxia/noticeBoardCycle.ts', m0245),
  describeModule('w0246', 'shared/world/wuxia/noticeBoardIndex.ts', m0246),
  describeModule('w0247', 'shared/world/wuxia/noticeBoardTier.ts', m0247),
  describeModule('w0248', 'shared/world/wuxia/npcCoordCaption.ts', m0248),
  describeModule('w0249', 'shared/world/wuxia/npcCoordCompass.ts', m0249),
  describeModule('w0250', 'shared/world/wuxia/npcCoordCycle.ts', m0250),
  describeModule('w0251', 'shared/world/wuxia/npcCoordIndex.ts', m0251),
  describeModule('w0252', 'shared/world/wuxia/npcCoordTier.ts', m0252),
  describeModule('w0253', 'shared/world/wuxia/npcKindCaption.ts', m0253),
  describeModule('w0254', 'shared/world/wuxia/npcKindCompass.ts', m0254),
  describeModule('w0255', 'shared/world/wuxia/npcKindCycle.ts', m0255),
  describeModule('w0256', 'shared/world/wuxia/npcKindIndex.ts', m0256),
  describeModule('w0257', 'shared/world/wuxia/npcKindTier.ts', m0257),
  describeModule('w0258', 'shared/world/wuxia/npcTitleCaption.ts', m0258),
  describeModule('w0259', 'shared/world/wuxia/npcTitleCompass.ts', m0259),
  describeModule('w0260', 'shared/world/wuxia/npcTitleCycle.ts', m0260),
  describeModule('w0261', 'shared/world/wuxia/npcTitleIndex.ts', m0261),
  describeModule('w0262', 'shared/world/wuxia/npcTitleTier.ts', m0262),
  describeModule('w0263', 'shared/world/wuxia/outpostCaption.ts', m0263),
  describeModule('w0264', 'shared/world/wuxia/outpostCompass.ts', m0264),
  describeModule('w0265', 'shared/world/wuxia/outpostCycle.ts', m0265),
  describeModule('w0266', 'shared/world/wuxia/outpostIndex.ts', m0266),
  describeModule('w0267', 'shared/world/wuxia/outpostTier.ts', m0267),
  describeModule('w0268', 'shared/world/wuxia/pineRidgeCaption.ts', m0268),
  describeModule('w0269', 'shared/world/wuxia/pineRidgeCompass.ts', m0269),
  describeModule('w0270', 'shared/world/wuxia/pineRidgeCycle.ts', m0270),
  describeModule('w0271', 'shared/world/wuxia/pineRidgeIndex.ts', m0271),
  describeModule('w0272', 'shared/world/wuxia/pineRidgeTier.ts', m0272),
  describeModule('w0273', 'shared/world/wuxia/portCoordCaption.ts', m0273),
  describeModule('w0274', 'shared/world/wuxia/portCoordCompass.ts', m0274),
  describeModule('w0275', 'shared/world/wuxia/portCoordCycle.ts', m0275),
  describeModule('w0276', 'shared/world/wuxia/portCoordIndex.ts', m0276),
  describeModule('w0277', 'shared/world/wuxia/portCoordTier.ts', m0277),
  describeModule('w0278', 'shared/world/wuxia/portDepthCaption.ts', m0278),
  describeModule('w0279', 'shared/world/wuxia/portDepthCompass.ts', m0279),
  describeModule('w0280', 'shared/world/wuxia/portDepthCycle.ts', m0280),
  describeModule('w0281', 'shared/world/wuxia/portDepthIndex.ts', m0281),
  describeModule('w0282', 'shared/world/wuxia/portDepthTier.ts', m0282),
  describeModule('w0283', 'shared/world/wuxia/portProvinceCaption.ts', m0283),
  describeModule('w0284', 'shared/world/wuxia/portProvinceCompass.ts', m0284),
  describeModule('w0285', 'shared/world/wuxia/portProvinceCycle.ts', m0285),
  describeModule('w0286', 'shared/world/wuxia/portProvinceIndex.ts', m0286),
  describeModule('w0287', 'shared/world/wuxia/portProvinceTier.ts', m0287),
  describeModule('w0288', 'shared/world/wuxia/progressMarkCaption.ts', m0288),
  describeModule('w0289', 'shared/world/wuxia/progressMarkCompass.ts', m0289),
  describeModule('w0290', 'shared/world/wuxia/progressMarkCycle.ts', m0290),
  describeModule('w0291', 'shared/world/wuxia/progressMarkIndex.ts', m0291),
  describeModule('w0292', 'shared/world/wuxia/progressMarkTier.ts', m0292),
  describeModule('w0293', 'shared/world/wuxia/provinceBiomeCaption.ts', m0293),
  describeModule('w0294', 'shared/world/wuxia/provinceBiomeCompass.ts', m0294),
  describeModule('w0295', 'shared/world/wuxia/provinceBiomeCycle.ts', m0295),
  describeModule('w0296', 'shared/world/wuxia/provinceBiomeIndex.ts', m0296),
  describeModule('w0297', 'shared/world/wuxia/provinceBiomeTier.ts', m0297),
  describeModule('w0298', 'shared/world/wuxia/provinceFactionCaption.ts', m0298),
  describeModule('w0299', 'shared/world/wuxia/provinceFactionCompass.ts', m0299),
  describeModule('w0300', 'shared/world/wuxia/provinceFactionCycle.ts', m0300),
  describeModule('w0301', 'shared/world/wuxia/provinceFactionIndex.ts', m0301),
  describeModule('w0302', 'shared/world/wuxia/provinceFactionTier.ts', m0302),
  describeModule('w0303', 'shared/world/wuxia/provinceFieldCaption.ts', m0303),
  describeModule('w0304', 'shared/world/wuxia/provinceFieldCompass.ts', m0304),
  describeModule('w0305', 'shared/world/wuxia/provinceFieldCycle.ts', m0305),
  describeModule('w0306', 'shared/world/wuxia/provinceFieldTier.ts', m0306),
  describeModule('w0307', 'shared/world/wuxia/provinceGateCaption.ts', m0307),
  describeModule('w0308', 'shared/world/wuxia/provinceGateCompass.ts', m0308),
  describeModule('w0309', 'shared/world/wuxia/provinceGateCycle.ts', m0309),
  describeModule('w0310', 'shared/world/wuxia/provinceGateIndex.ts', m0310),
  describeModule('w0311', 'shared/world/wuxia/provinceGateTier.ts', m0311),
  describeModule('w0312', 'shared/world/wuxia/provinceGazetteer.ts', m0312),
  describeModule('w0313', 'shared/world/wuxia/provinceLevelCaption.ts', m0313),
  describeModule('w0314', 'shared/world/wuxia/provinceLevelCompass.ts', m0314),
  describeModule('w0315', 'shared/world/wuxia/provinceLevelCycle.ts', m0315),
  describeModule('w0316', 'shared/world/wuxia/provinceLevelIndex.ts', m0316),
  describeModule('w0317', 'shared/world/wuxia/provinceLevelTier.ts', m0317),
  describeModule('w0318', 'shared/world/wuxia/provinceProductCaption.ts', m0318),
  describeModule('w0319', 'shared/world/wuxia/provinceProductCompass.ts', m0319),
  describeModule('w0320', 'shared/world/wuxia/provinceProductCycle.ts', m0320),
  describeModule('w0321', 'shared/world/wuxia/provinceProductIndex.ts', m0321),
  describeModule('w0322', 'shared/world/wuxia/provinceProductTier.ts', m0322),
  describeModule('w0323', 'shared/world/wuxia/provinceRowCaption.ts', m0323),
  describeModule('w0324', 'shared/world/wuxia/provinceRowCompass.ts', m0324),
  describeModule('w0325', 'shared/world/wuxia/provinceRowCycle.ts', m0325),
  describeModule('w0326', 'shared/world/wuxia/provinceRowIndex.ts', m0326),
  describeModule('w0327', 'shared/world/wuxia/provinceRowTier.ts', m0327),
  describeModule('w0328', 'shared/world/wuxia/regionBandCaption.ts', m0328),
  describeModule('w0329', 'shared/world/wuxia/regionBandCompass.ts', m0329),
  describeModule('w0330', 'shared/world/wuxia/regionBandCycle.ts', m0330),
  describeModule('w0331', 'shared/world/wuxia/regionBandIndex.ts', m0331),
  describeModule('w0332', 'shared/world/wuxia/regionBandTier.ts', m0332),
  describeModule('w0333', 'shared/world/wuxia/regionBlurbCaption.ts', m0333),
  describeModule('w0334', 'shared/world/wuxia/regionBlurbCompass.ts', m0334),
  describeModule('w0335', 'shared/world/wuxia/regionBlurbCycle.ts', m0335),
  describeModule('w0336', 'shared/world/wuxia/regionBlurbIndex.ts', m0336),
  describeModule('w0337', 'shared/world/wuxia/regionBlurbTier.ts', m0337),
  describeModule('w0338', 'shared/world/wuxia/regionBorderCaption.ts', m0338),
  describeModule('w0339', 'shared/world/wuxia/regionBorderCompass.ts', m0339),
  describeModule('w0340', 'shared/world/wuxia/regionBorderCycle.ts', m0340),
  describeModule('w0341', 'shared/world/wuxia/regionBorderIndex.ts', m0341),
  describeModule('w0342', 'shared/world/wuxia/regionBorderTier.ts', m0342),
  describeModule('w0343', 'shared/world/wuxia/regionNameCaption.ts', m0343),
  describeModule('w0344', 'shared/world/wuxia/regionNameCompass.ts', m0344),
  describeModule('w0345', 'shared/world/wuxia/regionNameCycle.ts', m0345),
  describeModule('w0346', 'shared/world/wuxia/regionNameIndex.ts', m0346),
  describeModule('w0347', 'shared/world/wuxia/regionNameTier.ts', m0347),
  describeModule('w0348', 'shared/world/wuxia/relayCostCaption.ts', m0348),
  describeModule('w0349', 'shared/world/wuxia/relayCostCompass.ts', m0349),
  describeModule('w0350', 'shared/world/wuxia/relayCostCycle.ts', m0350),
  describeModule('w0351', 'shared/world/wuxia/relayCostIndex.ts', m0351),
  describeModule('w0352', 'shared/world/wuxia/relayCostTier.ts', m0352),
  describeModule('w0353', 'shared/world/wuxia/relayStationCaption.ts', m0353),
  describeModule('w0354', 'shared/world/wuxia/relayStationCompass.ts', m0354),
  describeModule('w0355', 'shared/world/wuxia/relayStationCycle.ts', m0355),
  describeModule('w0356', 'shared/world/wuxia/relayStationIndex.ts', m0356),
  describeModule('w0357', 'shared/world/wuxia/relayStationTier.ts', m0357),
  describeModule('w0358', 'shared/world/wuxia/riverFordCaption.ts', m0358),
  describeModule('w0359', 'shared/world/wuxia/riverFordCompass.ts', m0359),
  describeModule('w0360', 'shared/world/wuxia/riverFordCycle.ts', m0360),
  describeModule('w0361', 'shared/world/wuxia/riverFordIndex.ts', m0361),
  describeModule('w0362', 'shared/world/wuxia/riverFordTier.ts', m0362),
  describeModule('w0363', 'shared/world/wuxia/riverPortCaption.ts', m0363),
  describeModule('w0364', 'shared/world/wuxia/riverPortCompass.ts', m0364),
  describeModule('w0365', 'shared/world/wuxia/riverPortCycle.ts', m0365),
  describeModule('w0366', 'shared/world/wuxia/riverPortIndex.ts', m0366),
  describeModule('w0367', 'shared/world/wuxia/riverPortTier.ts', m0367),
  describeModule('w0368', 'shared/world/wuxia/roadEdgeCaption.ts', m0368),
  describeModule('w0369', 'shared/world/wuxia/roadEdgeCompass.ts', m0369),
  describeModule('w0370', 'shared/world/wuxia/roadEdgeCycle.ts', m0370),
  describeModule('w0371', 'shared/world/wuxia/roadEdgeIndex.ts', m0371),
  describeModule('w0372', 'shared/world/wuxia/roadEdgeTier.ts', m0372),
  describeModule('w0373', 'shared/world/wuxia/roadGraphCaption.ts', m0373),
  describeModule('w0374', 'shared/world/wuxia/roadGraphCompass.ts', m0374),
  describeModule('w0375', 'shared/world/wuxia/roadGraphCycle.ts', m0375),
  describeModule('w0376', 'shared/world/wuxia/roadGraphIndex.ts', m0376),
  describeModule('w0377', 'shared/world/wuxia/roadGraphTier.ts', m0377),
  describeModule('w0378', 'shared/world/wuxia/roadNodeCaption.ts', m0378),
  describeModule('w0379', 'shared/world/wuxia/roadNodeCompass.ts', m0379),
  describeModule('w0380', 'shared/world/wuxia/roadNodeCycle.ts', m0380),
  describeModule('w0381', 'shared/world/wuxia/roadNodeIndex.ts', m0381),
  describeModule('w0382', 'shared/world/wuxia/roadNodeTier.ts', m0382),
  describeModule('w0383', 'shared/world/wuxia/routeMarkCaption.ts', m0383),
  describeModule('w0384', 'shared/world/wuxia/routeMarkCompass.ts', m0384),
  describeModule('w0385', 'shared/world/wuxia/routeMarkCycle.ts', m0385),
  describeModule('w0386', 'shared/world/wuxia/routeMarkIndex.ts', m0386),
  describeModule('w0387', 'shared/world/wuxia/routeMarkTier.ts', m0387),
  describeModule('w0388', 'shared/world/wuxia/ruinRoadCaption.ts', m0388),
  describeModule('w0389', 'shared/world/wuxia/ruinRoadCompass.ts', m0389),
  describeModule('w0390', 'shared/world/wuxia/ruinRoadCycle.ts', m0390),
  describeModule('w0391', 'shared/world/wuxia/ruinRoadIndex.ts', m0391),
  describeModule('w0392', 'shared/world/wuxia/ruinRoadTier.ts', m0392),
  describeModule('w0393', 'shared/world/wuxia/ruinSiteCaption.ts', m0393),
  describeModule('w0394', 'shared/world/wuxia/ruinSiteCompass.ts', m0394),
  describeModule('w0395', 'shared/world/wuxia/ruinSiteCycle.ts', m0395),
  describeModule('w0396', 'shared/world/wuxia/ruinSiteIndex.ts', m0396),
  describeModule('w0397', 'shared/world/wuxia/ruinSiteTier.ts', m0397),
  describeModule('w0398', 'shared/world/wuxia/saltFieldCaption.ts', m0398),
  describeModule('w0399', 'shared/world/wuxia/saltFieldCompass.ts', m0399),
  describeModule('w0400', 'shared/world/wuxia/saltFieldCycle.ts', m0400),
  describeModule('w0401', 'shared/world/wuxia/saltFieldIndex.ts', m0401),
  describeModule('w0402', 'shared/world/wuxia/saltFieldTier.ts', m0402),
  describeModule('w0403', 'shared/world/wuxia/scenicSpotCaption.ts', m0403),
  describeModule('w0404', 'shared/world/wuxia/scenicSpotCompass.ts', m0404),
  describeModule('w0405', 'shared/world/wuxia/scenicSpotCycle.ts', m0405),
  describeModule('w0406', 'shared/world/wuxia/scenicSpotIndex.ts', m0406),
  describeModule('w0407', 'shared/world/wuxia/scenicSpotTier.ts', m0407),
  describeModule('w0408', 'shared/world/wuxia/seaLaneCaption.ts', m0408),
  describeModule('w0409', 'shared/world/wuxia/seaLaneCompass.ts', m0409),
  describeModule('w0410', 'shared/world/wuxia/seaLaneCycle.ts', m0410),
  describeModule('w0411', 'shared/world/wuxia/seaLaneIndex.ts', m0411),
  describeModule('w0412', 'shared/world/wuxia/seaLaneTier.ts', m0412),
  describeModule('w0413', 'shared/world/wuxia/secretRealmCaption.ts', m0413),
  describeModule('w0414', 'shared/world/wuxia/secretRealmCompass.ts', m0414),
  describeModule('w0415', 'shared/world/wuxia/secretRealmCycle.ts', m0415),
  describeModule('w0416', 'shared/world/wuxia/secretRealmIndex.ts', m0416),
  describeModule('w0417', 'shared/world/wuxia/secretRealmTier.ts', m0417),
  describeModule('w0418', 'shared/world/wuxia/sectBaseCaption.ts', m0418),
  describeModule('w0419', 'shared/world/wuxia/sectBaseCompass.ts', m0419),
  describeModule('w0420', 'shared/world/wuxia/sectBaseCycle.ts', m0420),
  describeModule('w0421', 'shared/world/wuxia/sectBaseIndex.ts', m0421),
  describeModule('w0422', 'shared/world/wuxia/sectBaseTier.ts', m0422),
  describeModule('w0423', 'shared/world/wuxia/shortPathCaption.ts', m0423),
  describeModule('w0424', 'shared/world/wuxia/shortPathCompass.ts', m0424),
  describeModule('w0425', 'shared/world/wuxia/shortPathCycle.ts', m0425),
  describeModule('w0426', 'shared/world/wuxia/shortPathIndex.ts', m0426),
  describeModule('w0427', 'shared/world/wuxia/shortPathTier.ts', m0427),
  describeModule('w0428', 'shared/world/wuxia/skyBridgeCaption.ts', m0428),
  describeModule('w0429', 'shared/world/wuxia/skyBridgeCompass.ts', m0429),
  describeModule('w0430', 'shared/world/wuxia/skyBridgeCycle.ts', m0430),
  describeModule('w0431', 'shared/world/wuxia/skyBridgeIndex.ts', m0431),
  describeModule('w0432', 'shared/world/wuxia/skyBridgeTier.ts', m0432),
  describeModule('w0433', 'shared/world/wuxia/smithyCaption.ts', m0433),
  describeModule('w0434', 'shared/world/wuxia/smithyCompass.ts', m0434),
  describeModule('w0435', 'shared/world/wuxia/smithyCycle.ts', m0435),
  describeModule('w0436', 'shared/world/wuxia/smithyIndex.ts', m0436),
  describeModule('w0437', 'shared/world/wuxia/smithyTier.ts', m0437),
  describeModule('w0438', 'shared/world/wuxia/stationAtlasCaption.ts', m0438),
  describeModule('w0439', 'shared/world/wuxia/stationAtlasCompass.ts', m0439),
  describeModule('w0440', 'shared/world/wuxia/stationAtlasCycle.ts', m0440),
  describeModule('w0441', 'shared/world/wuxia/stationAtlasIndex.ts', m0441),
  describeModule('w0442', 'shared/world/wuxia/stationAtlasTier.ts', m0442),
  describeModule('w0443', 'shared/world/wuxia/stationCoordCaption.ts', m0443),
  describeModule('w0444', 'shared/world/wuxia/stationCoordCompass.ts', m0444),
  describeModule('w0445', 'shared/world/wuxia/stationCoordCycle.ts', m0445),
  describeModule('w0446', 'shared/world/wuxia/stationCoordIndex.ts', m0446),
  describeModule('w0447', 'shared/world/wuxia/stationCoordTier.ts', m0447),
  describeModule('w0448', 'shared/world/wuxia/stationFeeCaption.ts', m0448),
  describeModule('w0449', 'shared/world/wuxia/stationFeeCompass.ts', m0449),
  describeModule('w0450', 'shared/world/wuxia/stationFeeCycle.ts', m0450),
  describeModule('w0451', 'shared/world/wuxia/stationFeeIndex.ts', m0451),
  describeModule('w0452', 'shared/world/wuxia/stationFeeTier.ts', m0452),
  describeModule('w0453', 'shared/world/wuxia/stationNameCaption.ts', m0453),
  describeModule('w0454', 'shared/world/wuxia/stationNameCompass.ts', m0454),
  describeModule('w0455', 'shared/world/wuxia/stationNameCycle.ts', m0455),
  describeModule('w0456', 'shared/world/wuxia/stationNameIndex.ts', m0456),
  describeModule('w0457', 'shared/world/wuxia/stationNameTier.ts', m0457),
  describeModule('w0458', 'shared/world/wuxia/stoneBridgeCaption.ts', m0458),
  describeModule('w0459', 'shared/world/wuxia/stoneBridgeCompass.ts', m0459),
  describeModule('w0460', 'shared/world/wuxia/stoneBridgeCycle.ts', m0460),
  describeModule('w0461', 'shared/world/wuxia/stoneBridgeIndex.ts', m0461),
  describeModule('w0462', 'shared/world/wuxia/stoneBridgeTier.ts', m0462),
  describeModule('w0463', 'shared/world/wuxia/stoneForestCaption.ts', m0463),
  describeModule('w0464', 'shared/world/wuxia/stoneForestCompass.ts', m0464),
  describeModule('w0465', 'shared/world/wuxia/stoneForestCycle.ts', m0465),
  describeModule('w0466', 'shared/world/wuxia/stoneForestIndex.ts', m0466),
  describeModule('w0467', 'shared/world/wuxia/stoneForestTier.ts', m0467),
  describeModule('w0468', 'shared/world/wuxia/sunsetCliffCaption.ts', m0468),
  describeModule('w0469', 'shared/world/wuxia/sunsetCliffCompass.ts', m0469),
  describeModule('w0470', 'shared/world/wuxia/sunsetCliffCycle.ts', m0470),
  describeModule('w0471', 'shared/world/wuxia/sunsetCliffIndex.ts', m0471),
  describeModule('w0472', 'shared/world/wuxia/sunsetCliffTier.ts', m0472),
  describeModule('w0473', 'shared/world/wuxia/teleportNodeCaption.ts', m0473),
  describeModule('w0474', 'shared/world/wuxia/teleportNodeCompass.ts', m0474),
  describeModule('w0475', 'shared/world/wuxia/teleportNodeCycle.ts', m0475),
  describeModule('w0476', 'shared/world/wuxia/teleportNodeIndex.ts', m0476),
  describeModule('w0477', 'shared/world/wuxia/teleportNodeTier.ts', m0477),
  describeModule('w0478', 'shared/world/wuxia/townBandCaption.ts', m0478),
  describeModule('w0479', 'shared/world/wuxia/townBandCompass.ts', m0479),
  describeModule('w0480', 'shared/world/wuxia/townBandCycle.ts', m0480),
  describeModule('w0481', 'shared/world/wuxia/townBandIndex.ts', m0481),
  describeModule('w0482', 'shared/world/wuxia/townBandTier.ts', m0482),
  describeModule('w0483', 'shared/world/wuxia/townCoordCaption.ts', m0483),
  describeModule('w0484', 'shared/world/wuxia/townCoordCompass.ts', m0484),
  describeModule('w0485', 'shared/world/wuxia/townCoordCycle.ts', m0485),
  describeModule('w0486', 'shared/world/wuxia/townCoordIndex.ts', m0486),
  describeModule('w0487', 'shared/world/wuxia/townCoordTier.ts', m0487),
  describeModule('w0488', 'shared/world/wuxia/townTierCaption.ts', m0488),
  describeModule('w0489', 'shared/world/wuxia/townTierCompass.ts', m0489),
  describeModule('w0490', 'shared/world/wuxia/townTierCycle.ts', m0490),
  describeModule('w0491', 'shared/world/wuxia/townTierIndex.ts', m0491),
  describeModule('w0492', 'shared/world/wuxia/townTierTier.ts', m0492),
  describeModule('w0493', 'shared/world/wuxia/tradePostCaption.ts', m0493),
  describeModule('w0494', 'shared/world/wuxia/tradePostCompass.ts', m0494),
  describeModule('w0495', 'shared/world/wuxia/tradePostCycle.ts', m0495),
  describeModule('w0496', 'shared/world/wuxia/tradePostIndex.ts', m0496),
  describeModule('w0497', 'shared/world/wuxia/tradePostTier.ts', m0497),
  describeModule('w0498', 'shared/world/wuxia/travelLegCaption.ts', m0498),
  describeModule('w0499', 'shared/world/wuxia/travelLegCompass.ts', m0499),
  describeModule('w0500', 'shared/world/wuxia/travelLegCycle.ts', m0500),
  describeModule('w0501', 'shared/world/wuxia/travelLegIndex.ts', m0501),
  describeModule('w0502', 'shared/world/wuxia/travelLegTier.ts', m0502),
  describeModule('w0503', 'shared/world/wuxia/travelTimeCaption.ts', m0503),
  describeModule('w0504', 'shared/world/wuxia/travelTimeCompass.ts', m0504),
  describeModule('w0505', 'shared/world/wuxia/travelTimeCycle.ts', m0505),
  describeModule('w0506', 'shared/world/wuxia/travelTimeIndex.ts', m0506),
  describeModule('w0507', 'shared/world/wuxia/travelTimeTier.ts', m0507),
  describeModule('w0508', 'shared/world/wuxia/underGateCaption.ts', m0508),
  describeModule('w0509', 'shared/world/wuxia/underGateCompass.ts', m0509),
  describeModule('w0510', 'shared/world/wuxia/underGateCycle.ts', m0510),
  describeModule('w0511', 'shared/world/wuxia/underGateIndex.ts', m0511),
  describeModule('w0512', 'shared/world/wuxia/underGateTier.ts', m0512),
  describeModule('w0513', 'shared/world/wuxia/unlockGateCaption.ts', m0513),
  describeModule('w0514', 'shared/world/wuxia/unlockGateCompass.ts', m0514),
  describeModule('w0515', 'shared/world/wuxia/unlockGateCycle.ts', m0515),
  describeModule('w0516', 'shared/world/wuxia/unlockGateIndex.ts', m0516),
  describeModule('w0517', 'shared/world/wuxia/unlockGateTier.ts', m0517),
  describeModule('w0518', 'shared/world/wuxia/villageCaption.ts', m0518),
  describeModule('w0519', 'shared/world/wuxia/villageCompass.ts', m0519),
  describeModule('w0520', 'shared/world/wuxia/villageCycle.ts', m0520),
  describeModule('w0521', 'shared/world/wuxia/villageIndex.ts', m0521),
  describeModule('w0522', 'shared/world/wuxia/villageTier.ts', m0522),
  describeModule('w0523', 'shared/world/wuxia/visitedMarkCaption.ts', m0523),
  describeModule('w0524', 'shared/world/wuxia/visitedMarkCompass.ts', m0524),
  describeModule('w0525', 'shared/world/wuxia/visitedMarkCycle.ts', m0525),
  describeModule('w0526', 'shared/world/wuxia/visitedMarkIndex.ts', m0526),
  describeModule('w0527', 'shared/world/wuxia/visitedMarkTier.ts', m0527),
  describeModule('w0528', 'shared/world/wuxia/watchTowerCaption.ts', m0528),
  describeModule('w0529', 'shared/world/wuxia/watchTowerCompass.ts', m0529),
  describeModule('w0530', 'shared/world/wuxia/watchTowerCycle.ts', m0530),
  describeModule('w0531', 'shared/world/wuxia/watchTowerIndex.ts', m0531),
  describeModule('w0532', 'shared/world/wuxia/watchTowerTier.ts', m0532),
  describeModule('w0533', 'shared/world/wuxia/waterfallCaption.ts', m0533),
  describeModule('w0534', 'shared/world/wuxia/waterfallCompass.ts', m0534),
  describeModule('w0535', 'shared/world/wuxia/waterfallCycle.ts', m0535),
  describeModule('w0536', 'shared/world/wuxia/waterfallIndex.ts', m0536),
  describeModule('w0537', 'shared/world/wuxia/waterfallTier.ts', m0537),
  describeModule('w0538', 'shared/world/wuxia/waystoneCaption.ts', m0538),
  describeModule('w0539', 'shared/world/wuxia/waystoneCompass.ts', m0539),
  describeModule('w0540', 'shared/world/wuxia/waystoneCycle.ts', m0540),
  describeModule('w0541', 'shared/world/wuxia/waystoneIndex.ts', m0541),
  describeModule('w0542', 'shared/world/wuxia/waystoneTier.ts', m0542),
  describeModule('w0543', 'shared/world/wuxia/wetlandCaption.ts', m0543),
  describeModule('w0544', 'shared/world/wuxia/wetlandCompass.ts', m0544),
  describeModule('w0545', 'shared/world/wuxia/wetlandCycle.ts', m0545),
  describeModule('w0546', 'shared/world/wuxia/wetlandIndex.ts', m0546),
  describeModule('w0547', 'shared/world/wuxia/wetlandTier.ts', m0547),
  describeModule('w0548', 'shared/world/wuxia/worldMarkCaption.ts', m0548),
  describeModule('w0549', 'shared/world/wuxia/worldMarkCompass.ts', m0549),
  describeModule('w0550', 'shared/world/wuxia/worldMarkCycle.ts', m0550),
  describeModule('w0551', 'shared/world/wuxia/worldMarkIndex.ts', m0551),
  describeModule('w0552', 'shared/world/wuxia/worldMarkTier.ts', m0552),
])

/** 目录条数（也就是本批世界内容模块数） */
export function worldModuleCount(): number { return WORLD_CONTENT.length }

/** 全部 key，按目录顺序 */
export function worldModuleKeys(): string[] { return WORLD_CONTENT.map((r) => r.key) }

/** 按 key 精确查表（未知给 null） */
export function worldModuleByKey(key: unknown): WorldContentEntry | null {
  if (typeof key !== 'string' || !/^w\d{4}$/.test(key)) return null
  const i = Number.parseInt(key.slice(1), 10)
  const row = WORLD_CONTENT[i - 1]
  return row && row.key === key ? row : null
}
