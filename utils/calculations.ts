// v4.3 — V4 flow + Hedge Legs + Strategy Docs & Adjustments (all WYSIWYG)
export type Trend = "Up" | "Sideways" | "Down";
export type HedgeSide = "Long" | "Short";
export type HedgeKind = "Call" | "Put";

export type HedgeLeg = {
  label?: string;
  side: HedgeSide;
  kind: HedgeKind;
  delta: number;
  theta: number;
  vega?: number;
  dte?: number;
};

export type Inputs = {
  trend: Trend;
  earningsDays?: number;
  nearAtmIV: number;
  farAtmIV: number;
  buyDelta: number; buyTheta: number; buyVega?: number;
  sellDelta: number; sellTheta: number; sellVega?: number;
  hedges?: HedgeLeg[];
};

export type Settings = {
  wTrend:number; wDelta:number; wTheta:number; wIV:number; wEarningsPenalty:number;
  thrOpen:number; thrSmall:number;
};

export const defaultSettings: Settings = {
  wTrend:30, wDelta:25, wTheta:25, wIV:20, wEarningsPenalty:15, thrOpen:80, thrSmall:60
};

export type StrategyKey = "PMCC_CallDiagonal"|"PutDiagonal"|"BearCallSpread"|"BullPutSpread"|"LongCall"|"LongPut"|"CustomCombo"|"Wait";
export type StrategyDoc = { title:string; summary:string; market:string; management:string; exit:string; };
export const STRATEGY_DOCS: Record<StrategyKey, StrategyDoc> = {
  PMCC_CallDiagonal: {
    title: "PMCC / Call Diagonal（穷人版备兑 Call）",
    summary: "买远月深 ITM Call（Δ≈0.75–0.85），卖近月 OTM Call（Δ≈0.20–0.35）。涨能赚、横盘也赚；跌亏。Θ>0。",
    market: "趋势 Up；近月 ATM IV ≥ 远月 ATM IV；整体 IVR 30~70。",
    management: "短腿 Δ>0.45 → Roll Up/Forward；短腿 DTE≤10 且 Δ<0.15 → 提前回补；财报前 3–5 天回补短腿。",
    exit: "净Θ转负、净Δ转负或关键均线失守 → 平/减；爆拉逼近短腿 → 上移短腿；黑天鹅 → 先收短腿。"
  },
  PutDiagonal: {
    title: "Put Diagonal",
    summary: "买远月 Put + 卖近月 Put；震荡/偏弱收租。Θ>0。",
    market: "趋势 Sideways/Down；近月 ATM IV ≥ 远月 ATM IV。",
    management: "短腿 |Δ|>0.45 → 上移/展期；DTE≤10 且 |Δ|<0.15 → 回补；破位转强 → 卖腿上移或平仓。",
    exit: "趋势转强、净Δ转正 → 平/转 PMCC；事件后 IV 回落净Θ转负 → 调整或止损。"
  },
  BearCallSpread: {
    title: "Bear Call Spread",
    summary: "信用看跌；Θ>0、Δ<0；下行/缓跌。",
    market: "趋势 Down；IVR 中高。",
    management: "短腿 Δ>0.45 → 上移保护/展期；盈利≥50–70% → 了结。",
    exit: "强势突破短腿 → 止损/调整。"
  },
  BullPutSpread: {
    title: "Bull Put Spread",
    summary: "信用看涨；Θ>0、Δ>0；上行/缓升。",
    market: "趋势 Up 或 Sideways 偏强；IVR 中高。",
    management: "短腿 Δ>0.45 → 下移保护/展期；盈利≥50–70% → 了结。",
    exit: "有效跌破支撑 → 调整/止损。"
  },
  LongCall: {
    title: "Long Call",
    summary: "Δ>0、Θ<0、Vega>0；短持。",
    market: "趋势转强/突破，避免高 IVR。",
    management: "达标止盈；也可转 PMCC 长腿。",
    exit: "方向失效或 Θ 过快 → 止损/改 Spread。"
  },
  LongPut: {
    title: "Long Put",
    summary: "Δ<0、Θ<0、Vega>0；短持。",
    market: "趋势转弱/破位，避免高 IVR。",
    management: "达标止盈/事件前减仓；Θ过快改 Spread。",
    exit: "方向失效或 Θ 过快 → 止损。"
  },
  CustomCombo: {
    title: "自定义组合",
    summary: "基础策略 + 1–2 条对冲腿；净Greeks=叠加。",
    market: "依策略而定。",
    management: "短腿 Δ>0.45 上移/展期；净Θ≤0 缩短DTE/靠近ATM；对冲腿盈利≥50% 可止盈。",
    exit: "基础策略退出信号 + 对冲腿独立止盈/止损。"
  },
  Wait: {
    title: "等待",
    summary: "结构不利或事件前风险不对称。",
    market: "不确定/不利。",
    management: "调整DTE/行权或切换策略。",
    exit: "—"
  }
};

export type Result = {
  score:number; advice:"open"|"small"|"wait";
  netDelta:number; netTheta:number; netVega:number;
  ivStructure:number;
  recommended: StrategyKey;
  side:"Call"|"Put"|"Neutral";
  explanation:string;
  warnings:string[];
  adjustments:string[];
  doc: StrategyDoc;
};

export function toNum(n:any, d=0){ const v = typeof n === "number" ? n : parseFloat(n); return Number.isFinite(v)? v : d; }
function baseScore(t:Trend, netDelta:number, netTheta:number, ivStructure:number, earn:number, nearIV:number, farIV:number, s:Settings){
  let score = 0;
  if (t==="Up") score += s.wTrend; else if (t==="Sideways") score += Math.round(s.wTrend*2/3); else score += Math.round(s.wTrend/3);
  if (netDelta>0) score += s.wDelta;
  if (netTheta>0) score += s.wTheta;
  if (ivStructure>0) score += s.wIV;
  if (earn<=5 && nearIV>farIV && nearIV>=60) score -= s.wEarningsPenalty;
  return Math.max(0, Math.min(100, score));
}
function signedBySide(v:number, side:HedgeSide){ return side==="Short" ? -v : v; }

export function compute(i:Inputs, s:Settings): Result {
  const nearIV = toNum(i.nearAtmIV), farIV = toNum(i.farAtmIV);
  const ivStructure = nearIV - farIV;
  const earn = toNum(i.earningsDays, 999);

  // 主腿：卖腿自动按 Short 翻号（所见即所得）
  const buyDelta = toNum(i.buyDelta),  sellDeltaPos = -toNum(i.sellDelta);
  const buyTheta = toNum(i.buyTheta),  sellThetaPos = -toNum(i.sellTheta);
  const buyVega  = toNum(i.buyVega,0), sellVegaPos  = -toNum(i.sellVega,0);

  let netDelta = buyDelta + sellDeltaPos;
  let netTheta = buyTheta + sellThetaPos;
  let netVega  = buyVega  + sellVegaPos;

  // 对冲腿：按 Long/Short 自动翻号
  for (const leg of (i.hedges ?? [])){
    netDelta += signedBySide(toNum(leg.delta), leg.side);
    netTheta += signedBySide(toNum(leg.theta), leg.side);
    netVega  += signedBySide(toNum(leg.vega,0), leg.side);
  }

  // 推荐逻辑
  let recommended:StrategyKey = (i.hedges?.length ?? 0) > 0 ? "CustomCombo" : "Wait";
  let side:"Call"|"Put"|"Neutral" = "Neutral";
  if ((i.hedges?.length ?? 0) === 0){
    if (i.trend==="Up" && netDelta>0 && netTheta>0 && ivStructure>0) { recommended="PMCC_CallDiagonal"; side="Call"; }
    else if (i.trend==="Sideways" && netTheta>0 && ivStructure>0 && Math.abs(netDelta)<=0.2) { recommended="PutDiagonal"; side="Put"; }
    else if (i.trend==="Down" && netTheta>0) { recommended="BearCallSpread"; side="Call"; }
    else if (i.trend==="Up" && netTheta<=0 && netDelta>0) { recommended="LongCall"; side="Call"; }
    else if (i.trend==="Down" && netTheta<=0 && netDelta<0) { recommended="LongPut"; side="Put"; }
    else { recommended="Wait"; }
  } else {
    side = Math.sign(netDelta) >= 0 ? "Call" : "Put";
  }

  const score = baseScore(i.trend, netDelta, netTheta, ivStructure, earn, nearIV, farIV, s);
  let advice:"open"|"small"|"wait" = "wait"; if (score>=s.thrOpen) advice="open"; else if (score>=s.thrSmall) advice="small";

  // 警告与调整提示
  const warnings:string[] = [];
  if (ivStructure<=0) warnings.push("IV 结构差 ≤ 0：近月不比远月贵，不利于 Diagonal/PMCC。");
  if (netTheta<=0) warnings.push("净Θ ≤ 0：时间在耗损，收租效率差。");
  if (earn<=5 && nearIV>=60) warnings.push("财报前 5 天且近月 IV 很高：优先回补短腿或缩小仓位。");

  const adjustments:string[] = [];
  if (Math.abs(netDelta)>0.65) adjustments.push("净Δ>0.65：考虑用对冲腿降低方向暴露，或让短腿更靠近 ATM。");
  if (Math.abs(netDelta)<0.2) adjustments.push("净Δ过低：若想放大方向收益，可减少对冲腿或让长腿更 ITM。");
  if (netTheta<=0) adjustments.push("净Θ≤0：缩短近月 DTE 或让短腿更靠近 ATM，以提高时间收益。");
  if (i.hedges && i.hedges.length>0) adjustments.push("对冲腿盈利≥50% 可止盈；若净Θ转负或错向，先处理对冲腿。");

  const explanation = `卖腿Greeks已自动按Short翻号；对冲腿按 Long/Short 自动符号。趋势=${i.trend}；净Δ=${netDelta.toFixed(2)}；净Θ=${netTheta.toFixed(2)}；净Vega=${netVega.toFixed(2)}；IV结构差(近-远)=${ivStructure.toFixed(2)}；评分=${score.toFixed(0)}。`;

  return { score, advice, netDelta, netTheta, netVega, ivStructure, recommended, side, explanation, warnings, adjustments, doc: STRATEGY_DOCS[recommended] };
}
