"use client";
import React from "react";
import clsx from "clsx";
import type { Result } from "../utils/calculations";

export default function ResultPanel({ result }:{ result: Result }){
  const badge = clsx("pill", { ok: result.advice==='open', warn: result.advice==='small', bad: result.advice==='wait' });
  const label = result.advice==='open' ? '✅ 强势开仓' : result.advice==='small' ? '⚙️ 小仓观察' : '⚠️ 等待结构修复';
  const map = { PMCC_CallDiagonal:"PMCC / Call Diagonal", PutDiagonal:"Put Diagonal", BearCallSpread:"Bear Call Spread", BullPutSpread:"Bull Put Spread", LongCall:"Long Call", LongPut:"Long Put", CustomCombo:"自定义组合", Wait:"等待 / 结构不理想" } as Record<string,string>;

  return (
    <div className="card">
      <h2 className="h2 mb-2">② 输出</h2>
      <div className="space-y-1">
        <div>推荐端别：<strong>{result.side}</strong></div>
        <div>推荐策略：<span className={badge}>{map[result.recommended]}</span></div>
        <div>开仓建议：<span className={badge}>{label}</span></div>
        <div>评分：<strong>{result.score.toFixed(0)}</strong> / 100</div>
        <div>净 Delta：<strong>{result.netDelta.toFixed(2)}</strong></div>
        <div>净 Theta：<strong>{result.netTheta.toFixed(2)}</strong></div>
        <div>净 Vega：<strong>{result.netVega.toFixed(2)}</strong></div>
        <div>IV 结构差（近-远）：<strong>{result.ivStructure.toFixed(2)}%</strong></div>
      </div>

      {result.warnings.length>0 && (
        <div className="section">
          <h4>⚠️ 风险提示</h4>
          <ul className="list-disc pl-5 text-slate-300">
            {result.warnings.map((w,i)=>(<li key={i}>{w}</li>))}
          </ul>
        </div>
      )}

      {result.adjustments.length>0 && (
        <div className="section">
          <h4>🔧 调整/移仓提示</h4>
          <ul className="list-disc pl-5 text-slate-300">
            {result.adjustments.map((a,i)=>(<li key={i}>{a}</li>))}
          </ul>
        </div>
      )}

      <div className="section">
        <h4>📚 策略注释（{result.doc.title}）</h4>
        <div className="body">
          <p><strong>🎯 策略简介</strong>：{result.doc.summary}</p>
          <p className="mt-1"><strong>📊 市场环境</strong>：{result.doc.market}</p>
          <p className="mt-1"><strong>🔁 仓位管理与调整</strong>：{result.doc.management}</p>
          <p className="mt-1"><strong>🧠 风险与退出</strong>：{result.doc.exit}</p>
        </div>
      </div>

      <div className="section">
        <h4>解释</h4>
        <textarea readOnly>{result.explanation}</textarea>
      </div>

      <div className="muted mt-2">备注：卖腿Greeks已自动按 Short 翻号；对冲腿按 Long/Short 自动翻号计入净Greeks。</div>
    </div>
  );
}
