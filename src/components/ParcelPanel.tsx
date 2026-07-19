/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  X,
  FileCheck,
  Shield,
  Activity,
  Workflow,
  Sparkles,
  AlertOctagon,
  Wrench,
  HelpCircle,
  FileText,
  UserCheck,
  RefreshCw,
  FolderOpen
} from "lucide-react";
import { Parcel, Building, PatrimonialPriorityIndex } from "../types";
import { translations } from "../translations";

interface ParcelPanelProps {
  parcel: Parcel;
  onClose: () => void;
  buildings: Building[];
  onOpenInterventionForm: (parcel: Parcel) => void;
  onSyncPatrimIA: (parcelId: string) => void;
  isSyncingPatrimIA: boolean;
  onGenerateReport: (parcel: Parcel) => void;
  lang: "fr" | "ar" | "en";
}

export default function ParcelPanel({
  parcel,
  onClose,
  buildings,
  onOpenInterventionForm,
  onSyncPatrimIA,
  isSyncingPatrimIA,
  onGenerateReport,
  lang
}: ParcelPanelProps) {
  const t = translations[lang];
  const [showIPPHelpHUD, setShowIPPHelpHUD] = useState<boolean>(false);

  // Find corresponding building
  const building = buildings.find((b) => b.parcelId === parcel.id);

  // AUTOMATED IPP SCORING FORMULA INTEGRATION
  // Heritage Score matches protection level
  // Building Condition maps to building status
  // Environmental Vulnerability maps to PatrimIA diagnostic factors
  // Socio-Economic pressure acts as an incremental rating factor
  const getHeritageScore = (level: string): number => {
    switch (level) {
      case "Exceptional": return 10;
      case "Notable": return 8;
      case "Ordinary": return 5;
      default: return 2;
    }
  };

  const getConditionScore = (status: string): number => {
    switch (status) {
      case "Danger": return 10;
      case "Ruins": return 9;
      case "Altering": return 6;
      case "Good": return 3;
      default: return 1;
    }
  };

  const calculateIPP = (): PatrimonialPriorityIndex => {
    const heritageVal = getHeritageScore(parcel.protectionLevel);
    const condVal = getConditionScore(parcel.buildingStatus);
    const vulnerabilityVal = parcel.patrimia.vulnerabilityFactor;
    
    // Socio economic factor is computed from previous interventions of other parcels in block
    const socioPressureScore = parcel.previousInterventions > 2 ? 8 : 4;

    // Formula weighted average
    // IPP = (Heritage * 0.3) + (Condition * 0.4) + (Vulnerability * 0.2) + (SocioPressure * 0.1) * 10
    const rawIpp = (heritageVal * 0.3) + (condVal * 0.4) + (vulnerabilityVal * 0.2) + (socioPressureScore * 0.1);
    const score = Math.round(rawIpp * 10);

    let urgencyLevel: "Immediate" | "High" | "Moderate" | "Low" = "Low";
    let recommendedAction = "Regular Preventive Maintenance";
    let recommendedBudget = 150000; // AD

    if (score >= 82) {
      urgencyLevel = "Immediate";
      recommendedAction = "Emergency Structural Shoring / Scaffold stabilization";
      recommendedBudget = 4200000;
    } else if (score >= 65) {
      urgencyLevel = "High";
      recommendedAction = "Traditional Lime Mortar Grouting & Wall Remnants consolidation";
      recommendedBudget = 1800000;
    } else if (score >= 45) {
      urgencyLevel = "Moderate";
      recommendedAction = "Adaptive Remodeling & Lime-plastering Restoration";
      recommendedBudget = 600000;
    }

    return {
      heritageScore: heritageVal,
      conditionScore: condVal,
      socioPressureScore,
      vulnerabilityScore: vulnerabilityVal,
      ippScore: score,
      urgencyLevel,
      recommendedBudget,
      recommendedAction
    };
  };

  const ipp = calculateIPP();

  // Status colors matching our design system
  const getStatusBadgeStyles = (status: string) => {
    switch (status) {
      case "Danger":
      case "Ruins":
        return "bg-red-50 text-red-700 border border-red-200";
      case "Altering":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      default:
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden flex flex-col h-full" id="parcel-intelligence-panel">
      {/* Visual Header */}
      <div className="bg-[#1F5E4E] text-white p-4 flex justify-between items-center relative">
        <div className="absolute top-0 right-0 p-1 bg-[#164338] text-[9px] font-mono select-none">
          {t.ppCensusId} {parcel.id}
        </div>
        <div>
          <h3 className="font-sans font-bold text-base text-[#E6D8B6] flex items-center gap-1.5">
            <FolderOpen className="h-5 w-5 text-[#E6D8B6]" />
            {t.ppTitle}
          </h3>
          <p className="text-white/80 text-[11px] font-mono mt-0.5">{parcel.address}</p>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white transition p-1 bg-black/10 rounded">
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-5">
        
        {/* Core Census Section */}
        <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.ppOwnerDomain}</span>
            <span className="font-semibold text-[#1F5E4E] truncate block">{parcel.owner}</span>
          </div>
          <div>
            <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.ppSurface}</span>
            <span className="font-mono font-bold text-slate-800">{parcel.areaSqm} {t.unitSqm}</span>
          </div>
          <div>
            <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.ppEpoch}</span>
            <span className="font-medium text-slate-700">{parcel.constructionCentury}</span>
          </div>
          <div>
            <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.ppPrevPermits}</span>
            <span className="font-mono text-slate-800">{parcel.previousInterventions} {t.ppAuthorized}</span>
          </div>
        </div>

        {/* Protection Tier Indicator */}
        <div className="border border-gray-200 rounded-lg p-3.5 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1">
              <Shield className="h-4 w-4 text-[#1F5E4E]" /> {t.protectionLevel}
            </span>
            <span className="text-[#1F5E4E] bg-[#1F5E4E]/10 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
              {parcel.protectionLevel}
            </span>
          </div>
          <p className="text-zinc-600 text-xs italic leading-snug">
            {parcel.protectionLevel === "Exceptional" && t.ppProtExceptional}
            {parcel.protectionLevel === "Notable" && t.ppProtNotable}
            {parcel.protectionLevel === "Ordinary" && t.ppProtOrdinary}
            {parcel.protectionLevel === "No Interest" && t.ppProtNoInterest}
          </p>
        </div>

        {/* Built Heritage Geometry details */}
        {building && (
          <div className="border border-gray-200 rounded-lg p-3.5 space-y-2 text-xs">
            <span className="font-bold text-zinc-700 uppercase tracking-wider block">{t.ppBuildingProfile}</span>
            <div className="grid grid-cols-2 gap-2 text-zinc-650">
              <div><strong className="text-slate-800">{t.ppVerticalLevels}</strong> {building.heightLevels} {t.unitLevels}</div>
              <div><strong className="text-slate-800">{t.ppStructuralCategory}</strong> {building.category}</div>
              <div><strong className="text-slate-800">{t.ppFacadeCraft}</strong> {building.facadeStyle}</div>
              <div><strong className="text-slate-800">{t.ppFoundationVault}</strong> {building.foundationType}</div>
            </div>
          </div>
        )}

        {/* AUTOMATED COMPLIANCE: PPI GAUGES */}
        <div className="border border-yellow-200/80 bg-stone-50/50 rounded-lg p-3.5 relative">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-zinc-800 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-amber-600 animate-pulse" />
              {t.ppIppTitle}
            </span>
            <button
              onClick={() => setShowIPPHelpHUD(!showIPPHelpHUD)}
              className="text-zinc-400 hover:text-zinc-600 transition p-0.5"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>

          {showIPPHelpHUD && (
            <div className="bg-yellow-50 text-amber-900 border border-yellow-200 p-2 text-[10px] rounded mb-2 leading-relaxed">
              <strong>{t.ppIppHelpTitle}</strong> {t.ppIppHelp}
            </div>
          )}

          {/* IPP Score bar gauge */}
          <div className="flex items-center gap-4">
            {/* Visual Ring Gauge */}
            <div className="relative w-16 h-16 flex items-center justify-center bg-white rounded-full border border-gray-150 shadow-sm">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="26" fill="transparent" stroke="#E2E8F0" strokeWidth="4.5" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="transparent"
                  stroke={ipp.ippScore > 75 ? "#EF4444" : ipp.ippScore > 50 ? "#F59E0B" : "#10B981"}
                  strokeWidth="4.5"
                  strokeDasharray={`${2 * Math.PI * 26}`}
                  strokeDashoffset={`${2 * Math.PI * 26 * (1 - ipp.ippScore / 100)}`}
                />
              </svg>
              <span className="absolute text-slate-800 font-bold font-mono text-center text-sm leading-none block">
                {ipp.ippScore}
                <span className="block text-[8px] text-zinc-500 font-normal">IPP</span>
              </span>
            </div>

            {/* Formula stats breakdown */}
            <div className="text-xs space-y-1 flex-1">
              <div className="flex justify-between text-[11px] text-zinc-600">
                <span>{t.ppCalcUrgency}</span>
                <span className={`font-bold px-2 rounded-full text-[10px] ${
                  ipp.urgencyLevel === "Immediate" ? "bg-red-100 text-red-800 animate-pulse" :
                  ipp.urgencyLevel === "High" ? "bg-amber-100 text-amber-800" :
                  "bg-emerald-100 text-emerald-800"
                }`}>
                  {ipp.urgencyLevel}
                </span>
              </div>
              <div className="text-[10px] text-zinc-500">
                <strong className="text-slate-800">{t.ppActionLabel}</strong> {ipp.recommendedAction}
              </div>
              <div className="text-[10px] text-zinc-500">
                <strong className="text-slate-800">{t.ppBudgetLabel}</strong> {ipp.recommendedBudget.toLocaleString()} AD (~Dey Dinar)
              </div>
            </div>
          </div>
        </div>

        {/* PatrimIA Integration Section (Laser & pathology diagnostics) */}
        <div className="bg-[#111] text-zinc-200 rounded-lg p-3.5 border border-zinc-800 space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
            <span className="text-xs font-bold text-gray-200 uppercase tracking-widest flex items-center gap-1.5 font-mono">
              <Activity className="h-4 w-4 text-emerald-400" />
              {t.ppPatrimiaTitle}
            </span>
            
            {/* Sync button */}
            <button
              onClick={() => onSyncPatrimIA(parcel.id)}
              disabled={isSyncingPatrimIA}
              className="bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-[#E6D8B6] font-mono text-[9px] py-1 px-2.5 rounded-lg flex items-center gap-1.5 transition active:scale-95 disabled:opacity-40"
            >
              <RefreshCw className={`h-3 w-3 ${isSyncingPatrimIA ? "animate-spin" : ""}`} />
              {isSyncingPatrimIA ? t.ppSyncing : t.ppLiveSync}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <span className="text-[9px] text-zinc-500 block">{t.ppMoisture}</span>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="w-full bg-zinc-850 h-2 rounded overflow-hidden">
                  <div className="bg-blue-500 h-full" style={{ width: `${parcel.patrimia.moistureIndex}%` }} />
                </div>
                <span>{parcel.patrimia.moistureIndex}%</span>
              </div>
            </div>

            <div>
              <span className="text-[9px] text-zinc-500 block">{t.ppThermal}</span>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="w-full bg-zinc-850 h-2 rounded overflow-hidden">
                  <div className="bg-red-500 h-full" style={{ width: `${parcel.patrimia.thermalLossIndex}%` }} />
                </div>
                <span>{parcel.patrimia.thermalLossIndex}%</span>
              </div>
            </div>

            <div>
              <span className="text-[9px] text-zinc-500 block">{t.ppCracks}</span>
              <span className={`font-semibold ${parcel.patrimia.structuralCracks ? "text-[#E63946]" : "text-emerald-400"}`}>
                {parcel.patrimia.structuralCracks ? `${t.ppYes} (${parcel.patrimia.structuralSeverity})` : t.ppNoCracks}
              </span>
            </div>

            <div>
              <span className="text-[9px] text-zinc-500 block">{t.pp3dScan}</span>
              <span className="text-[#E6D8B6]">{parcel.patrimia.pointCloudStatus}</span>
            </div>
          </div>

          <div className="text-[9px] text-zinc-500 border-t border-zinc-850 pt-2 flex justify-between">
            <span>{t.ppLastScan} {parcel.patrimia.lastScanDate}</span>
            <span>{t.ppVulnIndex} {parcel.patrimia.vulnerabilityFactor}/10</span>
          </div>
        </div>

        {/* Action Buttons to trigger flows */}
        <div className="space-y-2 pt-2">
          
          <button
            onClick={() => onOpenInterventionForm(parcel)}
            className="w-full bg-[#1F5E4E] hover:bg-[#164338] text-[#E6D8B6] py-2.5 rounded-lg text-xs font-bold font-sans tracking-wider uppercase transition shadow-sm hover:shadow active:scale-98 flex items-center justify-center gap-1.5"
            id="btn-request-intervention"
          >
            <Wrench className="h-4 w-4" />
            {t.ppRequestIntervention}
          </button>

          <button
            onClick={() => onGenerateReport(parcel)}
            className="w-full bg-white border border-gray-250 text-gray-700 hover:bg-gray-50 py-2 rounded-lg text-xs font-semibold font-sans tracking-wide transition flex items-center justify-center gap-1.5"
          >
            <FileText className="h-4 w-4 text-[#1F5E4E]" />
            {t.ppGeneratePdf}
          </button>

        </div>

      </div>
    </div>
  );
}
