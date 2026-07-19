/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Printer,
  X,
  ShieldCheck,
  CheckCircle,
  FileCheck,
  Award,
  Signature
} from "lucide-react";
import { Parcel, Building, ComplianceAnalysis } from "../types";

import { translations } from "../translations";

interface ReportTemplateProps {
  lang?: "fr" | "ar" | "en";
  parcel: Parcel;
  building: Building | null;
  onClose: () => void;
  cityName: string;
}

export default function ReportTemplate({
  parcel,
  building,
  onClose,
  cityName,
  lang = "fr"
}: ReportTemplateProps) {
  const t = translations[lang];
  const handlePrint = () => {
    window.print();
  };

  // Generate date
  const reportDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  return (
    <div className="bg-white text-zinc-900 rounded-xl border border-gray-300 shadow-2xl relative w-full overflow-hidden flex flex-col max-h-[90vh]" id="report-bulletin-template">
      
      {/* Top action toolbar (Invisible in true print mode) */}
      <div className="bg-zinc-150 bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center print:hidden">
        <span className="text-xs font-semibold text-zinc-650 flex items-center gap-1">
          <FileCheck className="h-4 w-4 text-[#1F5E4E]" />
          Pre-Formatted PDF Clearance Bulletin ready
        </span>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="bg-[#1F5E4E] hover:bg-[#164338] text-[#E6D8B6] font-bold px-4 py-1.5 rounded text-xs flex items-center gap-1.5 transition active:scale-97 shadow"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
          <button
            onClick={onClose}
            className="border border-gray-300 px-3 py-1.2 rounded text-xs text-gray-600 hover:bg-gray-100 transition"
          >
            Close Report
          </button>
        </div>
      </div>

      {/* Main Printable Document Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-white shrink-0 print:p-0 print:overflow-visible">
        
        {/* Official Header */}
        <div className="text-center space-y-1.5 border-b-2 border-[#1F5E4E] pb-3">
          <h4 className="text-xs font-serif uppercase tracking-widest font-semibold text-gray-600">
            République Algérienne Démocratique et Populaire
          </h4>
          <h3 className="text-sm font-serif uppercase tracking-wider font-bold text-slate-800">
            Ministère de la Culture et des Arts
          </h3>
          <h2 className="text-base font-sans font-extrabold uppercase text-[#1F5E4E] tracking-wide">
            Agence Nationale des Secteurs Sauvegardés (ANSS)
          </h2>
          <p className="text-[9px] font-mono text-zinc-400">
            INTELLIGENT PPSMVSS PLATFORM • TERRITORIA REPORT DIVISION • SECURE #ANSS-30791
          </p>
        </div>

        {/* Report Identification Title */}
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 font-sans tracking-wide">
              PPSMVSS Regulatory & Diagnostics Bulletin
            </h1>
            <p className="text-xs text-zinc-550 mt-1">
              Official Heritage Ledger Report generated for Parcel <strong className="text-slate-800 font-mono">{parcel.id}</strong> in <strong className="text-[#1F5E4E]">{cityName}</strong>.
            </p>
          </div>
          <div className="text-right font-mono text-xs text-zinc-500">
            <div>Date: {reportDate}</div>
            <div>{t.rtInspectorCode} <span className="font-bold">ANSS-2026-X9</span></div>
          </div>
        </div>

        {/* Two-Column Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* Column A: Parcel Identity */}
          <div className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50/50">
            <h3 className="text-xs font-extrabold text-slate-850 uppercase tracking-widest border-b border-gray-200 pb-1.5">
              I. Parcel Census & Blueprint Registry
            </h3>
            
            <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs">
              <div>
                <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.rtParcelId}</span>
                <span className="font-mono font-bold text-slate-800">{parcel.id}</span>
              </div>
              <div>
                <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.rtEstablishment}</span>
                <span className="font-semibold text-slate-700">{parcel.constructionCentury}</span>
              </div>
              <div className="col-span-2">
                <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.rtOwnerCaretaker}</span>
                <span className="font-medium text-[#1F5E4E]">{parcel.owner}</span>
              </div>
              <div>
                <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.rtAreaSize}</span>
                <span className="font-mono font-bold text-slate-800">{parcel.areaSqm} sqm</span>
              </div>
              <div>
                <span className="text-zinc-500 block uppercase text-[9px] font-mono">{t.rtProtLevel}</span>
                <span className="font-bold text-[#2563EB]">{parcel.protectionLevel}</span>
              </div>
            </div>

            {building && (
              <div className="pt-2 border-t border-gray-200 text-xs text-zinc-600 grid grid-cols-2 gap-1.5">
                <div><strong>{t.rtStories}</strong> {building.heightLevels} Levels</div>
                <div><strong>{t.rtCategory}</strong> {building.category}</div>
                <div className="col-span-2"><strong>{t.rtFacade}</strong> {building.facadeStyle}</div>
              </div>
            )}
          </div>

          {/* Column B: Diagnostic Pathology */}
          <div className="border border-zinc-200 rounded-lg p-4 space-y-3 bg-[#111] text-zinc-300">
            <h3 className="text-xs font-extrabold text-gray-200 uppercase tracking-widest border-b border-zinc-800 pb-1.5 font-mono">
              II. PatrimIA Diagnostics Pathology Report
            </h3>
            
            <div className="grid grid-cols-2 gap-x-2 gap-y-3.5 text-xs font-mono">
              <div>
                <span className="text-[9px] text-zinc-500 block">{t.rtMoisture}</span>
                <span className="text-sm font-bold text-[#E6D8B6]">{parcel.patrimia.moistureIndex}% RH</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 block">{t.rtThermal}</span>
                <span className="text-sm font-bold text-[#E6D8B6]">{parcel.patrimia.thermalLossIndex}% index</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 block">{t.rtStructural}</span>
                <span className={`text-xs font-bold ${parcel.patrimia.structuralCracks ? "text-[#E63946]" : "text-emerald-400"}`}>
                  {parcel.patrimia.structuralCracks ? `ACTIVE (${parcel.patrimia.structuralSeverity})` : "SECURE / NO CRACKS"}
                </span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 block">{t.rtLaser}</span>
                <span className="text-xs text-white">{parcel.patrimia.pointCloudStatus}</span>
              </div>
            </div>
            
            <p className="text-[10px] text-zinc-500 leading-snug border-t border-zinc-850 pt-2 font-sans italic">
              These diagnostics synchronize live feeds with PatrimIA point clouds and optical crack sensors deployed on local supports.
            </p>
          </div>

        </div>

        {/* Dynamic Map Placement Sketch Mock */}
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/20">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest pb-1.5 border-b border-gray-200">
            III. Vector Layout Registry
          </h3>
          <div className="flex justify-between items-center gap-6 mt-3 text-xs">
            <div className="space-y-1 text-zinc-650 flex-1">
              <p>{t.rtCoordsRecorded} <strong>EPSG:30791 (Sahara North Grid CRS)</strong>.</p>
              <p>{t.rtNodes} <span className="font-mono text-zinc-550 text-[11px] block">{JSON.stringify(parcel.coordinates)}</span></p>
            </div>
            <div className="w-24 h-24 border border-zinc-300 rounded bg-white flex items-center justify-center font-mono text-[9px] text-zinc-400 uppercase select-none shrink-0 border-dashed">
              Plotted Scale
            </div>
          </div>
        </div>

        {/* Regulatory recommendations and clearance section */}
        <div className="border-t-2 border-slate-350 pt-4 space-y-3.5">
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">
            IV. Cultural Priority Recommendation Matrix
          </h3>

          <div className="p-4 border border-gray-200 rounded-lg space-y-2 text-xs">
            <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
              <span className="font-bold text-[#1F5E4E]">{t.rtUrgentType}</span>
              <span className="font-mono text-slate-800 font-bold">{t.rtConservationClass}</span>
            </div>
            <p className="text-zinc-650 leading-relaxed">
              Based on automated algorithms, the building condition status (represented as <strong>{parcel.buildingStatus}</strong>) mapped with high humidity seepage risk requires immediate slaked lime structural injections, lime-grout underpinning, and cedarwood corbel struts reinforcements.
            </p>
          </div>
        </div>

        {/* Official Seals and Signature blocks */}
        <div className="flex justify-between items-end gap-12 pt-8">
          <div className="text-center font-mono space-y-1 animate-pulse flex flex-col items-center">
            <Award className="h-10 w-10 text-[#1F5E4E] opacity-75" />
            <div className="text-[10px] text-zinc-500 uppercase mt-1">Ministère de la Culture</div>
            <div className="text-[9px] text-[#1F5E4E] font-bold tracking-widest">{t.rtSeal}</div>
          </div>

          <div className="border-t border-gray-500 w-64 text-center text-xs space-y-1 text-zinc-500 pt-1 font-mono">
            <div className="flex justify-center mb-1 text-slate-800 font-serif italic text-sm">
              <Signature className="h-5 w-5 text-indigo-700 mr-1.5" />
              Directeur ANSS Casbah
            </div>
            <span>{t.rtStamp}</span>
            <div className="font-bold text-[9px] text-gray-700">VAL-BULL-30791-SECURE</div>
          </div>
        </div>

      </div>
    </div>
  );
}
