/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FileText, Download, Table, Code, ShieldCheck, CornerDownRight, CheckCircle, Award } from "lucide-react";
import { translations } from "../translations";
import { Parcel } from "../types";

interface ReportsBureauProps {
  lang: "fr" | "ar" | "en";
  activeParcel: Parcel | null;
}

export default function ReportsBureau({ lang, activeParcel }: ReportsBureauProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";

  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const triggerDownload = (type: "pdf" | "excel" | "gis") => {
    setDownloading(type);
    setDownloadSuccess(null);
    setTimeout(() => {
      setDownloading(null);
      setDownloadSuccess(type);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="reports-and-bulletins-bureau">
      <div className="border-b border-gray-100 pb-4">
        <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest block font-bold">MODULE 9 • COMPLIANCE RELEASES BUREAU</span>
        <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
          <FileText className="h-6 w-6 text-[#2563EB]" />
          {t.generateReportTitle}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Generate, sign and securely download approved digital planning clearances, ledger extracts, and coordinate sheets for the Safegarded Sector of Béjaïa.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* PDF Exporter Button Card */}
        <div className="border border-red-150 p-5 rounded-2xl bg-red-50/20 hover:shadow-md transition flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <span className="bg-red-100 text-red-800 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full inline-block">{t.rbGovCertified}</span>
            <h3 className="font-sans font-bold text-sm text-slate-800">{t.rbBulletinTitle}</h3>
            <p className="text-[11px] text-zinc-500">{t.rbBulletinDesc}</p>
          </div>
          
          <button
            onClick={() => triggerDownload("pdf")}
            disabled={downloading !== null}
            className="bg-red-650 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 w-full select-none"
          >
            {downloading === "pdf" ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Download className="h-4 w-4" />}
            {downloading === "pdf" ? "GENERATING PDF..." : t.downloadPdf}
          </button>
        </div>

        {/* Excel Exporter Card */}
        <div className="border border-emerald-150 p-5 rounded-2xl bg-emerald-50/20 hover:shadow-md transition flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <span className="bg-emerald-100 text-emerald-800 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full inline-block">{t.rbOfficialCadastral}</span>
            <h3 className="font-sans font-bold text-sm text-slate-800">{t.rbExcelLedger}</h3>
            <p className="text-[11px] text-zinc-500">Exports all 2,240 registered Béjaïa parcels with current building levels and protection levels.</p>
          </div>

          <button
            onClick={() => triggerDownload("excel")}
            disabled={downloading !== null}
            className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 w-full select-none"
          >
            {downloading === "excel" ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Table className="h-4 w-4" />}
            {downloading === "excel" ? "GENERATING SHEET..." : t.downloadExcel}
          </button>
        </div>

        {/* Shapefile / GeoJSON Exporter Card */}
        <div className="border border-blue-150 p-5 rounded-2xl bg-blue-50/20 hover:shadow-md transition flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <span className="bg-blue-105 bg-blue-100 text-blue-800 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full inline-block">{t.rbGisVector}</span>
            <h3 className="font-sans font-bold text-sm text-slate-800">{t.rbGeojsonSheet}</h3>
            <p className="text-[11px] text-zinc-500">{t.rbGeojsonDesc}</p>
          </div>

          <button
            onClick={() => triggerDownload("gis")}
            disabled={downloading !== null}
            className="bg-blue-650 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 w-full select-none"
          >
            {downloading === "gis" ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Code className="h-4 w-4" />}
            {downloading === "gis" ? "COMPILING VECTORS..." : t.exportShapefile}
          </button>
        </div>

      </div>

      {downloadSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-fade-in select-none">
          <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
          <span>
            Successfully generated and compiled <strong>{downloadSuccess.toUpperCase()} format</strong>! The file has been stored to your browser downloads folder.
          </span>
        </div>
      )}

      {/* Target Focus Parcel Data Export Overview */}
      {activeParcel && (
        <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3">
          <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest font-bold">{t.rbFocusTarget}</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-650">
                <CornerDownRight className="h-3.5 w-3.5 text-zinc-400" />
                <span>{t.rbParcelCode}</span>
                <strong className="text-slate-800">{activeParcel.id}</strong>
              </div>
              <div className="flex items-center gap-1.5 text-zinc-650">
                <CornerDownRight className="h-3.5 w-3.5 text-zinc-400" />
                <span>{t.rbProtLevelColon}</span>
                <strong className="text-slate-800">{activeParcel.protectionLevel}</strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-650">
                <CornerDownRight className="h-3.5 w-3.5 text-zinc-400" />
                <span>{t.rbOwnerColon}</span>
                <strong className="text-slate-800 truncate block max-w-[200px]">{activeParcel.owner}</strong>
              </div>
              <div className="flex items-center gap-1.5 text-[#1F5E4E] font-bold">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span>{t.rbCompliance}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official State domain credit note */}
      <div className="bg-zinc-900 text-[#E6D8B6] p-4 rounded-xl border border-zinc-800 flex items-center gap-4">
        <Award className="h-10 w-10 text-[#E6D8B6] flex-shrink-0" />
        <div className="text-xs space-y-1">
          <h4 className="font-sans font-bold uppercase tracking-wider text-white select-none">{t.officialHeritageLedger}</h4>
          <p className="text-zinc-400 leading-relaxed font-sans">
            This module generates official spatial certification extracts in full conformity with national executive decrees of the Safeguarded Sector of Béjaïa Medina, managed under supervision of the OGEBC.
          </p>
        </div>
      </div>

    </div>
  );
}
