"use client";
import React from "react";
import HedgeLegs from "./HedgeLegs";
import type { Inputs, HedgeLeg } from "../utils/calculations";

export default function InputPanel({ value, onChange, onFill }:{ value:Inputs; onChange:(v:Inputs)=>void; onFill:(p:"Up"|"Sideways"|"Down")=>void }){
  const set = (k: keyof Inputs) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{
    const raw = e.target.value;
    const v:any = (k==="trend") ? raw : (raw===""? "" : Number(raw));
    onChange({ ...value, [k]: v } as Inputs);
  };

  const setHedge = (i:number, patch: Partial<HedgeLeg>)=>{
    const arr = [...(value.hedges ?? [])];
    arr[i] = { ...arr[i], ...patch } as HedgeLeg;
    onChange({ ...value, hedges: arr });
  };
  const addHedge = ()=>{
    const arr = [...(value.hedges ?? [])];
    if (arr.length>=2) return;
    arr.push({ side:"Long", kind:"Put", delta:-0.30, theta:-0.03 } as HedgeLeg);
    onChange({ ...value, hedges: arr });
  };
  const clearHedge = ()=> onChange({ ...value, hedges: [] });

  return (
    <div className="card relative flex flex-col gap-4 min-h-[620px] justify-between">
      <div>
        <h2 className="h2 mb-2">① 输入（所见即所得）</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label">趋势方向</label>
            <select className="input" value={value.trend} onChange={set("trend")}>
              <option value="Up">Up（上涨）</option>
              <option value="Sideways">Sideways（横盘）</option>
              <option value="Down">Down（下跌）</option>
            </select>
          </div>
          <div>
            <label className="label">财报天数（可空）</label>
            <input className="input" type="number" value={value.earningsDays ?? ""} onChange={set("earningsDays")} />
          </div>

          <div>
            <label className="label">近月 ATM IV（%）</label>
            <input className="input" type="number" step="0.01" value={value.nearAtmIV} onChange={set("nearAtmIV")} />
          </div>
          <div>
            <label className="label">远月 ATM IV（%）</label>
            <input className="input" type="number" step="0.01" value={value.farAtmIV} onChange={set("farAtmIV")} />
          </div>

          <div>
            <label className="label">买腿 Δ（远月，链上原值）</label>
            <input className="input" type="number" step="0.01" value={value.buyDelta} onChange={set("buyDelta")} />
          </div>
          <div>
            <label className="label">卖腿 Δ（近月，链上原值；系统自动按 Short 翻号）</label>
            <input className="input" type="number" step="0.01" value={value.sellDelta} onChange={set("sellDelta")} />
          </div>

          <div>
            <label className="label">买腿 Θ（远月，链上原值）</label>
            <input className="input" type="number" step="0.01" value={value.buyTheta} onChange={set("buyTheta")} />
          </div>
          <div>
            <label className="label">卖腿 Θ（近月，链上原值；系统自动按 Short 翻号）</label>
            <input className="input" type="number" step="0.01" value={value.sellTheta} onChange={set("sellTheta")} />
          </div>

          <div>
            <label className="label">买腿 Vega（远月，可选，链上原值）</label>
            <input className="input" type="number" step="0.01" value={value.buyVega ?? ""} onChange={set("buyVega")} />
          </div>
          <div>
            <label className="label">卖腿 Vega（近月，可选，链上原值；系统自动按 Short 翻号）</label>
            <input className="input" type="number" step="0.01" value={value.sellVega ?? ""} onChange={set("sellVega")} />
          </div>
        </div>

        <div className="mt-4">
          <HedgeLegs legs={value.hedges ?? []} onChange={setHedge} onAdd={addHedge} onClear={clearHedge} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-center mt-2">
        <button className="btn" onClick={()=>onFill("Up")}>填充示例（Up/PMCC）</button>
        <button className="btn" onClick={()=>onFill("Sideways")}>填充示例（Sideways/PutDiag）</button>
        <button className="btn" onClick={()=>onFill("Down")}>填充示例（Down/BearCall）</button>
      </div>

      <div className="muted mt-1">
        规则：照着期权链填 Δ/Θ/Vega（带正负）。卖腿自动按 Short 翻号；对冲腿按 Long/Short 自动翻号。
      </div>
    </div>
  );
}
