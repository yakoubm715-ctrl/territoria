/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Layers, Activity, TrendingUp, AlertTriangle, Route, Grid, RefreshCw, BarChart2, Eye } from "lucide-react";
import { translations } from "../translations";
import ThematicMap, { HeatBlob } from "./ThematicMap";
import PPSMVSS_LIMITS from "../data/ppsmvssLimits";

// Real Béjaïa medina coordinates for each thematic indicator's hotspots.
const LAYER_GEO: Record<string, { color: string; blobs: HeatBlob[] }> = {
  heritage: {
    color: "#ef4444",
    blobs: [
      { lat: 36.7568, lng: 5.0858, radius: 170, color: "#ef4444", label: "Bordj Moussa" },
      { lat: 36.7556, lng: 5.0836, radius: 120, color: "#ef4444" },
    ],
  },
  condition: {
    color: "#f59e0b",
    blobs: [
      { lat: 36.7586, lng: 5.0840, radius: 160, color: "#f59e0b", label: "Haute Casbah" },
      { lat: 36.7572, lng: 5.0825, radius: 110, color: "#f59e0b" },
    ],
  },
  environmental: {
    color: "#2563eb",
    blobs: [
      { lat: 36.7600, lng: 5.0818, radius: 180, color: "#2563eb", label: "Versants Gouraya" },
      { lat: 36.7544, lng: 5.0896, radius: 120, color: "#2563eb" },
    ],
  },
  tourism: {
    color: "#9333ea",
    blobs: [
      { lat: 36.7541, lng: 5.0905, radius: 160, color: "#9333ea", label: "Bab el-Bahr" },
      { lat: 36.7558, lng: 5.0860, radius: 110, color: "#9333ea" },
    ],
  },
  mobility: {
    color: "#d97706",
    blobs: [
      { lat: 36.7576, lng: 5.0848, radius: 150, color: "#d97706", label: "Ruelles en escaliers" },
    ],
  },
  public_space: {
    color: "#059669",
    blobs: [
      { lat: 36.7560, lng: 5.0843, radius: 150, color: "#059669", label: "Place Gueydon" },
    ],
  },
};

interface TerritorialAnalysisProps {
  lang: "fr" | "ar" | "en";
}

type ThematicLayerId =
  | "heritage"
  | "condition"
  | "environmental"
  | "tourism"
  | "mobility"
  | "public_space";

export default function TerritorialAnalysis({ lang }: TerritorialAnalysisProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";
  
  const [selectedLayer, setSelectedLayer] = useState<ThematicLayerId>("heritage");
  const [loading, setLoading] = useState<boolean>(false);
  const [metricMultiplier, setMetricMultiplier] = useState<number>(1.0);

  const handleRecalculate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setMetricMultiplier(parseFloat((0.9 + Math.random() * 0.25).toFixed(2)));
    }, 1200);
  };

  // Layers specification
  const thematicLayers = [
    {
      id: "heritage" as const,
      name: t.heritageValueHeatmap,
      score: 88,
      indicatorText: t.taIndHeritage,
      color: "bg-red-500",
      icon: Activity,
      stats: [
        { label: t.taLblMedieval, val: 12 },
        { label: t.taLblOttoman, val: 34 },
        { label: t.taLblColonial, val: 56 }
      ]
    },
    {
      id: "condition" as const,
      name: t.taNameCondition,
      score: 62,
      indicatorText: t.taIndCondition,
      color: "bg-amber-500",
      icon: AlertTriangle,
      stats: [
        { label: t.taLblShoring, val: 18 },
        { label: t.taLblMasonryRot, val: "22%" },
        { label: t.taLblFoundations, val: "4.8/10" }
      ]
    },
    {
      id: "environmental" as const,
      name: t.environmentalVulnerability,
      score: 74,
      indicatorText: t.taIndEnv,
      color: "bg-blue-600",
      icon: Layers,
      stats: [
        { label: t.taLblSalt, val: "84g/m²" },
        { label: t.taLblSlip, val: t.taValHigh },
        { label: t.taLblWaterTable, val: "+1.2m" }
      ]
    },
    {
      id: "tourism" as const,
      name: t.tourismPressure,
      score: 92,
      indicatorText: t.taIndTourism,
      color: "bg-purple-600",
      icon: TrendingUp,
      stats: [
        { label: t.taLblFootfall, val: "48,000" },
        { label: t.taLblGentrification, val: "8.2/10" },
        { label: t.taLblTradUse, val: t.taValLosing }
      ]
    },
    {
      id: "mobility" as const,
      name: t.mobilityPatterns,
      score: 41,
      indicatorText: t.taIndMobility,
      color: "bg-amber-600",
      icon: Route,
      stats: [
        { label: t.taLblStaircase, val: "72%" },
        { label: t.taLblPedSpeed, val: "3.2 km/h" },
        { label: t.taLblAutoBlocks, val: t.taValTotal }
      ]
    },
    {
      id: "public_space" as const,
      name: t.publicSpaceQuality,
      score: 55,
      indicatorText: t.taIndPublic,
      color: "bg-emerald-600",
      icon: Grid,
      stats: [
        { label: t.taLblPotholes, val: t.taValCrit },
        { label: t.taLblStoneRestored, val: "14%" },
        { label: t.taLblLighting, val: "62%" }
      ]
    }
  ];

  const activeLayer = thematicLayers.find((l) => l.id === selectedLayer)!;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="territorial-analysis-panel">
      <div className="border-b border-gray-100 pb-4 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest font-bold block">{t.taTag}</span>
          <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <BarChart2 className="h-6 w-6 text-[#2563EB]" />
            {t.thematicAnalysis}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {t.taSubtitle}
          </p>
        </div>

        <button
          onClick={handleRecalculate}
          disabled={loading}
          className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 select-none"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>{t.regenerateThematicButton}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left selector menu */}
        <div className="space-y-1.5 lg:col-span-1">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block mb-2 px-1">{t.taSelectLayer}</span>
          {thematicLayers.map((layer) => {
            const IconComp = layer.icon;
            return (
              <button
                key={layer.id}
                onClick={() => setSelectedLayer(layer.id)}
                className={`w-full flex items-center gap-2.5 p-3 rounded-xl border text-left transition ${
                  selectedLayer === layer.id
                    ? "bg-[#2563EB]/5 border-[#2563EB] text-[#2563EB] font-bold"
                    : "bg-white border-gray-200 text-zinc-650 hover:bg-gray-50"
                }`}
                style={{ direction: isRTL ? "rtl" : "ltr" }}
              >
                <div className={`p-1.5 rounded-lg ${selectedLayer === layer.id ? "bg-[#2563EB] text-white" : "bg-gray-100 text-zinc-600"}`}>
                  <IconComp className="h-4.5 w-4.5" />
                </div>
                <div className="truncate text-xs">
                  <span className="block truncate">{layer.name}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center: Live interactive heatmap vector mock */}
        <div className="lg:col-span-2 bg-[#1F2937] text-[#E6D8B6] rounded-xl p-5 border border-slate-800 flex flex-col justify-between relative min-h-[300px]">
          
          <div className="absolute top-3 right-3 bg-gray-900 border border-gray-800 text-[10px] py-0.5 px-2 rounded-full font-mono flex items-center gap-1">
            <Eye className="h-3 w-3 text-red-500 animate-pulse" />
            {t.taLiveRender}
          </div>

          <div className="space-y-1">
            <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">{t.taOverlay}</span>
            <h3 className="font-sans font-bold text-sm text-white">{activeLayer.name}</h3>
          </div>

          {/* Real Leaflet map with thematic heatmap overlay */}
          <div className="my-4 flex-1 rounded-xl relative overflow-hidden border border-gray-800/80 min-h-[260px]">
            <ThematicMap
              center={[36.7568, 5.0855]}
              zoom={15}
              blobs={(LAYER_GEO[selectedLayer] || LAYER_GEO.heritage).blobs}
              boundary={PPSMVSS_LIMITS as any}
            />
          </div>

          <div className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            📊 <strong>{t.taDirective}:</strong> {activeLayer.indicatorText}
          </div>
        </div>

        {/* Right side stats card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest font-bold">{t.taGridCoef}</span>
            
            <div className="bg-slate-50 border border-slate-150 p-3 rounded-lg text-center">
              <span className="text-xs text-zinc-500 block">{t.taDensityCoef}</span>
              <span className="text-3xl font-black text-slate-800 font-mono">
                {Math.round(activeLayer.score * metricMultiplier)}%
              </span>
            </div>

            <div className="space-y-3 pt-2">
              <span className="text-xs font-extrabold text-slate-700 block uppercase tracking-wide">{t.taSubMetrics}</span>
              {activeLayer.stats.map((stat, sIdx) => (
                <div key={sIdx} className="flex justify-between items-center text-xs py-1.5 border-b border-gray-150 last:border-none">
                  <span className="text-zinc-500">{stat.label}:</span>
                  <span className="font-mono font-bold text-slate-800 bg-gray-100 py-0.5 px-2 rounded">
                    {typeof stat.val === "number" ? Math.round(stat.val * metricMultiplier) : stat.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
