/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  TrendingUp,
  AlertTriangle,
  FolderOpen,
  Home,
  CheckCircle,
  FileCheck,
  ShieldCheck,
  Clock,
  UserCheck,
  Activity
} from "lucide-react";
import { Parcel, InterventionRequest, HistoricCity } from "../types";

import { translations } from "../translations";

interface DashboardStatsProps {
  lang?: "fr" | "ar" | "en";
  city: HistoricCity;
  parcels: Parcel[];
  requests: InterventionRequest[];
  onSelectParcel: (parcel: Parcel) => void;
  activeRole: string;
}

export default function DashboardStats({
  city,
  parcels,
  requests,
  onSelectParcel,
  activeRole,
  lang = "fr"
}: DashboardStatsProps) {
  const t = translations[lang];
  // Calculations
  const totalParcels = parcels.length;
  
  // Grouping statuses
  const urgentCount = parcels.filter((p) => p.buildingStatus === "Danger" || p.buildingStatus === "Ruins").length;
  const mediumCount = parcels.filter((p) => p.buildingStatus === "Altering").length;
  const stableCount = parcels.filter((p) => p.buildingStatus === "Excellent" || p.buildingStatus === "Good").length;

  const pendingRequests = requests.filter((r) => r.status === "Pending").length;
  const approvedRequestsCount = requests.filter((r) => r.status === "Approved").length;

  // Active City Hectares matching selection
  const totalArea = city.totalAreaHectares;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6" id="territorial-kpi-dashboard">
      
      {/* 4 KPI Cards */}
      <div className="xl:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI Card 1: Safeguarded Area */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow transition flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-500 text-xs font-sans tracking-wide uppercase">{t.dashAreaTitle}</span>
              <h4 className="text-2xl font-bold text-slate-800 font-mono mt-1">
                {totalArea.toLocaleString()} <span className="text-xs text-zinc-500">Ha</span>
              </h4>
            </div>
            <span className="bg-[#1F5E4E]/10 text-[#1F5E4E] p-2 rounded-lg">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500">
            <span className="text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" />
              UNESCO
            </span>
            <span>{t.dashAreaSub}</span>
          </div>
        </div>

        {/* KPI Card 2: Registered Parcels */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow transition flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-500 text-xs font-sans tracking-wide uppercase">{t.dashParcelsTitle}</span>
              <h4 className="text-2xl font-bold text-slate-800 font-mono mt-1">
                {city.parcelsCount.toLocaleString()} <span className="text-xs text-zinc-500">{t.unitUnits}</span>
              </h4>
            </div>
            <span className="bg-[#2563EB]/10 text-[#2563EB] p-2 rounded-lg">
              <FolderOpen className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-550">
            <span className="font-semibold text-blue-700 bg-blue-50 px-1 py-0.5 rounded font-mono">
              PPSMVSS
            </span>
            <span>{t.dashParcelsSub}</span>
          </div>
        </div>

        {/* KPI Card 3: Vulnerable Structures */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow transition flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-500 text-xs font-sans tracking-wide uppercase">{t.dashCriticalTitle}</span>
              <h4 className="text-2xl font-bold text-red-600 font-mono mt-1">
                {urgentCount} <span className="text-xs text-red-500 font-normal">{t.unitSectors}</span>
              </h4>
            </div>
            <span className="bg-red-50 text-[#E63946] p-2 rounded-lg">
              <AlertTriangle className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-zinc-500">
            <span className="font-semibold text-red-700 bg-red-50 px-1.5 py-0.5 rounded font-mono">
              {t.dashHighRisk}
            </span>
            <span>{t.dashCriticalSub}</span>
          </div>
        </div>

        {/* KPI Card 4: Pending Interventions */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow transition flex flex-col justify-between block">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-zinc-500 text-xs font-sans tracking-wide uppercase">{t.dashPendingTitle}</span>
              <h4 className="text-2xl font-bold text-[#1F5E4E] font-mono mt-1">
                {pendingRequests} <span className="text-xs text-zinc-500 font-normal">{t.unitActive}</span>
              </h4>
            </div>
            <span className="bg-[#1F5E4E]/10 text-[#1F5E4E] p-2 rounded-lg">
              <Clock className="h-4.5 w-4.5 animate-spin" style={{ animationDuration: "12s" }} />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-zinc-500">
            <span className="font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-mono">
              {approvedRequestsCount} {t.unitApproved}
            </span>
            <span>{t.dashTraceable}</span>
          </div>
        </div>

      </div>

      {/* Role and system view HUD */}
      <div className="bg-[#1F5E4E] text-white p-4 rounded-xl border border-[#164338] shadow-md flex flex-col justify-between relative overflow-hidden">
        {/* Background watermark */}
        <div className="absolute -right-6 -bottom-6 text-white/5 font-bold text-7xl select-none uppercase font-mono">SaaS</div>
        
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-emerald-200 font-mono text-[10px] uppercase tracking-widest font-semibold">{t.dashRolePermActive}</span>
          </div>
          <h4 className="text-lg font-bold text-[#E6D8B6] font-sans tracking-wide">{activeRole} {t.dashWorkspace}</h4>
          <p className="text-white/80 text-xs mt-1 leading-relaxed">
            {activeRole === "Administrator" && t.roleDescAdmin}
            {activeRole === "Urban Planner" && t.roleDescPlanner}
            {activeRole === "Municipality" && t.roleDescMunicipality}
            {activeRole === "Cultural Authority" && t.roleDescCulture}
            {activeRole === "Property Owner" && t.roleDescOwner}
            {activeRole === "Consultant" && t.roleDescConsultant}
          </p>
        </div>
        
        <div className="mt-4 border-t border-white/10 pt-2 flex items-center justify-between text-[10px] font-mono text-[#E6D8B6]">
          <span>{t.dashAuthority}</span>
          <span className="bg-white/10 text-white px-2 py-0.5 rounded">{t.dashSecureTrace}</span>
        </div>
      </div>

      {/* Heritage Vulnerability Statistics / Dynamic SVG Bar Chart */}
      <div className="xl:col-span-3 bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
        <div className="flex justify-between items-center mb-3">
          <span className="text-zinc-700 text-xs font-bold uppercase tracking-wider font-sans flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-[#1F5E4E]" />
            {t.dashIntegrityTitle}
          </span>
          <span className="text-zinc-405 font-mono text-[10px]">{t.dashSampling}</span>
        </div>

        {/* Visual Bar of Integrity status */}
        <div className="space-y-3.5 my-2">
          {/* Progress scale */}
          <div>
            <div className="flex justify-between text-xs text-zinc-550 mb-1 font-sans">
              <span className="flex items-center gap-1.5 font-medium"><span className="h-3 w-3 rounded-full bg-emerald-500" /> {t.dashStable}</span>
              <span className="font-bold font-mono">{( (stableCount/totalParcels)*100 ).toFixed(0)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${(stableCount/totalParcels)*100}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-550 mb-1 font-sans">
              <span className="flex items-center gap-1.5 font-medium"><span className="h-3 w-3 rounded-full bg-amber-500" /> {t.dashMedium}</span>
              <span className="font-bold font-mono">{( (mediumCount/totalParcels)*100 ).toFixed(0)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="bg-amber-505 bg-amber-500 h-full transition-all duration-1000" style={{ width: `${(mediumCount/totalParcels)*100}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-550 mb-1 font-sans">
              <span className="flex items-center gap-1.5 font-bold text-red-600"><span className="h-3 w-3 rounded-full bg-red-500" /> {t.dashUrgent}</span>
              <span className="font-bold font-mono text-red-600">{( (urgentCount/totalParcels)*100 ).toFixed(0)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="bg-red-500 h-full transition-all duration-1000" style={{ width: `${(urgentCount/totalParcels)*100}%` }} />
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-zinc-400 mt-2 pt-2 border-t border-gray-100">
          <span>{t.dashFormula}</span>
          <span>{t.dashAuditOn}</span>
        </div>
      </div>

      {/* Live System Alerts / Log stream */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-zinc-700 text-xs font-bold uppercase tracking-wider font-sans mb-3 block">
            {t.dashLedger}
          </span>

          <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
            {requests.map((req) => (
              <div key={req.id} className="text-xs border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="font-mono font-bold text-slate-800">{req.id}</span>
                  <span className={`text-[9px] px-1.5 rounded-full font-mono font-semibold ${
                    req.status === "Approved" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                    req.status === "Pending" ? "bg-amber-50 text-amber-700 border border-amber-200" :
                    "bg-gray-150 text-gray-700"
                  }`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-zinc-550 text-[11px] truncate font-sans text-gray-600">{req.title}</p>
                <div className="flex justify-between items-center text-[9px] text-zinc-400 mt-1">
                  <span>{t.dashOwnerShort}: {req.applicant.slice(0, 15)}...</span>
                  <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-[10px] text-zinc-400 mt-2 border-t border-gray-100 pt-2 flex justify-between items-center">
          <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {t.dashSyncOk}</span>
          <span>{t.dashSecuredLedger}</span>
        </div>
      </div>

    </div>
  );
}
