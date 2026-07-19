/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AlertOctagon, HelpCircle, ShieldAlert, Sparkles, Sprout, TrendingUp, Landmark, Calculator } from "lucide-react";
import { translations } from "../translations";

interface HeritagePriorityCalculatorProps {
  lang: "fr" | "ar" | "en";
}

export default function HeritagePriorityCalculator({ lang }: HeritagePriorityCalculatorProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";

  // Slider state parameters (Range 1-10)
  const [heritageValue, setHeritageValue] = useState<number>(8);
  const [buildingCondition, setBuildingCondition] = useState<number>(7); // high condition score means high degradation
  const [urbanPressure, setUrbanPressure] = useState<number>(6);
  const [environmentalRisks, setEnvironmentalRisks] = useState<number>(8);
  const [strategicImportance, setStrategicImportance] = useState<number>(9);

  // Compute overall Weighted score out of 100
  // IPP = (Heritage * 0.25) + (Condition * 0.35) + (Pressure * 0.1) + (Environ * 0.15) + (Strategic * 0.15)
  const computedScore = Math.round(
    (heritageValue * 0.25 +
      buildingCondition * 0.35 +
      urbanPressure * 0.1 +
      environmentalRisks * 0.15 +
      strategicImportance * 0.15) *
      10
  );

  // Determine Priority Level thresholds
  let priorityLevel: "low" | "medium" | "high" | "critical" = "low";
  let colorClass = "text-emerald-600 bg-emerald-50 border-emerald-200";
  let label = t.priorityLow;
  let recAction = t.hpActionLow;
  let budget = 450000; // AD

  if (computedScore >= 82) {
    priorityLevel = "critical";
    colorClass = "text-red-700 bg-red-50 border-red-200 animate-pulse";
    label = t.priorityCritical;
    recAction = t.hpActionCritical;
    budget = 4800000;
  } else if (computedScore >= 64) {
    priorityLevel = "high";
    colorClass = "text-amber-700 bg-amber-50 border-amber-200";
    label = t.priorityHigh;
    recAction = t.hpActionHigh;
    budget = 2400000;
  } else if (computedScore >= 45) {
    priorityLevel = "medium";
    colorClass = "text-yellow-700 bg-yellow-50 border-yellow-250";
    label = t.priorityMedium;
    recAction = t.hpActionMedium;
    budget = 1100000;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="heritage-priority-scorer-page">
      <div className="border-b border-gray-100 pb-4">
        <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest block font-bold">{t.hpTag}</span>
        <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
          <Calculator className="h-6 w-6 text-[#2563EB]" />
          {t.priorityIndexCalculator}
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          {t.scoreExplanation}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sliders Input Form */}
        <div className="lg:col-span-2 space-y-4 bg-slate-50 border border-slate-150 p-5 rounded-xl">
          <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-2">
            <Sprout className="h-4 w-4 text-emerald-600" />
            {t.hpTuning}
          </h3>

          {/* Slider 1: Heritage Value */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1">
                <Landmark className="h-3.5 w-3.5 text-zinc-500" />
                {t.hpHeritageTitle}
              </span>
              <span className="font-mono font-bold bg-[#2563EB] text-white px-2 py-0.5 rounded text-[10px]">{heritageValue}/10</span>
            </div>
            <p className="text-[10px] text-zinc-400">{t.hpHeritageDesc}</p>
            <input
              type="range"
              min="1"
              max="10"
              value={heritageValue}
              onChange={(e) => setHeritageValue(parseInt(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Slider 2: Building Condition */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1">
                <AlertOctagon className="h-3.5 w-3.5 text-zinc-500" />
                {t.hpPathologyTitle}
              </span>
              <span className="font-mono font-bold bg-[#2563EB] text-white px-2 py-0.5 rounded text-[10px]">{buildingCondition}/10</span>
            </div>
            <p className="text-[10px] text-zinc-400">{t.hpPathologyDesc}</p>
            <input
              type="range"
              min="1"
              max="10"
              value={buildingCondition}
              onChange={(e) => setBuildingCondition(parseInt(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Slider 3: Environmental risks */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5 text-zinc-500" />
                {t.hpEnvTitle}
              </span>
              <span className="font-mono font-bold bg-[#2563EB] text-white px-2 py-0.5 rounded text-[10px]">{environmentalRisks}/10</span>
            </div>
            <p className="text-[10px] text-zinc-400">{t.hpEnvDesc}</p>
            <input
              type="range"
              min="1"
              max="10"
              value={environmentalRisks}
              onChange={(e) => setEnvironmentalRisks(parseInt(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Slider 4: Urban/Tourism Gentrification pressure */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-zinc-500" />
                {t.hpSocialTitle}
              </span>
              <span className="font-mono font-bold bg-[#2563EB] text-white px-2 py-0.5 rounded text-[10px]">{urbanPressure}/10</span>
            </div>
            <p className="text-[10px] text-zinc-400">{t.hpSocialDesc}</p>
            <input
              type="range"
              min="1"
              max="10"
              value={urbanPressure}
              onChange={(e) => setUrbanPressure(parseInt(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Slider 5: Strategic importance */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-slate-700">
              <span className="font-semibold flex items-center gap-1">
                <HelpCircle className="h-3.5 w-3.5 text-zinc-500" />
                {t.hpTourismTitle}
              </span>
              <span className="font-mono font-bold bg-[#2563EB] text-white px-2 py-0.5 rounded text-[10px]">{strategicImportance}/10</span>
            </div>
            <p className="text-[10px] text-zinc-400 font-sans">{t.hpTourismDesc}</p>
            <input
              type="range"
              min="1"
              max="10"
              value={strategicImportance}
              onChange={(e) => setStrategicImportance(parseInt(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>
        </div>

        {/* IPP Real-time scoring display card */}
        <div className="space-y-4">
          <div className="border border-yellow-250 bg-stone-50 p-5 rounded-2xl space-y-4 shadow-sm">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">{t.hpOutcome}</span>
              
              {/* Radial Ring */}
              <div className="relative w-28 h-28 mx-auto flex items-center justify-center bg-white rounded-full border border-gray-200 shadow-inner">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" fill="transparent" stroke="#F1F5F9" strokeWidth="6" />
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    fill="transparent"
                    stroke={computedScore > 75 ? "#EF4444" : computedScore > 50 ? "#F59E0B" : "#10B981"}
                    strokeWidth="6"
                    strokeDasharray={`${2 * Math.PI * 46}`}
                    strokeDashoffset={`${2 * Math.PI * 46 * (1 - computedScore / 100)}`}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-black text-slate-800 font-mono block leading-none">{computedScore}</span>
                  <span className="text-[9px] text-zinc-400 font-sans mt-0.5 uppercase tracking-wide block">{t.hpIppScore}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs border-t border-gray-200">
              <div className="flex justify-between items-center text-[11px] text-zinc-600">
                <span className="font-bold flex items-center gap-1 uppercase tracking-wide">{t.urgencyLevel}:</span>
                <span className={`font-bold px-3 py-0.5 rounded-full text-[10px] border uppercase ${colorClass}`}>
                  {label}
                </span>
              </div>

              <div className="text-xs text-zinc-650 leading-relaxed bg-white border border-gray-150 p-3 rounded-xl">
                <strong className="text-slate-800 block text-[10px] uppercase tracking-wide font-black pb-1 mb-1 border-b border-gray-100">
                  {t.recommendedImmediateAction}
                </strong>
                {recAction}
              </div>

              <div className="flex justify-between items-center bg-blue-50 border border-blue-150 p-2.5 rounded-xl text-blue-900 font-bold">
                <span className="text-[10px] uppercase font-mono">{t.budgetEstimation}:</span>
                <span className="font-mono text-xs">{budget.toLocaleString()} DA</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
