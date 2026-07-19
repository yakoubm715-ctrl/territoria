/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, ShieldCheck, AlertTriangle, XCircle, CheckCircle, RefreshCw, Bookmark, HelpCircle } from "lucide-react";
import { InterventionRequest, ComplianceAnalysis } from "../types";
import { translations } from "../translations";

interface AiComplianceVerificationProps {
  lang: "fr" | "ar" | "en";
  activeRequest: InterventionRequest | null;
  onApplyCompliance: (requestId: string, compliance: ComplianceAnalysis) => void;
}

export default function AiComplianceVerification({
  lang,
  activeRequest,
  onApplyCompliance
}: AiComplianceVerificationProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";
  
  const [runningAnalysis, setRunningAnalysis] = useState<boolean>(false);

  // Auto formulate beautiful regulatory response on fly matching request details
  const triggerComplianceSimulation = () => {
    if (!activeRequest) return;
    setRunningAnalysis(true);
    
    setTimeout(() => {
      setRunningAnalysis(false);
      
      const containsTimberMods = activeRequest.modifications.materials || activeRequest.modifications.structural;
      const containsFacadeMods = activeRequest.modifications.facade;
      
      let score = 95;
      let risk = 10;
      let prob = 98;
      let status: "COMPLIANT" | "PARTIALLY COMPLIANT" | "NON-COMPLIANT" = "COMPLIANT";
      const violations: string[] = [];
      const corrections: string[] = [];
      const excerpts: string[] = [
        "PPSMVSS Béjaïa Titre II - Art 4: Toute intervention sur le squelette traditionnel (bois de cèdre de l'Akfadou / grès de Saldae) doit impérativement respecter la granulométrie du mortier de chaux hydratée slakée.",
        "PPSMVSS Béjaïa Art 45: Les baies extérieures, portes, linteaux et encorbellements entourant les axes de Bab el-Bahr doivent reproduire les modénatures géométriques kabyles traditionnelles ou l'ordonnancement ottoman d'origine."
      ];

      if (containsTimberMods) {
        score = 64;
        risk = 48;
        prob = 55;
        status = "PARTIALLY COMPLIANT";
        violations.push("Clause 19: Utilisation de ciments modernes non testés sur des solives médiévales.");
        corrections.push("Remplacer le ciment Portland par un mélange de mortier à base de chaux hydraulique (NHL 3.5) et de pouzzolane volcanique de Béjaïa.");
      }

      if (containsFacadeMods && activeRequest.levelsCount > 2) {
        score = 42;
        risk = 75;
        prob = 22;
        status = "NON-COMPLIANT";
        violations.push("Clause 12: Dépassement de la hauteur limite autorisée (H-max capped at 8.5m / R+2 maximum) sur le couloir visuel du Bordj Moussa.");
        corrections.push("Diminuer la hauteur d'élévation d'un niveau complet pour harmoniser avec le faîtage du bloc de la Haute-Casbah.");
        corrections.push("Soumettre un relevé de photogrammétrie 3D certifié de l'impact sur le skyline avant nouvelle instruction.");
      }

      const mockAnalysis: ComplianceAnalysis = {
        complianceScore: score,
        riskScore: risk,
        approvalProbability: prob,
        status,
        nonCompliantItems: violations,
        recommendedCorrections: corrections,
        guidelineExcerpts: excerpts
      };

      onApplyCompliance(activeRequest.id, mockAnalysis);
    }, 1800);
  };

  if (!activeRequest) {
    return (
      <div className="bg-slate-50 border border-gray-200 rounded-xl p-8 text-center" id="ai-compliance-empty">
        <Sparkles className="h-10 w-10 text-zinc-350 mx-auto mb-3 animate-pulse" />
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
          Select or Submit a Request
        </h3>
        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
          Start by picking an active project or opening the intervention panel on the map to audit matching PPSMVSS compliance algorithms.
        </p>
      </div>
    );
  }

  const analysis = activeRequest.complianceResult;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="ai-compliance-verification-engine">
      <div className="border-b border-gray-100 pb-4 flex justify-between items-start gap-4">
        <div>
          <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest block font-bold">MODULE 5 • AI EXPERT INSPECTOR</span>
          <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Sparkles className="h-5.5 w-5.5 text-amber-500 animate-pulse" />
            {t.runAiCheck}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Active Target: <strong className="text-slate-800">{activeRequest.title}</strong> ({activeRequest.id})
          </p>
        </div>

        {!analysis && (
          <button
            onClick={triggerComplianceSimulation}
            disabled={runningAnalysis}
            className="bg-gradient-to-r from-[#2563EB] to-[#1E40AF] hover:brightness-110 text-white px-4 py-2 rounded-lg text-xs font-bold transition active:scale-95 disabled:opacity-40 flex items-center gap-1.5 shrink-0"
          >
            {runningAnalysis ? <RefreshCw className="h-4.5 w-4.5 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {runningAnalysis ? "AUDITING REGULATIONS..." : "GENERATE AI COMPLIANCE ANALYSIS"}
          </button>
        )}
      </div>

      {runningAnalysis && (
        <div className="py-12 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-zinc-500 font-mono">
            Comparing project with Béjaïa executive planning decrees (Executive Decree 12-42 / PPSMVSS guidelines)...
          </p>
        </div>
      )}

      {/* Compliance Analysis Results Panel */}
      {analysis && !runningAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Main Gauges Circle and status */}
          <div className="space-y-4 bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">{t.aiRuleResult}</span>
              
              <div className="flex items-center gap-2.5">
                {analysis.status === "COMPLIANT" && <CheckCircle className="h-6 w-6 text-emerald-600" />}
                {analysis.status === "PARTIALLY COMPLIANT" && <AlertTriangle className="h-6 w-6 text-amber-600 animate-pulse" />}
                {analysis.status === "NON-COMPLIANT" && <XCircle className="h-6 w-6 text-red-600" />}
                
                <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                  analysis.status === "COMPLIANT" ? "bg-emerald-100 text-emerald-800" :
                  analysis.status === "PARTIALLY COMPLIANT" ? "bg-amber-100 text-amber-800" :
                  "bg-red-100 text-red-800"
                }`}>
                  {analysis.status === "COMPLIANT" ? "Compliant" :
                   analysis.status === "PARTIALLY COMPLIANT" ? "Partially Compliant" : 
                   "Non-Compliant"}
                </span>
              </div>
            </div>

            {/* Score Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-gray-200">
              <div className="p-1.5 bg-white border border-slate-100 rounded-lg">
                <span className="text-[9px] text-zinc-400 block uppercase font-mono">{t.complianceScore}</span>
                <span className={`text-lg font-black font-mono ${analysis.complianceScore > 75 ? "text-emerald-600" : analysis.complianceScore > 50 ? "text-amber-600" : "text-red-500"}`}>
                  {analysis.complianceScore}%
                </span>
              </div>

              <div className="p-1.5 bg-white border border-slate-100 rounded-lg">
                <span className="text-[9px] text-zinc-400 block uppercase font-mono">{t.riskScore}</span>
                <span className={`text-lg font-black font-mono ${analysis.riskScore < 30 ? "text-emerald-600" : "text-red-500"}`}>
                  {analysis.riskScore}%
                </span>
              </div>

              <div className="p-1.5 bg-white border border-slate-100 rounded-lg">
                <span className="text-[9px] text-zinc-400 block uppercase font-mono">{t.aiApprovalProb}</span>
                <span className="text-lg font-black text-[#2563EB] font-mono">
                  {analysis.approvalProbability}%
                </span>
              </div>
            </div>

            <div className="text-[9px] text-zinc-400 leading-snug pt-2 border-t border-gray-200 italic">
              {t.aiVerificationDisclaimer}
            </div>
          </div>

          {/* Violations & Corrections Column */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Violations */}
            <div className="space-y-2">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block flex items-center gap-1.5">
                <AlertTriangle className="h-4.5 w-4.5 text-red-500" />
                {t.violationsFound}
              </span>

              {analysis.nonCompliantItems.length === 0 ? (
                <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-150 p-2.5 rounded-lg flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>{t.aiNoViolations}</span>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {analysis.nonCompliantItems.map((item, idx) => (
                    <li key={idx} className="text-xs text-red-800 bg-red-50 border border-red-150 p-2.5 rounded-lg font-sans leading-relaxed">
                      ❌ {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Corrections */}
            {analysis.recommendedCorrections.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider block flex items-center gap-1.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-amber-500" />
                  {t.correctionsNeeded}
                </span>
                <ul className="space-y-1.5">
                  {analysis.recommendedCorrections.map((corr, idx) => (
                    <li key={idx} className="text-xs text-amber-800 bg-amber-50 border border-amber-150 p-2.5 rounded-lg leading-relaxed">
                      💡 {corr}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Historical Guidelines Excerpts mapping */}
            <div className="space-y-2 bg-[#1F2937] text-[#E6D8B6] p-4 rounded-xl border border-slate-800">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-350 block flex items-center gap-1">
                <Bookmark className="h-3.5 w-3.5 text-blue-400" />
                {t.ruleExcerpts}
              </span>
              <ul className="space-y-2">
                {analysis.guidelineExcerpts.map((exc, idx) => (
                  <li key={idx} className="text-[11px] font-mono leading-relaxed border-b border-slate-800 last:border-none pb-2 last:pb-0">
                    "{exc}"
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
