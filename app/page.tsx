"use client";
import { useMemo, useState } from "react";
import "./globals.css";
import InputPanel from "../components/InputPanel";
import ResultPanel from "../components/ResultPanel";
import { Inputs, compute, defaultSettings, Settings } from "../utils/calculations";

export default function Page(){
  const [state, setState] = useState<Inputs>({
    trend:"Up", earningsDays:10, nearAtmIV:42, farAtmIV:30,
    buyDelta:0.80, buyTheta:-0.03, buyVega:0.20,
    sellDelta:0.30, sellTheta:-0.08, sellVega:0.05,
    hedges: []
  });
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const result = useMemo(()=>compute(state, settings), [state, settings]);

  const onFill = (p:"Up"|"Sideways"|"Down")=>{
    if (p==="Up") setState(s=>({...s, trend:"Up", earningsDays:10, nearAtmIV:42, farAtmIV:30, buyDelta:0.80, buyTheta:-0.03, buyVega:0.20, sellDelta:0.30, sellTheta:-0.08, sellVega:0.05, hedges: [] }));
    else if (p==="Sideways") setState(s=>({...s, trend:"Sideways", earningsDays:8, nearAtmIV:48, farAtmIV:36, buyDelta:-0.32, buyTheta:-0.04, buyVega:0.15, sellDelta:-0.25, sellTheta:-0.07, sellVega:0.05, hedges: [] }));
    else setState(s=>({...s, trend:"Down", earningsDays:6, nearAtmIV:58, farAtmIV:52, buyDelta:0.0, buyTheta:0.0, buyVega:0.0, sellDelta:0.28, sellTheta:-0.10, sellVega:0.04, hedges: [] }));
  };

  return (
    <div className="container mx-auto p-5 space-y-4">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="h1">Option Strategy v4.3（所见即所得 + 对冲腿 + 全量策略注释）</h1>
        <button className="btn" onClick={()=>{ setState({
          trend:"Up", earningsDays:10, nearAtmIV:42, farAtmIV:30,
          buyDelta:0.80, buyTheta:-0.03, buyVega:0.20,
          sellDelta:0.30, sellTheta:-0.08, sellVega:0.05, hedges: []
        }); setSettings(defaultSettings); }}>重置示例+权重</button>
      </header>

      <p className="muted">你在期权链上看见什么就填什么（带正负）。<b>卖腿</b>自动按 Short 翻号；<b>对冲腿</b>按 Long/Short 自动翻号。</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputPanel value={state} onChange={setState} onFill={onFill} />
        <ResultPanel result={result} />
      </div>
    </div>
  );
}
