/**
 * 万象志目录（第 1—431 条）—— 由
 * .self-iteration/gen-orphan-catalog.mjs 从 .self-iteration/consumer-orphans.txt 生成，请勿手改。
 *
 * 这批 431 个模块原本各写各的、没有任何生产消费者。本文件把它们
 * 全部静态汇聚成一张表，供 client/ui/miscOrphanPanel.ts 现算玩家可见文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 展示文案全部从模块自身的静态表派生或 demo 自创，不进协议、不进存档。
 */
import {
  describeOrphan, orphanByKey, type OrphanEntry,
} from './orphanContentDescribe'
export type { OrphanEntry } from './orphanContentDescribe'

import * as m0001 from '../client/render/attackRhythm'
import * as m0002 from '../client/render/comboAccent'
import * as m0003 from '../client/render/facingTurn'
import * as m0004 from '../client/render/hitReaction'
import * as m0005 from '../client/render/skillRecovery'
import * as m0006 from '../client/ui/bagPageReadout'
import * as m0007 from '../client/ui/bandPins'
import * as m0008 from '../client/ui/buffTimers'
import * as m0009 from '../client/ui/cdRhythm'
import * as m0010 from '../client/ui/chatScroll'
import * as m0011 from '../client/ui/codexPanel'
import * as m0012 from '../client/ui/compassRose'
import * as m0013 from '../client/ui/craftCountAudit'
import * as m0014 from '../client/ui/damageStats'
import * as m0015 from '../client/ui/duelTempo'
import * as m0016 from '../client/ui/eliteMiniBlips'
import * as m0017 from '../client/ui/expBar'
import * as m0018 from '../client/ui/explorationLine'
import * as m0019 from '../client/ui/guidePriority'
import * as m0020 from '../client/ui/hpFlash'
import * as m0021 from '../client/ui/hudPrefsRows'
import * as m0022 from '../client/ui/inputBuffer'
import * as m0023 from '../client/ui/inputResponse'
import * as m0024 from '../client/ui/killFeed'
import * as m0025 from '../client/ui/killStreak'
import * as m0026 from '../client/ui/levelUpBanner'
import * as m0027 from '../client/ui/lifeGuide'
import * as m0028 from '../client/ui/lockSwitch'
import * as m0029 from '../client/ui/lowHpWarning'
import * as m0030 from '../client/ui/mapLayers'
import * as m0031 from '../client/ui/minimapCompass'
import * as m0032 from '../client/ui/minimapScaleBar'
import * as m0033 from '../client/ui/minimapZoneLabels'
import * as m0034 from '../client/ui/pageTurn'
import * as m0035 from '../client/ui/partyHud'
import * as m0036 from '../client/ui/pathGuide'
import * as m0037 from '../client/ui/pavingAudit'
import * as m0038 from '../client/ui/pinCluster'
import * as m0039 from '../client/ui/questArrow'
import * as m0040 from '../client/ui/rareEliteMark'
import * as m0041 from '../client/ui/routeLine'
import * as m0042 from '../client/ui/routeReadout'
import * as m0043 from '../client/ui/stickAssist'
import * as m0044 from '../client/ui/swipe'
import * as m0045 from '../client/ui/timeline'
import * as m0046 from '../client/ui/touchHold'
import * as m0047 from '../client/ui/touchLabels'
import * as m0048 from '../client/ui/tradePanelGuide'
import * as m0049 from '../client/ui/travelGuide'
import * as m0050 from '../client/ui/uiKeyGateReadout'
import * as m0051 from '../client/ui/worldMapZoom'
import * as m0052 from '../client/ui/worldMarkerOverlay'
import * as m0053 from '../client/ui/worldStatusRareElite'
import * as m0054 from '../client/ui/zoneBannerSub'
import * as m0055 from '../client/ui/zoneSummary'
import * as m0056 from './accuracy'
import * as m0057 from './achieveGuide'
import * as m0058 from './achieveView'
import * as m0059 from './aimFuzz'
import * as m0060 from './arenaLeaderboard'
import * as m0061 from './arenaMatch'
import * as m0062 from './arenaQueue'
import * as m0063 from './arenaSpectate'
import * as m0064 from './arenaSummary'
import * as m0065 from './auctionTrade'
import * as m0066 from './backstab'
import * as m0067 from './behavior/busyState'
import * as m0068 from './behavior/crowdDensity'
import * as m0069 from './behavior/dayNightSchedule'
import * as m0070 from './behavior/eventReaction'
import * as m0071 from './behavior/festivalBehavior'
import * as m0072 from './behavior/locationPreference'
import * as m0073 from './behavior/moodClock'
import * as m0074 from './behavior/npcBreath'
import * as m0075 from './behavior/npcGestureRhythm'
import * as m0076 from './behavior/npcMovementStyle'
import * as m0077 from './behavior/npcRestPlace'
import * as m0078 from './behavior/presenceState'
import * as m0079 from './behavior/weatherReaction'
import * as m0080 from './berserk'
import * as m0081 from './block'
import * as m0082 from './castBonus'
import * as m0083 from './codexLore'
import * as m0084 from './codexSeries'
import * as m0085 from './codexSummary'
import * as m0086 from './collisionSlide'
import * as m0087 from './comboBoundary'
import * as m0088 from './companion/arenaAdvice'
import * as m0089 from './companion/atlasAdvice'
import * as m0090 from './companion/bagAdvice'
import * as m0091 from './companion/bestiaryGuide'
import * as m0092 from './companion/bioGuide'
import * as m0093 from './companion/bossWindow'
import * as m0094 from './companion/bountyAdvice'
import * as m0095 from './companion/bountyProfit'
import * as m0096 from './companion/buyPlan'
import * as m0097 from './companion/chatGuide'
import * as m0098 from './companion/chronicleAdvice'
import * as m0099 from './companion/coastAdvice'
import * as m0100 from './companion/codexSetAdvice'
import * as m0101 from './companion/combatLogGuide'
import * as m0102 from './companion/comboAdvice'
import * as m0103 from './companion/companionIndex'
import * as m0104 from './companion/configGuide'
import * as m0105 from './companion/craftProfit'
import * as m0106 from './companion/critAdvice'
import * as m0107 from './companion/cycleGuide'
import * as m0108 from './companion/dailyBudget'
import * as m0109 from './companion/defenseAdvice'
import * as m0110 from './companion/desertAdvice'
import * as m0111 from './companion/discoveryPlan'
import * as m0112 from './companion/dpsEstimate'
import * as m0113 from './companion/dropTableAdvice'
import * as m0114 from './companion/dropValue'
import * as m0115 from './companion/duelAdvice'
import * as m0116 from './companion/dungeonAdvice'
import * as m0117 from './companion/dungeonValue'
import * as m0118 from './companion/durabilityAdvice'
import * as m0119 from './companion/eliteAdvice'
import * as m0120 from './companion/enhanceAdvice'
import * as m0121 from './companion/equipCompare'
import * as m0122 from './companion/equipSetAdvice'
import * as m0123 from './companion/eventAdvice'
import * as m0124 from './companion/factionGuide'
import * as m0125 from './companion/festivalAdvice'
import * as m0126 from './companion/festivalStoryAdvice'
import * as m0127 from './companion/fightSummary'
import * as m0128 from './companion/gateAdvice'
import * as m0129 from './companion/gatherRoute'
import * as m0130 from './companion/gatherYield'
import * as m0131 from './companion/gearSlotPlan'
import * as m0132 from './companion/guildAdvice'
import * as m0133 from './companion/healPriority'
import * as m0134 from './companion/homesteadAdvice'
import * as m0135 from './companion/interpBudget'
import * as m0136 from './companion/islandAdvice'
import * as m0137 from './companion/itemDetailAdvice'
import * as m0138 from './companion/legendAdvice'
import * as m0139 from './companion/levelRoadmap'
import * as m0140 from './companion/mapTileGuide'
import * as m0141 from './companion/materialAdvice'
import * as m0142 from './companion/mentorAdvice'
import * as m0143 from './companion/mobExpRank'
import * as m0144 from './companion/mountAdvice'
import * as m0145 from './companion/nameGuide'
import * as m0146 from './companion/networkBudget'
import * as m0147 from './companion/nextUnlock'
import * as m0148 from './companion/omenGuide'
import * as m0149 from './companion/partyAdvice'
import * as m0150 from './companion/passiveGuide'
import * as m0151 from './companion/petAdvice'
import * as m0152 from './companion/playerOverview'
import * as m0153 from './companion/powerTier'
import * as m0154 from './companion/priceSpread'
import * as m0155 from './companion/provinceAdvice'
import * as m0156 from './companion/qualityAdvice'
import * as m0157 from './companion/questAdvice'
import * as m0158 from './companion/rankAdvice'
import * as m0159 from './companion/rareEliteGuide'
import * as m0160 from './companion/regionAdvice'
import * as m0161 from './companion/reputationAdvice'
import * as m0162 from './companion/rideTaleGuide'
import * as m0163 from './companion/routeAdvice'
import * as m0164 from './companion/seasonAdvice'
import * as m0165 from './companion/sellPlan'
import * as m0166 from './companion/skillCadence'
import * as m0167 from './companion/skillInfoGuide'
import * as m0168 from './companion/statBreakdown'
import * as m0169 from './companion/statusPriority'
import * as m0170 from './companion/survivalEstimate'
import * as m0171 from './companion/talentRoute'
import * as m0172 from './companion/targetPriority'
import * as m0173 from './companion/teleportAdvice'
import * as m0174 from './companion/territoryAdvice'
import * as m0175 from './companion/timeAdvice'
import * as m0176 from './companion/titleAdvice'
import * as m0177 from './companion/travelChoice'
import * as m0178 from './companion/underworldAdvice'
import * as m0179 from './companion/weatherAdvice'
import * as m0180 from './companion/weatherMobAdvice'
import * as m0181 from './companion/worldBoundsGuide'
import * as m0182 from './companion/wuzhuFlow'
import * as m0183 from './companion/zoneMobGuide'
import * as m0184 from './cooldown'
import * as m0185 from './creekStationsAchv'
import * as m0186 from './damageVariance'
import * as m0187 from './dialogue/dialogueBranch'
import * as m0188 from './dialogue/dialogueChoice'
import * as m0189 from './dialogue/dialogueCondition'
import * as m0190 from './dialogue/dialogueConsequence'
import * as m0191 from './dialogue/dialogueFarewell'
import * as m0192 from './dialogue/dialogueGreeting'
import * as m0193 from './dialogue/dialogueInterject'
import * as m0194 from './dialogue/dialogueInterrupt'
import * as m0195 from './dialogue/dialogueMemory'
import * as m0196 from './dialogue/dialogueMood'
import * as m0197 from './dialogue/dialogueOption'
import * as m0198 from './dialogue/dialogueQuestion'
import * as m0199 from './dialogue/dialogueRegister'
import * as m0200 from './dialogue/dialogueRepetition'
import * as m0201 from './dialogue/dialogueReplyTime'
import * as m0202 from './dialogue/dialogueReturn'
import * as m0203 from './dialogue/dialogueSmallTalk'
import * as m0204 from './dialogue/dialogueTaboo'
import * as m0205 from './dialogue/dialogueToneShift'
import * as m0206 from './dialogue/dialogueTopic'
import * as m0207 from './dialogueview/dialogueAnswerStyle'
import * as m0208 from './dialogueview/dialogueBubble'
import * as m0209 from './dialogueview/dialogueDistance'
import * as m0210 from './dialogueview/dialogueEmphasis'
import * as m0211 from './dialogueview/dialogueFarewellVow'
import * as m0212 from './dialogueview/dialogueFinish'
import * as m0213 from './dialogueview/dialogueGaze'
import * as m0214 from './dialogueview/dialogueGesture'
import * as m0215 from './dialogueview/dialogueGreetingLayer'
import * as m0216 from './dialogueview/dialogueInterruptReply'
import * as m0217 from './dialogueview/dialogueLaugh'
import * as m0218 from './dialogueview/dialoguePaceCurve'
import * as m0219 from './dialogueview/dialogueQuestionChain'
import * as m0220 from './dialogueview/dialogueReturnGift'
import * as m0221 from './dialogueview/dialogueRumorAsk'
import * as m0222 from './dialogueview/dialogueSilence'
import * as m0223 from './dialogueview/dialogueSilenceBreak'
import * as m0224 from './dialogueview/dialogueTopicTaboo'
import * as m0225 from './dialogueview/dialogueTopicWeight'
import * as m0226 from './dialogueview/dialogueVolume'
import * as m0227 from './dialogueview/npcAccentStrength'
import * as m0228 from './dialogueview/npcDialogueAnchor'
import * as m0229 from './dialogueview/npcDialogueBranchView'
import * as m0230 from './dialogueview/npcDialogueFocus'
import * as m0231 from './dialogueview/npcDialoguePause'
import * as m0232 from './dialogueview/npcDialogueScroll'
import * as m0233 from './dialogueview/npcDialogueSpacing'
import * as m0234 from './dialogueview/npcEmote'
import * as m0235 from './dialogueview/npcFarewellGesture'
import * as m0236 from './dialogueview/npcGazeDuration'
import * as m0237 from './dialogueview/npcLetter'
import * as m0238 from './dialogueview/npcResponseDelay'
import * as m0239 from './dialogueview/npcWhisper'
import * as m0240 from './diminishing'
import * as m0241 from './domain/player/profileMigration'
import * as m0242 from './dungeonBoss'
import * as m0243 from './dungeonDaily'
import * as m0244 from './dungeonGuide'
import * as m0245 from './dungeonParty'
import * as m0246 from './dungeonSettlement'
import * as m0247 from './dynamicWorld'
import * as m0248 from './economyText'
import * as m0249 from './eventReward'
import * as m0250 from './execute'
import * as m0251 from './explorationCompass'
import * as m0252 from './frostburn'
import * as m0253 from './gatherGuide'
import * as m0254 from './gatherTierLabel'
import * as m0255 from './gatherTierSummary'
import * as m0256 from './gearScore'
import * as m0257 from './guildFunds'
import * as m0258 from './guildJoin'
import * as m0259 from './guildMilestone'
import * as m0260 from './guildSummary'
import * as m0261 from './guildTasks'
import * as m0262 from './healPickAudit'
import * as m0263 from './homestead/visits'
import * as m0264 from './immunity'
import * as m0265 from './jianghu/apprenticeship'
import * as m0266 from './jianghu/assassinContract'
import * as m0267 from './jianghu/blackMarket'
import * as m0268 from './jianghu/bountyBoardRank'
import * as m0269 from './jianghu/bountyEscort'
import * as m0270 from './jianghu/bountyNegotiate'
import * as m0271 from './jianghu/informantNetwork'
import * as m0272 from './jianghu/jianghuDebt'
import * as m0273 from './jianghu/jianghuStanding'
import * as m0274 from './jianghu/merchantBarter'
import * as m0275 from './jianghu/reputationAttitude'
import * as m0276 from './jianghu/reputationTier'
import * as m0277 from './jianghu/rewardClaim'
import * as m0278 from './jianghu/secretCode'
import * as m0279 from './jianghu/sectAlliance'
import * as m0280 from './jianghu/sectAnniversary'
import * as m0281 from './jianghu/sectBrotherhood'
import * as m0282 from './jianghu/sectDoctrine'
import * as m0283 from './jianghu/sectEnvoy'
import * as m0284 from './jianghu/sectInfluenceTrend'
import * as m0285 from './jianghu/sectLevy'
import * as m0286 from './jianghu/sectNeutrality'
import * as m0287 from './jianghu/sectRank'
import * as m0288 from './jianghu/sectRitual'
import * as m0289 from './jianghu/sectRule'
import * as m0290 from './jianghu/smuggleRoute'
import * as m0291 from './jianghu/tavernInquire'
import * as m0292 from './killHeal'
import * as m0293 from './lifeEconomy'
import * as m0294 from './lifeGrowth'
import * as m0295 from './lifeQuality'
import * as m0296 from './lifesteal'
import * as m0297 from './magicResist'
import * as m0298 from './moveDynamics'
import * as m0299 from './multihit'
import * as m0300 from './nodeTierColor'
import * as m0301 from './npc/npcAge'
import * as m0302 from './npc/npcAppearance'
import * as m0303 from './npc/npcAura'
import * as m0304 from './npc/npcBirthmark'
import * as m0305 from './npc/npcBond'
import * as m0306 from './npc/npcBondDecay'
import * as m0307 from './npc/npcCatchphrase'
import * as m0308 from './npc/npcClothing'
import * as m0309 from './npc/npcCollection'
import * as m0310 from './npc/npcCouples'
import * as m0311 from './npc/npcDialect'
import * as m0312 from './npc/npcDisciple'
import * as m0313 from './npc/npcDream'
import * as m0314 from './npc/npcEnemyList'
import * as m0315 from './npc/npcEyeColor'
import * as m0316 from './npc/npcFacialHair'
import * as m0317 from './npc/npcFamily'
import * as m0318 from './npc/npcFear'
import * as m0319 from './npc/npcFestivalWish'
import * as m0320 from './npc/npcFriendCircle'
import * as m0321 from './npc/npcHabit'
import * as m0322 from './npc/npcHairStyle'
import * as m0323 from './npc/npcHeight'
import * as m0324 from './npc/npcHobby'
import * as m0325 from './npc/npcHome'
import * as m0326 from './npc/npcIntro'
import * as m0327 from './npc/npcLegacy'
import * as m0328 from './npc/npcMentorChain'
import * as m0329 from './npc/npcMoodReason'
import * as m0330 from './npc/npcMotto'
import * as m0331 from './npc/npcMount'
import * as m0332 from './npc/npcNameStyle'
import * as m0333 from './npc/npcOath'
import * as m0334 from './npc/npcOrigin'
import * as m0335 from './npc/npcPatron'
import * as m0336 from './npc/npcPet'
import * as m0337 from './npc/npcPortrait'
import * as m0338 from './npc/npcPosture'
import * as m0339 from './npc/npcRecommend'
import * as m0340 from './npc/npcRegret'
import * as m0341 from './npc/npcReputationLine'
import * as m0342 from './npc/npcReunion'
import * as m0343 from './npc/npcRivalry'
import * as m0344 from './npc/npcScar'
import * as m0345 from './npc/npcScent'
import * as m0346 from './npc/npcSeasonGreeting'
import * as m0347 from './npc/npcSecretPast'
import * as m0348 from './npc/npcSectArt'
import * as m0349 from './npc/npcSignaturePose'
import * as m0350 from './npc/npcSilhouette'
import * as m0351 from './npc/npcTattoo'
import * as m0352 from './npc/npcTitle'
import * as m0353 from './npc/npcTitleBadge'
import * as m0354 from './npc/npcTrait'
import * as m0355 from './npc/npcTrustGate'
import * as m0356 from './npc/npcVoice'
import * as m0357 from './npc/npcVoicePrint'
import * as m0358 from './npc/npcWeapon'
import * as m0359 from './overheal'
import * as m0360 from './pathPullAudit'
import * as m0361 from './paybackGuide'
import * as m0362 from './poisonSpread'
import * as m0363 from './protocolFuzzReport'
import * as m0364 from './purchaseGuide'
import * as m0365 from './questView'
import * as m0366 from './rareEliteStat'
import * as m0367 from './reflect'
import * as m0368 from './relation/acquaintanceMap'
import * as m0369 from './relation/affinityStage'
import * as m0370 from './relation/biographyExtra'
import * as m0371 from './relation/favorExchange'
import * as m0372 from './relation/feudGraph'
import * as m0373 from './relation/giftBundle'
import * as m0374 from './relation/gossipNetwork'
import * as m0375 from './relation/relationChain'
import * as m0376 from './relation/trustLevel'
import * as m0377 from './rumor/codeWord'
import * as m0378 from './rumor/intelMarket'
import * as m0379 from './rumor/legendTale'
import * as m0380 from './rumor/newsBulletin'
import * as m0381 from './rumor/npcGossipDigest'
import * as m0382 from './rumor/npcIntelValue'
import * as m0383 from './rumor/npcOmen'
import * as m0384 from './rumor/npcRumorAudience'
import * as m0385 from './rumor/npcRumorEcho'
import * as m0386 from './rumor/npcRumorImpact'
import * as m0387 from './rumor/npcRumorLedger'
import * as m0388 from './rumor/npcRumorOrigin'
import * as m0389 from './rumor/npcRumorReward'
import * as m0390 from './rumor/npcRumorSummary'
import * as m0391 from './rumor/npcRumorTiming'
import * as m0392 from './rumor/npcRumorVerify'
import * as m0393 from './rumor/npcSecretHold'
import * as m0394 from './rumor/npcTaleTell'
import * as m0395 from './rumor/rumorChainExtra'
import * as m0396 from './rumor/rumorSpread'
import * as m0397 from './rumor/rumorTrust'
import * as m0398 from './rumor/secretLedger'
import * as m0399 from './rumor/tavernTale'
import * as m0400 from './rumor/whisperNetwork'
import * as m0401 from './shieldBurst'
import * as m0402 from './softCap'
import * as m0403 from './soulLink'
import * as m0404 from './splash'
import * as m0405 from './stallTrade'
import * as m0406 from './statusDuration'
import * as m0407 from './statusResist'
import * as m0408 from './statusStackFuzzAudit'
import * as m0409 from './statusStackFuzzReplay'
import * as m0410 from './storyQuestIntegrity'
import * as m0411 from './storyQuestView'
import * as m0412 from './talentPreset'
import * as m0413 from './taunt'
import * as m0414 from './testAudit'
import * as m0415 from './tradeGuide'
import * as m0416 from './tradeReputation'
import * as m0417 from './worldnpc/npcAtWaystation'
import * as m0418 from './worldnpc/npcCaravan'
import * as m0419 from './worldnpc/npcErrand'
import * as m0420 from './worldnpc/npcFestivalGather'
import * as m0421 from './worldnpc/npcHabitualPlace'
import * as m0422 from './worldnpc/npcHideout'
import * as m0423 from './worldnpc/npcHomeRegion'
import * as m0424 from './worldnpc/npcMeetingSpot'
import * as m0425 from './worldnpc/npcPresenceHint'
import * as m0426 from './worldnpc/npcRoute'
import * as m0427 from './worldnpc/npcSeasonRoute'
import * as m0428 from './worldnpc/npcTerritory'
import * as m0429 from './worldnpc/npcTravelCompanion'
import * as m0430 from './worldnpc/npcTravelPlan'
import * as m0431 from './zonePrepHint'

/** 按审计清单顺序排列，索引即条目序号 - 1 */
export const MISC_ORPHAN_CATALOG: readonly OrphanEntry[] = Object.freeze([
  describeOrphan('m0001', 'client/render/attackRhythm.ts', m0001),
  describeOrphan('m0002', 'client/render/comboAccent.ts', m0002),
  describeOrphan('m0003', 'client/render/facingTurn.ts', m0003),
  describeOrphan('m0004', 'client/render/hitReaction.ts', m0004),
  describeOrphan('m0005', 'client/render/skillRecovery.ts', m0005),
  describeOrphan('m0006', 'client/ui/bagPageReadout.ts', m0006),
  describeOrphan('m0007', 'client/ui/bandPins.ts', m0007),
  describeOrphan('m0008', 'client/ui/buffTimers.ts', m0008),
  describeOrphan('m0009', 'client/ui/cdRhythm.ts', m0009),
  describeOrphan('m0010', 'client/ui/chatScroll.ts', m0010),
  describeOrphan('m0011', 'client/ui/codexPanel.ts', m0011),
  describeOrphan('m0012', 'client/ui/compassRose.ts', m0012),
  describeOrphan('m0013', 'client/ui/craftCountAudit.ts', m0013),
  describeOrphan('m0014', 'client/ui/damageStats.ts', m0014),
  describeOrphan('m0015', 'client/ui/duelTempo.ts', m0015),
  describeOrphan('m0016', 'client/ui/eliteMiniBlips.ts', m0016),
  describeOrphan('m0017', 'client/ui/expBar.ts', m0017),
  describeOrphan('m0018', 'client/ui/explorationLine.ts', m0018),
  describeOrphan('m0019', 'client/ui/guidePriority.ts', m0019),
  describeOrphan('m0020', 'client/ui/hpFlash.ts', m0020),
  describeOrphan('m0021', 'client/ui/hudPrefsRows.ts', m0021),
  describeOrphan('m0022', 'client/ui/inputBuffer.ts', m0022),
  describeOrphan('m0023', 'client/ui/inputResponse.ts', m0023),
  describeOrphan('m0024', 'client/ui/killFeed.ts', m0024),
  describeOrphan('m0025', 'client/ui/killStreak.ts', m0025),
  describeOrphan('m0026', 'client/ui/levelUpBanner.ts', m0026),
  describeOrphan('m0027', 'client/ui/lifeGuide.ts', m0027),
  describeOrphan('m0028', 'client/ui/lockSwitch.ts', m0028),
  describeOrphan('m0029', 'client/ui/lowHpWarning.ts', m0029),
  describeOrphan('m0030', 'client/ui/mapLayers.ts', m0030),
  describeOrphan('m0031', 'client/ui/minimapCompass.ts', m0031),
  describeOrphan('m0032', 'client/ui/minimapScaleBar.ts', m0032),
  describeOrphan('m0033', 'client/ui/minimapZoneLabels.ts', m0033),
  describeOrphan('m0034', 'client/ui/pageTurn.ts', m0034),
  describeOrphan('m0035', 'client/ui/partyHud.ts', m0035),
  describeOrphan('m0036', 'client/ui/pathGuide.ts', m0036),
  describeOrphan('m0037', 'client/ui/pavingAudit.ts', m0037),
  describeOrphan('m0038', 'client/ui/pinCluster.ts', m0038),
  describeOrphan('m0039', 'client/ui/questArrow.ts', m0039),
  describeOrphan('m0040', 'client/ui/rareEliteMark.ts', m0040),
  describeOrphan('m0041', 'client/ui/routeLine.ts', m0041),
  describeOrphan('m0042', 'client/ui/routeReadout.ts', m0042),
  describeOrphan('m0043', 'client/ui/stickAssist.ts', m0043),
  describeOrphan('m0044', 'client/ui/swipe.ts', m0044),
  describeOrphan('m0045', 'client/ui/timeline.ts', m0045),
  describeOrphan('m0046', 'client/ui/touchHold.ts', m0046),
  describeOrphan('m0047', 'client/ui/touchLabels.ts', m0047),
  describeOrphan('m0048', 'client/ui/tradePanelGuide.ts', m0048),
  describeOrphan('m0049', 'client/ui/travelGuide.ts', m0049),
  describeOrphan('m0050', 'client/ui/uiKeyGateReadout.ts', m0050),
  describeOrphan('m0051', 'client/ui/worldMapZoom.ts', m0051),
  describeOrphan('m0052', 'client/ui/worldMarkerOverlay.ts', m0052),
  describeOrphan('m0053', 'client/ui/worldStatusRareElite.ts', m0053),
  describeOrphan('m0054', 'client/ui/zoneBannerSub.ts', m0054),
  describeOrphan('m0055', 'client/ui/zoneSummary.ts', m0055),
  describeOrphan('m0056', 'shared/accuracy.ts', m0056),
  describeOrphan('m0057', 'shared/achieveGuide.ts', m0057),
  describeOrphan('m0058', 'shared/achieveView.ts', m0058),
  describeOrphan('m0059', 'shared/aimFuzz.ts', m0059),
  describeOrphan('m0060', 'shared/arenaLeaderboard.ts', m0060),
  describeOrphan('m0061', 'shared/arenaMatch.ts', m0061),
  describeOrphan('m0062', 'shared/arenaQueue.ts', m0062),
  describeOrphan('m0063', 'shared/arenaSpectate.ts', m0063),
  describeOrphan('m0064', 'shared/arenaSummary.ts', m0064),
  describeOrphan('m0065', 'shared/auctionTrade.ts', m0065),
  describeOrphan('m0066', 'shared/backstab.ts', m0066),
  describeOrphan('m0067', 'shared/behavior/busyState.ts', m0067),
  describeOrphan('m0068', 'shared/behavior/crowdDensity.ts', m0068),
  describeOrphan('m0069', 'shared/behavior/dayNightSchedule.ts', m0069),
  describeOrphan('m0070', 'shared/behavior/eventReaction.ts', m0070),
  describeOrphan('m0071', 'shared/behavior/festivalBehavior.ts', m0071),
  describeOrphan('m0072', 'shared/behavior/locationPreference.ts', m0072),
  describeOrphan('m0073', 'shared/behavior/moodClock.ts', m0073),
  describeOrphan('m0074', 'shared/behavior/npcBreath.ts', m0074),
  describeOrphan('m0075', 'shared/behavior/npcGestureRhythm.ts', m0075),
  describeOrphan('m0076', 'shared/behavior/npcMovementStyle.ts', m0076),
  describeOrphan('m0077', 'shared/behavior/npcRestPlace.ts', m0077),
  describeOrphan('m0078', 'shared/behavior/presenceState.ts', m0078),
  describeOrphan('m0079', 'shared/behavior/weatherReaction.ts', m0079),
  describeOrphan('m0080', 'shared/berserk.ts', m0080),
  describeOrphan('m0081', 'shared/block.ts', m0081),
  describeOrphan('m0082', 'shared/castBonus.ts', m0082),
  describeOrphan('m0083', 'shared/codexLore.ts', m0083),
  describeOrphan('m0084', 'shared/codexSeries.ts', m0084),
  describeOrphan('m0085', 'shared/codexSummary.ts', m0085),
  describeOrphan('m0086', 'shared/collisionSlide.ts', m0086),
  describeOrphan('m0087', 'shared/comboBoundary.ts', m0087),
  describeOrphan('m0088', 'shared/companion/arenaAdvice.ts', m0088),
  describeOrphan('m0089', 'shared/companion/atlasAdvice.ts', m0089),
  describeOrphan('m0090', 'shared/companion/bagAdvice.ts', m0090),
  describeOrphan('m0091', 'shared/companion/bestiaryGuide.ts', m0091),
  describeOrphan('m0092', 'shared/companion/bioGuide.ts', m0092),
  describeOrphan('m0093', 'shared/companion/bossWindow.ts', m0093),
  describeOrphan('m0094', 'shared/companion/bountyAdvice.ts', m0094),
  describeOrphan('m0095', 'shared/companion/bountyProfit.ts', m0095),
  describeOrphan('m0096', 'shared/companion/buyPlan.ts', m0096),
  describeOrphan('m0097', 'shared/companion/chatGuide.ts', m0097),
  describeOrphan('m0098', 'shared/companion/chronicleAdvice.ts', m0098),
  describeOrphan('m0099', 'shared/companion/coastAdvice.ts', m0099),
  describeOrphan('m0100', 'shared/companion/codexSetAdvice.ts', m0100),
  describeOrphan('m0101', 'shared/companion/combatLogGuide.ts', m0101),
  describeOrphan('m0102', 'shared/companion/comboAdvice.ts', m0102),
  describeOrphan('m0103', 'shared/companion/companionIndex.ts', m0103),
  describeOrphan('m0104', 'shared/companion/configGuide.ts', m0104),
  describeOrphan('m0105', 'shared/companion/craftProfit.ts', m0105),
  describeOrphan('m0106', 'shared/companion/critAdvice.ts', m0106),
  describeOrphan('m0107', 'shared/companion/cycleGuide.ts', m0107),
  describeOrphan('m0108', 'shared/companion/dailyBudget.ts', m0108),
  describeOrphan('m0109', 'shared/companion/defenseAdvice.ts', m0109),
  describeOrphan('m0110', 'shared/companion/desertAdvice.ts', m0110),
  describeOrphan('m0111', 'shared/companion/discoveryPlan.ts', m0111),
  describeOrphan('m0112', 'shared/companion/dpsEstimate.ts', m0112),
  describeOrphan('m0113', 'shared/companion/dropTableAdvice.ts', m0113),
  describeOrphan('m0114', 'shared/companion/dropValue.ts', m0114),
  describeOrphan('m0115', 'shared/companion/duelAdvice.ts', m0115),
  describeOrphan('m0116', 'shared/companion/dungeonAdvice.ts', m0116),
  describeOrphan('m0117', 'shared/companion/dungeonValue.ts', m0117),
  describeOrphan('m0118', 'shared/companion/durabilityAdvice.ts', m0118),
  describeOrphan('m0119', 'shared/companion/eliteAdvice.ts', m0119),
  describeOrphan('m0120', 'shared/companion/enhanceAdvice.ts', m0120),
  describeOrphan('m0121', 'shared/companion/equipCompare.ts', m0121),
  describeOrphan('m0122', 'shared/companion/equipSetAdvice.ts', m0122),
  describeOrphan('m0123', 'shared/companion/eventAdvice.ts', m0123),
  describeOrphan('m0124', 'shared/companion/factionGuide.ts', m0124),
  describeOrphan('m0125', 'shared/companion/festivalAdvice.ts', m0125),
  describeOrphan('m0126', 'shared/companion/festivalStoryAdvice.ts', m0126),
  describeOrphan('m0127', 'shared/companion/fightSummary.ts', m0127),
  describeOrphan('m0128', 'shared/companion/gateAdvice.ts', m0128),
  describeOrphan('m0129', 'shared/companion/gatherRoute.ts', m0129),
  describeOrphan('m0130', 'shared/companion/gatherYield.ts', m0130),
  describeOrphan('m0131', 'shared/companion/gearSlotPlan.ts', m0131),
  describeOrphan('m0132', 'shared/companion/guildAdvice.ts', m0132),
  describeOrphan('m0133', 'shared/companion/healPriority.ts', m0133),
  describeOrphan('m0134', 'shared/companion/homesteadAdvice.ts', m0134),
  describeOrphan('m0135', 'shared/companion/interpBudget.ts', m0135),
  describeOrphan('m0136', 'shared/companion/islandAdvice.ts', m0136),
  describeOrphan('m0137', 'shared/companion/itemDetailAdvice.ts', m0137),
  describeOrphan('m0138', 'shared/companion/legendAdvice.ts', m0138),
  describeOrphan('m0139', 'shared/companion/levelRoadmap.ts', m0139),
  describeOrphan('m0140', 'shared/companion/mapTileGuide.ts', m0140),
  describeOrphan('m0141', 'shared/companion/materialAdvice.ts', m0141),
  describeOrphan('m0142', 'shared/companion/mentorAdvice.ts', m0142),
  describeOrphan('m0143', 'shared/companion/mobExpRank.ts', m0143),
  describeOrphan('m0144', 'shared/companion/mountAdvice.ts', m0144),
  describeOrphan('m0145', 'shared/companion/nameGuide.ts', m0145),
  describeOrphan('m0146', 'shared/companion/networkBudget.ts', m0146),
  describeOrphan('m0147', 'shared/companion/nextUnlock.ts', m0147),
  describeOrphan('m0148', 'shared/companion/omenGuide.ts', m0148),
  describeOrphan('m0149', 'shared/companion/partyAdvice.ts', m0149),
  describeOrphan('m0150', 'shared/companion/passiveGuide.ts', m0150),
  describeOrphan('m0151', 'shared/companion/petAdvice.ts', m0151),
  describeOrphan('m0152', 'shared/companion/playerOverview.ts', m0152),
  describeOrphan('m0153', 'shared/companion/powerTier.ts', m0153),
  describeOrphan('m0154', 'shared/companion/priceSpread.ts', m0154),
  describeOrphan('m0155', 'shared/companion/provinceAdvice.ts', m0155),
  describeOrphan('m0156', 'shared/companion/qualityAdvice.ts', m0156),
  describeOrphan('m0157', 'shared/companion/questAdvice.ts', m0157),
  describeOrphan('m0158', 'shared/companion/rankAdvice.ts', m0158),
  describeOrphan('m0159', 'shared/companion/rareEliteGuide.ts', m0159),
  describeOrphan('m0160', 'shared/companion/regionAdvice.ts', m0160),
  describeOrphan('m0161', 'shared/companion/reputationAdvice.ts', m0161),
  describeOrphan('m0162', 'shared/companion/rideTaleGuide.ts', m0162),
  describeOrphan('m0163', 'shared/companion/routeAdvice.ts', m0163),
  describeOrphan('m0164', 'shared/companion/seasonAdvice.ts', m0164),
  describeOrphan('m0165', 'shared/companion/sellPlan.ts', m0165),
  describeOrphan('m0166', 'shared/companion/skillCadence.ts', m0166),
  describeOrphan('m0167', 'shared/companion/skillInfoGuide.ts', m0167),
  describeOrphan('m0168', 'shared/companion/statBreakdown.ts', m0168),
  describeOrphan('m0169', 'shared/companion/statusPriority.ts', m0169),
  describeOrphan('m0170', 'shared/companion/survivalEstimate.ts', m0170),
  describeOrphan('m0171', 'shared/companion/talentRoute.ts', m0171),
  describeOrphan('m0172', 'shared/companion/targetPriority.ts', m0172),
  describeOrphan('m0173', 'shared/companion/teleportAdvice.ts', m0173),
  describeOrphan('m0174', 'shared/companion/territoryAdvice.ts', m0174),
  describeOrphan('m0175', 'shared/companion/timeAdvice.ts', m0175),
  describeOrphan('m0176', 'shared/companion/titleAdvice.ts', m0176),
  describeOrphan('m0177', 'shared/companion/travelChoice.ts', m0177),
  describeOrphan('m0178', 'shared/companion/underworldAdvice.ts', m0178),
  describeOrphan('m0179', 'shared/companion/weatherAdvice.ts', m0179),
  describeOrphan('m0180', 'shared/companion/weatherMobAdvice.ts', m0180),
  describeOrphan('m0181', 'shared/companion/worldBoundsGuide.ts', m0181),
  describeOrphan('m0182', 'shared/companion/wuzhuFlow.ts', m0182),
  describeOrphan('m0183', 'shared/companion/zoneMobGuide.ts', m0183),
  describeOrphan('m0184', 'shared/cooldown.ts', m0184),
  describeOrphan('m0185', 'shared/creekStationsAchv.ts', m0185),
  describeOrphan('m0186', 'shared/damageVariance.ts', m0186),
  describeOrphan('m0187', 'shared/dialogue/dialogueBranch.ts', m0187),
  describeOrphan('m0188', 'shared/dialogue/dialogueChoice.ts', m0188),
  describeOrphan('m0189', 'shared/dialogue/dialogueCondition.ts', m0189),
  describeOrphan('m0190', 'shared/dialogue/dialogueConsequence.ts', m0190),
  describeOrphan('m0191', 'shared/dialogue/dialogueFarewell.ts', m0191),
  describeOrphan('m0192', 'shared/dialogue/dialogueGreeting.ts', m0192),
  describeOrphan('m0193', 'shared/dialogue/dialogueInterject.ts', m0193),
  describeOrphan('m0194', 'shared/dialogue/dialogueInterrupt.ts', m0194),
  describeOrphan('m0195', 'shared/dialogue/dialogueMemory.ts', m0195),
  describeOrphan('m0196', 'shared/dialogue/dialogueMood.ts', m0196),
  describeOrphan('m0197', 'shared/dialogue/dialogueOption.ts', m0197),
  describeOrphan('m0198', 'shared/dialogue/dialogueQuestion.ts', m0198),
  describeOrphan('m0199', 'shared/dialogue/dialogueRegister.ts', m0199),
  describeOrphan('m0200', 'shared/dialogue/dialogueRepetition.ts', m0200),
  describeOrphan('m0201', 'shared/dialogue/dialogueReplyTime.ts', m0201),
  describeOrphan('m0202', 'shared/dialogue/dialogueReturn.ts', m0202),
  describeOrphan('m0203', 'shared/dialogue/dialogueSmallTalk.ts', m0203),
  describeOrphan('m0204', 'shared/dialogue/dialogueTaboo.ts', m0204),
  describeOrphan('m0205', 'shared/dialogue/dialogueToneShift.ts', m0205),
  describeOrphan('m0206', 'shared/dialogue/dialogueTopic.ts', m0206),
  describeOrphan('m0207', 'shared/dialogueview/dialogueAnswerStyle.ts', m0207),
  describeOrphan('m0208', 'shared/dialogueview/dialogueBubble.ts', m0208),
  describeOrphan('m0209', 'shared/dialogueview/dialogueDistance.ts', m0209),
  describeOrphan('m0210', 'shared/dialogueview/dialogueEmphasis.ts', m0210),
  describeOrphan('m0211', 'shared/dialogueview/dialogueFarewellVow.ts', m0211),
  describeOrphan('m0212', 'shared/dialogueview/dialogueFinish.ts', m0212),
  describeOrphan('m0213', 'shared/dialogueview/dialogueGaze.ts', m0213),
  describeOrphan('m0214', 'shared/dialogueview/dialogueGesture.ts', m0214),
  describeOrphan('m0215', 'shared/dialogueview/dialogueGreetingLayer.ts', m0215),
  describeOrphan('m0216', 'shared/dialogueview/dialogueInterruptReply.ts', m0216),
  describeOrphan('m0217', 'shared/dialogueview/dialogueLaugh.ts', m0217),
  describeOrphan('m0218', 'shared/dialogueview/dialoguePaceCurve.ts', m0218),
  describeOrphan('m0219', 'shared/dialogueview/dialogueQuestionChain.ts', m0219),
  describeOrphan('m0220', 'shared/dialogueview/dialogueReturnGift.ts', m0220),
  describeOrphan('m0221', 'shared/dialogueview/dialogueRumorAsk.ts', m0221),
  describeOrphan('m0222', 'shared/dialogueview/dialogueSilence.ts', m0222),
  describeOrphan('m0223', 'shared/dialogueview/dialogueSilenceBreak.ts', m0223),
  describeOrphan('m0224', 'shared/dialogueview/dialogueTopicTaboo.ts', m0224),
  describeOrphan('m0225', 'shared/dialogueview/dialogueTopicWeight.ts', m0225),
  describeOrphan('m0226', 'shared/dialogueview/dialogueVolume.ts', m0226),
  describeOrphan('m0227', 'shared/dialogueview/npcAccentStrength.ts', m0227),
  describeOrphan('m0228', 'shared/dialogueview/npcDialogueAnchor.ts', m0228),
  describeOrphan('m0229', 'shared/dialogueview/npcDialogueBranchView.ts', m0229),
  describeOrphan('m0230', 'shared/dialogueview/npcDialogueFocus.ts', m0230),
  describeOrphan('m0231', 'shared/dialogueview/npcDialoguePause.ts', m0231),
  describeOrphan('m0232', 'shared/dialogueview/npcDialogueScroll.ts', m0232),
  describeOrphan('m0233', 'shared/dialogueview/npcDialogueSpacing.ts', m0233),
  describeOrphan('m0234', 'shared/dialogueview/npcEmote.ts', m0234),
  describeOrphan('m0235', 'shared/dialogueview/npcFarewellGesture.ts', m0235),
  describeOrphan('m0236', 'shared/dialogueview/npcGazeDuration.ts', m0236),
  describeOrphan('m0237', 'shared/dialogueview/npcLetter.ts', m0237),
  describeOrphan('m0238', 'shared/dialogueview/npcResponseDelay.ts', m0238),
  describeOrphan('m0239', 'shared/dialogueview/npcWhisper.ts', m0239),
  describeOrphan('m0240', 'shared/diminishing.ts', m0240),
  describeOrphan('m0241', 'shared/domain/player/profileMigration.ts', m0241),
  describeOrphan('m0242', 'shared/dungeonBoss.ts', m0242),
  describeOrphan('m0243', 'shared/dungeonDaily.ts', m0243),
  describeOrphan('m0244', 'shared/dungeonGuide.ts', m0244),
  describeOrphan('m0245', 'shared/dungeonParty.ts', m0245),
  describeOrphan('m0246', 'shared/dungeonSettlement.ts', m0246),
  describeOrphan('m0247', 'shared/dynamicWorld.ts', m0247),
  describeOrphan('m0248', 'shared/economyText.ts', m0248),
  describeOrphan('m0249', 'shared/eventReward.ts', m0249),
  describeOrphan('m0250', 'shared/execute.ts', m0250),
  describeOrphan('m0251', 'shared/explorationCompass.ts', m0251),
  describeOrphan('m0252', 'shared/frostburn.ts', m0252),
  describeOrphan('m0253', 'shared/gatherGuide.ts', m0253),
  describeOrphan('m0254', 'shared/gatherTierLabel.ts', m0254),
  describeOrphan('m0255', 'shared/gatherTierSummary.ts', m0255),
  describeOrphan('m0256', 'shared/gearScore.ts', m0256),
  describeOrphan('m0257', 'shared/guildFunds.ts', m0257),
  describeOrphan('m0258', 'shared/guildJoin.ts', m0258),
  describeOrphan('m0259', 'shared/guildMilestone.ts', m0259),
  describeOrphan('m0260', 'shared/guildSummary.ts', m0260),
  describeOrphan('m0261', 'shared/guildTasks.ts', m0261),
  describeOrphan('m0262', 'shared/healPickAudit.ts', m0262),
  describeOrphan('m0263', 'shared/homestead/visits.ts', m0263),
  describeOrphan('m0264', 'shared/immunity.ts', m0264),
  describeOrphan('m0265', 'shared/jianghu/apprenticeship.ts', m0265),
  describeOrphan('m0266', 'shared/jianghu/assassinContract.ts', m0266),
  describeOrphan('m0267', 'shared/jianghu/blackMarket.ts', m0267),
  describeOrphan('m0268', 'shared/jianghu/bountyBoardRank.ts', m0268),
  describeOrphan('m0269', 'shared/jianghu/bountyEscort.ts', m0269),
  describeOrphan('m0270', 'shared/jianghu/bountyNegotiate.ts', m0270),
  describeOrphan('m0271', 'shared/jianghu/informantNetwork.ts', m0271),
  describeOrphan('m0272', 'shared/jianghu/jianghuDebt.ts', m0272),
  describeOrphan('m0273', 'shared/jianghu/jianghuStanding.ts', m0273),
  describeOrphan('m0274', 'shared/jianghu/merchantBarter.ts', m0274),
  describeOrphan('m0275', 'shared/jianghu/reputationAttitude.ts', m0275),
  describeOrphan('m0276', 'shared/jianghu/reputationTier.ts', m0276),
  describeOrphan('m0277', 'shared/jianghu/rewardClaim.ts', m0277),
  describeOrphan('m0278', 'shared/jianghu/secretCode.ts', m0278),
  describeOrphan('m0279', 'shared/jianghu/sectAlliance.ts', m0279),
  describeOrphan('m0280', 'shared/jianghu/sectAnniversary.ts', m0280),
  describeOrphan('m0281', 'shared/jianghu/sectBrotherhood.ts', m0281),
  describeOrphan('m0282', 'shared/jianghu/sectDoctrine.ts', m0282),
  describeOrphan('m0283', 'shared/jianghu/sectEnvoy.ts', m0283),
  describeOrphan('m0284', 'shared/jianghu/sectInfluenceTrend.ts', m0284),
  describeOrphan('m0285', 'shared/jianghu/sectLevy.ts', m0285),
  describeOrphan('m0286', 'shared/jianghu/sectNeutrality.ts', m0286),
  describeOrphan('m0287', 'shared/jianghu/sectRank.ts', m0287),
  describeOrphan('m0288', 'shared/jianghu/sectRitual.ts', m0288),
  describeOrphan('m0289', 'shared/jianghu/sectRule.ts', m0289),
  describeOrphan('m0290', 'shared/jianghu/smuggleRoute.ts', m0290),
  describeOrphan('m0291', 'shared/jianghu/tavernInquire.ts', m0291),
  describeOrphan('m0292', 'shared/killHeal.ts', m0292),
  describeOrphan('m0293', 'shared/lifeEconomy.ts', m0293),
  describeOrphan('m0294', 'shared/lifeGrowth.ts', m0294),
  describeOrphan('m0295', 'shared/lifeQuality.ts', m0295),
  describeOrphan('m0296', 'shared/lifesteal.ts', m0296),
  describeOrphan('m0297', 'shared/magicResist.ts', m0297),
  describeOrphan('m0298', 'shared/moveDynamics.ts', m0298),
  describeOrphan('m0299', 'shared/multihit.ts', m0299),
  describeOrphan('m0300', 'shared/nodeTierColor.ts', m0300),
  describeOrphan('m0301', 'shared/npc/npcAge.ts', m0301),
  describeOrphan('m0302', 'shared/npc/npcAppearance.ts', m0302),
  describeOrphan('m0303', 'shared/npc/npcAura.ts', m0303),
  describeOrphan('m0304', 'shared/npc/npcBirthmark.ts', m0304),
  describeOrphan('m0305', 'shared/npc/npcBond.ts', m0305),
  describeOrphan('m0306', 'shared/npc/npcBondDecay.ts', m0306),
  describeOrphan('m0307', 'shared/npc/npcCatchphrase.ts', m0307),
  describeOrphan('m0308', 'shared/npc/npcClothing.ts', m0308),
  describeOrphan('m0309', 'shared/npc/npcCollection.ts', m0309),
  describeOrphan('m0310', 'shared/npc/npcCouples.ts', m0310),
  describeOrphan('m0311', 'shared/npc/npcDialect.ts', m0311),
  describeOrphan('m0312', 'shared/npc/npcDisciple.ts', m0312),
  describeOrphan('m0313', 'shared/npc/npcDream.ts', m0313),
  describeOrphan('m0314', 'shared/npc/npcEnemyList.ts', m0314),
  describeOrphan('m0315', 'shared/npc/npcEyeColor.ts', m0315),
  describeOrphan('m0316', 'shared/npc/npcFacialHair.ts', m0316),
  describeOrphan('m0317', 'shared/npc/npcFamily.ts', m0317),
  describeOrphan('m0318', 'shared/npc/npcFear.ts', m0318),
  describeOrphan('m0319', 'shared/npc/npcFestivalWish.ts', m0319),
  describeOrphan('m0320', 'shared/npc/npcFriendCircle.ts', m0320),
  describeOrphan('m0321', 'shared/npc/npcHabit.ts', m0321),
  describeOrphan('m0322', 'shared/npc/npcHairStyle.ts', m0322),
  describeOrphan('m0323', 'shared/npc/npcHeight.ts', m0323),
  describeOrphan('m0324', 'shared/npc/npcHobby.ts', m0324),
  describeOrphan('m0325', 'shared/npc/npcHome.ts', m0325),
  describeOrphan('m0326', 'shared/npc/npcIntro.ts', m0326),
  describeOrphan('m0327', 'shared/npc/npcLegacy.ts', m0327),
  describeOrphan('m0328', 'shared/npc/npcMentorChain.ts', m0328),
  describeOrphan('m0329', 'shared/npc/npcMoodReason.ts', m0329),
  describeOrphan('m0330', 'shared/npc/npcMotto.ts', m0330),
  describeOrphan('m0331', 'shared/npc/npcMount.ts', m0331),
  describeOrphan('m0332', 'shared/npc/npcNameStyle.ts', m0332),
  describeOrphan('m0333', 'shared/npc/npcOath.ts', m0333),
  describeOrphan('m0334', 'shared/npc/npcOrigin.ts', m0334),
  describeOrphan('m0335', 'shared/npc/npcPatron.ts', m0335),
  describeOrphan('m0336', 'shared/npc/npcPet.ts', m0336),
  describeOrphan('m0337', 'shared/npc/npcPortrait.ts', m0337),
  describeOrphan('m0338', 'shared/npc/npcPosture.ts', m0338),
  describeOrphan('m0339', 'shared/npc/npcRecommend.ts', m0339),
  describeOrphan('m0340', 'shared/npc/npcRegret.ts', m0340),
  describeOrphan('m0341', 'shared/npc/npcReputationLine.ts', m0341),
  describeOrphan('m0342', 'shared/npc/npcReunion.ts', m0342),
  describeOrphan('m0343', 'shared/npc/npcRivalry.ts', m0343),
  describeOrphan('m0344', 'shared/npc/npcScar.ts', m0344),
  describeOrphan('m0345', 'shared/npc/npcScent.ts', m0345),
  describeOrphan('m0346', 'shared/npc/npcSeasonGreeting.ts', m0346),
  describeOrphan('m0347', 'shared/npc/npcSecretPast.ts', m0347),
  describeOrphan('m0348', 'shared/npc/npcSectArt.ts', m0348),
  describeOrphan('m0349', 'shared/npc/npcSignaturePose.ts', m0349),
  describeOrphan('m0350', 'shared/npc/npcSilhouette.ts', m0350),
  describeOrphan('m0351', 'shared/npc/npcTattoo.ts', m0351),
  describeOrphan('m0352', 'shared/npc/npcTitle.ts', m0352),
  describeOrphan('m0353', 'shared/npc/npcTitleBadge.ts', m0353),
  describeOrphan('m0354', 'shared/npc/npcTrait.ts', m0354),
  describeOrphan('m0355', 'shared/npc/npcTrustGate.ts', m0355),
  describeOrphan('m0356', 'shared/npc/npcVoice.ts', m0356),
  describeOrphan('m0357', 'shared/npc/npcVoicePrint.ts', m0357),
  describeOrphan('m0358', 'shared/npc/npcWeapon.ts', m0358),
  describeOrphan('m0359', 'shared/overheal.ts', m0359),
  describeOrphan('m0360', 'shared/pathPullAudit.ts', m0360),
  describeOrphan('m0361', 'shared/paybackGuide.ts', m0361),
  describeOrphan('m0362', 'shared/poisonSpread.ts', m0362),
  describeOrphan('m0363', 'shared/protocolFuzzReport.ts', m0363),
  describeOrphan('m0364', 'shared/purchaseGuide.ts', m0364),
  describeOrphan('m0365', 'shared/questView.ts', m0365),
  describeOrphan('m0366', 'shared/rareEliteStat.ts', m0366),
  describeOrphan('m0367', 'shared/reflect.ts', m0367),
  describeOrphan('m0368', 'shared/relation/acquaintanceMap.ts', m0368),
  describeOrphan('m0369', 'shared/relation/affinityStage.ts', m0369),
  describeOrphan('m0370', 'shared/relation/biographyExtra.ts', m0370),
  describeOrphan('m0371', 'shared/relation/favorExchange.ts', m0371),
  describeOrphan('m0372', 'shared/relation/feudGraph.ts', m0372),
  describeOrphan('m0373', 'shared/relation/giftBundle.ts', m0373),
  describeOrphan('m0374', 'shared/relation/gossipNetwork.ts', m0374),
  describeOrphan('m0375', 'shared/relation/relationChain.ts', m0375),
  describeOrphan('m0376', 'shared/relation/trustLevel.ts', m0376),
  describeOrphan('m0377', 'shared/rumor/codeWord.ts', m0377),
  describeOrphan('m0378', 'shared/rumor/intelMarket.ts', m0378),
  describeOrphan('m0379', 'shared/rumor/legendTale.ts', m0379),
  describeOrphan('m0380', 'shared/rumor/newsBulletin.ts', m0380),
  describeOrphan('m0381', 'shared/rumor/npcGossipDigest.ts', m0381),
  describeOrphan('m0382', 'shared/rumor/npcIntelValue.ts', m0382),
  describeOrphan('m0383', 'shared/rumor/npcOmen.ts', m0383),
  describeOrphan('m0384', 'shared/rumor/npcRumorAudience.ts', m0384),
  describeOrphan('m0385', 'shared/rumor/npcRumorEcho.ts', m0385),
  describeOrphan('m0386', 'shared/rumor/npcRumorImpact.ts', m0386),
  describeOrphan('m0387', 'shared/rumor/npcRumorLedger.ts', m0387),
  describeOrphan('m0388', 'shared/rumor/npcRumorOrigin.ts', m0388),
  describeOrphan('m0389', 'shared/rumor/npcRumorReward.ts', m0389),
  describeOrphan('m0390', 'shared/rumor/npcRumorSummary.ts', m0390),
  describeOrphan('m0391', 'shared/rumor/npcRumorTiming.ts', m0391),
  describeOrphan('m0392', 'shared/rumor/npcRumorVerify.ts', m0392),
  describeOrphan('m0393', 'shared/rumor/npcSecretHold.ts', m0393),
  describeOrphan('m0394', 'shared/rumor/npcTaleTell.ts', m0394),
  describeOrphan('m0395', 'shared/rumor/rumorChainExtra.ts', m0395),
  describeOrphan('m0396', 'shared/rumor/rumorSpread.ts', m0396),
  describeOrphan('m0397', 'shared/rumor/rumorTrust.ts', m0397),
  describeOrphan('m0398', 'shared/rumor/secretLedger.ts', m0398),
  describeOrphan('m0399', 'shared/rumor/tavernTale.ts', m0399),
  describeOrphan('m0400', 'shared/rumor/whisperNetwork.ts', m0400),
  describeOrphan('m0401', 'shared/shieldBurst.ts', m0401),
  describeOrphan('m0402', 'shared/softCap.ts', m0402),
  describeOrphan('m0403', 'shared/soulLink.ts', m0403),
  describeOrphan('m0404', 'shared/splash.ts', m0404),
  describeOrphan('m0405', 'shared/stallTrade.ts', m0405),
  describeOrphan('m0406', 'shared/statusDuration.ts', m0406),
  describeOrphan('m0407', 'shared/statusResist.ts', m0407),
  describeOrphan('m0408', 'shared/statusStackFuzzAudit.ts', m0408),
  describeOrphan('m0409', 'shared/statusStackFuzzReplay.ts', m0409),
  describeOrphan('m0410', 'shared/storyQuestIntegrity.ts', m0410),
  describeOrphan('m0411', 'shared/storyQuestView.ts', m0411),
  describeOrphan('m0412', 'shared/talentPreset.ts', m0412),
  describeOrphan('m0413', 'shared/taunt.ts', m0413),
  describeOrphan('m0414', 'shared/testAudit.ts', m0414),
  describeOrphan('m0415', 'shared/tradeGuide.ts', m0415),
  describeOrphan('m0416', 'shared/tradeReputation.ts', m0416),
  describeOrphan('m0417', 'shared/worldnpc/npcAtWaystation.ts', m0417),
  describeOrphan('m0418', 'shared/worldnpc/npcCaravan.ts', m0418),
  describeOrphan('m0419', 'shared/worldnpc/npcErrand.ts', m0419),
  describeOrphan('m0420', 'shared/worldnpc/npcFestivalGather.ts', m0420),
  describeOrphan('m0421', 'shared/worldnpc/npcHabitualPlace.ts', m0421),
  describeOrphan('m0422', 'shared/worldnpc/npcHideout.ts', m0422),
  describeOrphan('m0423', 'shared/worldnpc/npcHomeRegion.ts', m0423),
  describeOrphan('m0424', 'shared/worldnpc/npcMeetingSpot.ts', m0424),
  describeOrphan('m0425', 'shared/worldnpc/npcPresenceHint.ts', m0425),
  describeOrphan('m0426', 'shared/worldnpc/npcRoute.ts', m0426),
  describeOrphan('m0427', 'shared/worldnpc/npcSeasonRoute.ts', m0427),
  describeOrphan('m0428', 'shared/worldnpc/npcTerritory.ts', m0428),
  describeOrphan('m0429', 'shared/worldnpc/npcTravelCompanion.ts', m0429),
  describeOrphan('m0430', 'shared/worldnpc/npcTravelPlan.ts', m0430),
  describeOrphan('m0431', 'shared/zonePrepHint.ts', m0431),
])

/** 目录条数（也就是本批模块数） */
export function miscOrphanCount(): number { return MISC_ORPHAN_CATALOG.length }

/** 全部 key，按目录顺序 */
export function miscOrphanKeys(): string[] { return MISC_ORPHAN_CATALOG.map((r) => r.key) }

/** 按 key 精确查表（未知/原型链键给 null） */
export function miscOrphanByKey(key: unknown): OrphanEntry | null {
  return orphanByKey(MISC_ORPHAN_CATALOG, key, 'm')
}
