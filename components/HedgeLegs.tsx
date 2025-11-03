"use client";
import React from "react";
import type { HedgeLeg } from "../utils/calculations";

export default function HedgeLegs({
  legs, onChange, onAdd, onClear
}:{ legs: HedgeLeg[]; onChange:(i:number, patch:Partial<HedgeLeg>)=>void; onAdd:()=>void; onClear:()=>void }){
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h3 className="h2">对冲腿（可选，最多 2 条）</h3>
        <div className="flex gap-2">
          <button className="btn" onClick={onAdd}>+ 添加</button>
          <button className="btn" onClick={onClear}>清空</button>
        </div>
      </div>

      {legs.length===0 && <div className="muted mt-2">未添加。</div>}

      <div className="mt-3 grid grid-cols-1 gap-3">
        {legs.map((leg,i)=>(
          <div key={i} className="rounded-xl border border-slate-600/40 p-3">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <input className="input" placeholder="备注(可空)" value={leg.label ?? ""} onChange={e=>onChange(i,{label:e.target.value})} />
              <select className="input" value={leg.kind} onChange={e=>onChange(i,{kind:e.target.value as any})}>
                <option value="Call">Call</option>
                <option value="Put">Put</option>
              </select>
              <select className="input" value={leg.side} onChange={e=>onChange(i,{side:e.target.value as any})}>
                <option value="Long">Long(买)</option>
                <option value="Short">Short(卖)</option>
              </select>
              <input className="input" type="number" step="0.01" placeholder="Δ(链上)" value={leg.delta ?? ""} onChange={e=>onChange(i,{delta:Number(e.target.value)})} />
              <input className="input" type="number" step="0.01" placeholder="Θ(链上)" value={leg.theta ?? ""} onChange={e=>onChange(i,{theta:Number(e.target.value)})} />
              <input className="input" type="number" step="0.01" placeholder="Vega(链上，可选)" value={leg.vega ?? ""} onChange={e=>onChange(i,{vega: e.target.value===""? undefined : Number(e.target.value)})} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input className="input" type="number" placeholder="DTE(可选)" value={leg.dte ?? ""} onChange={e=>onChange(i,{dte: e.target.value===""? undefined : Number(e.target.value)})} />
            </div>
            <div className="muted mt-1">说明：对冲腿请直接填写期权链上的 Δ/Θ/Vega（带正负）；系统按 Long/Short 自动翻号计入净Greeks。</div>
          </div>
        ))}
      </div>
    </div>
  );
}
