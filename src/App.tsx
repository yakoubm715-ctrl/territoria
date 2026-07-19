/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import i18n from "./i18n";
import {
  CITIES,
  SECTORS,
  ZONES,
  BLOCKS,
  PARCELS,
  BUILDINGS,
  GIS_LAYERS,
  INITIAL_REQUESTS
} from "./data";
import {
  UserRole,
  HistoricCity,
  Parcel,
  Building,
  InterventionRequest,
  GISLayer,
  AuditLog
} from "./types";

// Core components
import MapContainer from "./components/MapContainer";
import ParcelPanel from "./components/ParcelPanel";
import AuthContainer from "./components/AuthContainer";
import GisDataManager from "./components/GisDataManager";
import AiComplianceVerification from "./components/AiComplianceVerification";
import TerritorialAnalysis from "./components/TerritorialAnalysis";
import HeritagePriorityCalculator from "./components/HeritagePriorityCalculator";
import ProjectMonitoring from "./components/ProjectMonitoring";
import ReportsBureau from "./components/ReportsBureau";
import InterventionForm from "./components/InterventionForm";

// Translations
import { translations } from "./translations";

// Symbols
import {
  Compass,
  LayoutDashboard,
  Map,
  Layers,
  Database,
  Sparkles,
  BarChart2,
  Calculator,
  FolderGit,
  FileText,
  UserCheck,
  Globe,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Wrench,
  Activity,
  Award
} from "lucide-react";

type ModuleId =
  | "dashboard"
  | "gismap"
  | "parcelinfo"
  | "intervention"
  | "ai"
  | "territorial"
  | "priority"
  | "monitoring"
  | "reports";

interface SessionData {
  username: string;
  role: UserRole;
  agency: string;
  lang: "fr" | "ar" | "en";
}

export default function App() {
  // Authentication guard
  const [session, setSession] = useState<SessionData | null>(null);
  
  // Language & layout configuration
  const [lang, setLang] = useState<"fr" | "ar" | "en">("fr");

  useEffect(() => {
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);
  
  // Navigation Module tracking
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");

  // Geospatial & database state management
  const [selectedCityId, setSelectedCityId] = useState<string>("bejaia-medina"); // Focus on Béjaïa casework
  const [parcels, setParcels] = useState<Parcel[]>(PARCELS);
  const [selectedParcelId, setSelectedParcelId] = useState<string>("parcel-bj-101");
  const [gisLayers, setGisLayers] = useState<GISLayer[]>(GIS_LAYERS);
  const [requests, setRequests] = useState<InterventionRequest[]>(INITIAL_REQUESTS);
  
  // Internal HUD trigger states
  const [isSyncingPatrimIA, setIsSyncingPatrimIA] = useState<boolean>(false);
  const [showDirectForm, setShowDirectForm] = useState<boolean>(false);
  const [toastNotification, setToastNotification] = useState<string>("");

  const t = translations[lang];
  const isRTL = lang === "ar";

  // Helpers to resolve hierarchies
  const currentCity = CITIES.find((c) => c.id === selectedCityId) || CITIES[0];
  const currentSectors = SECTORS.filter((s) => s.cityId === selectedCityId);
  const currentParcels = parcels.filter((p) => {
    const block = BLOCKS.find((b) => b.id === p.blockId);
    if (!block) return false;
    const zone = ZONES.find((z) => z.id === block.zoneId);
    if (!zone) return false;
    const sector = SECTORS.find((s) => s.id === zone.sectorId);
    if (!sector) return false;
    return sector.cityId === selectedCityId;
  });

  const selectedParcel = parcels.find((p) => p.id === selectedParcelId) || null;
  const selectedParcelBuilding = BUILDINGS.find((b) => b.parcelId === selectedParcelId) || null;

  // Notification Toast Trigger
  const triggerToast = (msg: string) => {
    setToastNotification(msg);
    setTimeout(() => setToastNotification(""), 4500);
  };

  // Auth callback
  const handleAuthSuccess = (sess: SessionData) => {
    setSession(sess);
    setLang(sess.lang);
    triggerToast(`Authenticated successfully. Session loaded as ${sess.role}`);
  };

  // Add Comment/Audit Log inside Module 8
  const handleAddNewComment = (requestId: string, log: AuditLog) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId) {
          const updatedHistory = [...req.history, log];
          return {
            ...req,
            history: updatedHistory,
            // Automatically mark reviewed status if inspector adds notes
            status: "Under Review (OGEBC)",
          };
        }
        return req;
      })
    );
    triggerToast(`Audit signature ${log.signature} appended securely to ledger.`);
  };

  // Add new imported vector layer via GIS manager
  const handleAddLiveGisLayer = (newLyr: GISLayer) => {
    setGisLayers((prev) => [newLyr, ...prev]);
    triggerToast(`Geospatial raster/vector parsed successfully: ${newLyr.name}`);
  };

  // Toggle active layers
  const handleToggleLayer = (layerId: string) => {
    setGisLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, active: !layer.active } : layer
      )
    );
  };

  // Submit new direct intervention request via sidebar form
  const handleFormSubmission = (newReq: InterventionRequest) => {
    setRequests((prev) => [newReq, ...prev]);
    // Mutate matching parcel status
    setParcels((prev) =>
      prev.map((p) => {
        if (p.id === newReq.parcelId) {
          return {
            ...p,
            buildingStatus: "Altering",
          };
        }
        return p;
      })
    );
    setShowDirectForm(false);
    setActiveModule("monitoring");
    triggerToast(`Intervention request ${newReq.id} routed to regional docket.`);
  };

  // Apply simulated compliance verification results onto request
  const handleApplyComplianceResult = (requestId: string, ruleset: any) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId) {
          return {
            ...req,
            complianceResult: ruleset,
            // update master status based on compliance status
            status: ruleset.status === "COMPLIANT" ? "Approved" : "Needs Modifications",
          };
        }
        return req;
      })
    );
    triggerToast(`Regulatory check finalized. Action status set to ${ruleset.status}.`);
  };

  // Simulated live diagnostic point cloud scanner
  const handleDiagnosticRealtimeSync = (pId: string) => {
    setIsSyncingPatrimIA(true);
    setTimeout(() => {
      setParcels((prev) =>
        prev.map((par) => {
          if (par.id === pId) {
            return {
              ...par,
              patrimia: {
                ...par.patrimia,
                moistureIndex: Math.min(100, Math.max(10, par.patrimia.moistureIndex + (Math.random() > 0.5 ? 14 : -12))),
                thermalLossIndex: Math.min(100, Math.max(5, par.patrimia.thermalLossIndex + (Math.random() > 0.5 ? 18 : -10))),
                pointCloudStatus: "Available",
                woodRotDetected: Math.random() > 0.7,
                lastScanDate: new Date().toISOString().split("T")[0],
                severity: "Critical"
              }
            };
          }
          return par;
        })
      );
      setIsSyncingPatrimIA(false);
      triggerToast(`PatrimIA Scan Complete! Real-time points cloud synchronized for Parcel ${pId}.`);
    }, 1500);
  };

  // Log Out handler
  const handleExitPlatform = () => {
    setSession(null);
    triggerToast("Logged out of agency portal.");
  };

  // Render authentication screens first if user is guest.
  if (!session) {
    return (
      <AuthContainer onAuthSuccess={handleAuthSuccess} />
    );
  }

  // Active status totals
  const totalHa = currentCity.totalAreaHectares;
  const criticalStructuresCount = currentParcels.filter((p) => p.buildingStatus === "Danger" || p.buildingStatus === "Ruins").length;
  const pendingFormCount = requests.filter((r) => r.status === "Pending").length;

  return (
    <div
      className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans selection:bg-[#2563EB]/25 antialiased"
      dir={isRTL ? "rtl" : "ltr"}
      id="territoria-central-system"
    >
      {/* Toast Notification HUD */}
      {toastNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-[#E6D8B6] text-xs font-mono py-3 px-4 rounded-xl shadow-2xl flex items-center gap-2.5 animate-slide-in">
          <Activity className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
          <span>{toastNotification}</span>
        </div>
      )}

      {/* Main Unified Government Design Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 px-6 py-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-4">
        
        {/* Left: Branding & Status */}
        <div className="flex items-center gap-3">
          <div className="bg-[#2563EB] text-[#E6D8B6] p-2.5 rounded-xl flex items-center justify-center shadow-lg">
            <Compass className="h-5.5 w-5.5 rotate-45 text-[#E6D8B6] animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white font-sans flex items-center gap-1.5 leading-none">
              TERRITOR<span className="text-[#E6D8B6] italic font-serif font-medium">IA</span>
            </h1>
            <p className="text-[9px] text-zinc-400 font-mono tracking-widest mt-1 uppercase flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              {t.secureCadastralPortal}
            </p>
          </div>
        </div>

        {/* Right Actions, Language Selector, session details */}
        <div className="flex items-center gap-3 flex-wrap">
          
          {/* Active credential panel */}
          <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs">
            <UserCheck className="h-4 w-4 text-emerald-400" />
            <div className="text-left font-sans" style={{ direction: "ltr" }}>
              <span className="block font-bold text-white text-[11px] truncate max-w-[120px]">{session.username}</span>
              <span className="block text-[8px] text-zinc-400 font-mono tracking-wide uppercase truncate max-w-[120px]">{session.role}</span>
            </div>
          </div>

          {/* Interactive Language Selector flags */}
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setLang("fr")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                lang === "fr" ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              FR
            </button>
            <button
              onClick={() => setLang("ar")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                lang === "ar" ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              عربي
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                lang === "en" ? "bg-[#2563EB] text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>

          {/* Log Out button */}
          <button
            onClick={handleExitPlatform}
            className="p-2.5 bg-slate-800 hover:bg-red-950 text-slate-350 hover:text-red-400 rounded-xl transition border border-slate-700"
            title="Log Out"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
          
        </div>
      </header>

      {/* Primary Grid Layout: Left Structural Sidebar Navigation & Core Viewport */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT COMPACT SIDEBAR NAVIGATION (Autodesk style) */}
        <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
          
          <div className="p-4 border-b border-slate-800">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block mb-1 font-bold">{t.caseStudyFocus}</span>
            <div className="bg-slate-800/40 p-2.5 rounded-xl border border-slate-800 flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#E6D8B6] flex-shrink-0 animate-ping"></div>
              <span className="text-white text-xs font-bold font-sans">{t.bejaiaSafeguarded}</span>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            
            {/* Nav Title header */}
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block px-2.5 py-1">{t.operationalModules}</span>

            {/* Link 1: Dashboard */}
            <button
              onClick={() => { setActiveModule("dashboard"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "dashboard"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
              <span>{t.dashboardTitle}</span>
            </button>

            {/* Link 2: GIS Viewer */}
            <button
              onClick={() => { setActiveModule("gismap"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "gismap"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Map className="h-4.5 w-4.5" />
              <span>{t.interactiveMapTitle}</span>
            </button>

            {/* Link 3: Parcel Info System */}
            <button
              onClick={() => { setActiveModule("parcelinfo"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "parcelinfo"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Layers className="h-4.5 w-4.5" />
              <span>{t.parcelSystemTitle}</span>
            </button>

            {/* Link 4: AI Regulatory Compliance Engine */}
            <button
              onClick={() => { setActiveModule("ai"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "ai"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Sparkles className="h-4.5 w-4.5 text-amber-400 animate-pulse" />
              <span>{t.aiComplianceEngine}</span>
            </button>

            {/* Link 5: Territorial Analysis */}
            <button
              onClick={() => { setActiveModule("territorial"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "territorial"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <BarChart2 className="h-4.5 w-4.5" />
              <span>{t.thematicAnalysis}</span>
            </button>

            {/* Link 6: Heritage Priority Index */}
            <button
              onClick={() => { setActiveModule("priority"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "priority"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Calculator className="h-4.5 w-4.5" />
              <span>{t.priorityIndexCalculator}</span>
            </button>

            {/* Link 7: Project Monitoring timeline */}
            <button
              onClick={() => { setActiveModule("monitoring"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "monitoring"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <FolderGit className="h-4.5 w-4.5" />
              <span>{t.projectPipeline}</span>
              {pendingFormCount > 0 && (
                <span className="ml-auto bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full animate-bounce">
                  {pendingFormCount}
                </span>
              )}
            </button>

            {/* Link 8: Reports Bureau */}
            <button
              onClick={() => { setActiveModule("reports"); setShowDirectForm(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition ${
                activeModule === "reports"
                  ? "bg-[#2563EB] text-white font-bold"
                  : "text-zinc-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <FileText className="h-4.5 w-4.5" />
              <span>{t.generateReportTitle}</span>
            </button>

            {/* Link 9: GIS Data Manager */}
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block px-2.5 py-1.5">{t.administration}</span>
            <button
              onClick={() => { setActiveModule("dashboard"); setShowDirectForm(false); setTimeout(() => {
                const el = document.getElementById("gis-data-manager-dashboard");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 120); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-zinc-400 hover:text-white hover:bg-slate-800/50"
            >
              <Database className="h-4.5 w-4.5 text-[#E6D8B6]" />
              <span>{t.gisManagerTitle}</span>
            </button>

          </nav>

          {/* Footer of sidebar */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-[10px] text-zinc-500 font-mono space-y-1 leading-normal select-none">
            <span>Server Ingress: Port 3000</span>
            <span className="block text-emerald-500 font-semibold">• GPS: Béjaïa Medina</span>
          </div>

        </aside>

        {/* PRIMARY MAIN CONSOLE RENDER AREA */}
        <main className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Module 1: Dashboard Home */}
          {activeModule === "dashboard" && (
            <div className="space-y-6">
              
              {/* Introduction Banner card */}
              <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest font-bold">{t.caseStudyPlatform}</span>
                  <h2 className="text-xl font-bold text-slate-900 font-sans tracking-wide">
                    {currentCity.name} <span className="font-mono text-xs text-zinc-500">({currentCity.region})</span>
                  </h2>
                  <p className="text-xs text-zinc-650 max-w-4xl line-clamp-2">
                    {currentCity.description}
                  </p>
                </div>

                <button
                  onClick={() => { setShowDirectForm(true); }}
                  className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 select-none self-start md:self-auto shrink-0"
                >
                  <Wrench className="h-4 w-4" />
                  <span>{t.newInterventionRequest}</span>
                </button>
              </div>

              {/* ArcGIS styled KPI counter row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Ha */}
                <div className="bg-white p-4.5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow transition flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">{t.totalAreaHectaresLabel}</span>
                    <h4 className="text-2xl font-extrabold text-slate-800 font-mono mt-1">{totalHa} Ha</h4>
                    <span className="text-[10px] text-zinc-500 mt-1 block">{t.kpiAreaSub}</span>
                  </div>
                  <span className="bg-[#1F5E4E]/10 text-[#1F5E4E] p-2 rounded-xl">
                    <Compass className="h-5 w-5" />
                  </span>
                </div>

                {/* monitored */}
                <div className="bg-white p-4.5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow transition flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">{t.kpiParcelsLabel}</span>
                    <h4 className="text-2xl font-extrabold text-slate-800 font-mono mt-1">{currentCity.parcelsCount.toLocaleString()} {t.unitParcels}</h4>
                    <span className="text-[10px] text-zinc-500 mt-1 block">{t.kpiParcelsSub}</span>
                  </div>
                  <span className="bg-[#2563EB]/10 text-[#2563EB] p-2 rounded-xl">
                    <Database className="h-5 w-5" />
                  </span>
                </div>

                {/* danger */}
                <div className="bg-white p-4.5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow transition flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">{t.kpiCriticalLabel}</span>
                    <h4 className="text-2xl font-extrabold text-red-600 font-mono mt-1">{criticalStructuresCount} {t.unitZones}</h4>
                    <span className="text-[10px] text-red-500 mt-1 block">{t.kpiCriticalSub}</span>
                  </div>
                  <span className="bg-red-50 text-red-600 p-2 rounded-xl">
                    <Activity className="h-5 w-5" />
                  </span>
                </div>

                {/* license */}
                <div className="bg-white p-4.5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow transition flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold block">{t.kpiDocketsLabel}</span>
                    <h4 className="text-2xl font-extrabold text-slate-800 font-mono mt-1">{requests.length} {t.unitCases}</h4>
                    <span className="text-[10px] text-zinc-500 mt-1 block">{t.kpiDocketsSub}</span>
                  </div>
                  <span className="bg-[#1F5E4E]/10 text-[#1F5E4E] p-2 rounded-xl">
                    <Award className="h-5 w-5" />
                  </span>
                </div>

              </div>

              {/* Map of case study alongside sidebar panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <MapContainer
                    parcels={currentParcels}
                    selectedParcel={selectedParcel}
                    onSelectParcel={(p) => setSelectedParcelId(p.id)}
                    layers={gisLayers}
                    onToggleLayer={handleToggleLayer}
                    patrimiaSynced={isSyncingPatrimIA}
                    selectedCityId={selectedCityId}
                    lang={lang}
                  />
                </div>

                <div className="lg:col-span-1 h-[530px]">
                  {selectedParcel ? (
                    <ParcelPanel
                      parcel={selectedParcel}
                      buildings={BUILDINGS}
                      onClose={() => setSelectedParcelId("")}
                      onOpenInterventionForm={() => setShowDirectForm(true)}
                      onSyncPatrimIA={handleDiagnosticRealtimeSync}
                      isSyncingPatrimIA={isSyncingPatrimIA}
                      onGenerateReport={() => setActiveModule("reports")}
                      lang={lang}
                    />
                  ) : (
                    <div className="bg-white rounded-xl border border-zinc-250 flex flex-col items-center justify-center p-8 h-full text-center shadow-inner">
                      <Compass className="h-10 w-10 text-gray-300 animate-spin" style={{ animationDuration: "14s" }} />
                      <h4 className="font-sans font-bold text-[#1F5E4E] mt-3">{t.selectParcel}</h4>
                      <p className="text-xs text-zinc-400 mt-1.5 max-w-xs">{t.casbahIntroExplain}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic GIS Import Page block integrated into Admin view */}
              <GisDataManager
                lang={lang}
                existingLayers={gisLayers}
                onAddLayer={handleAddLiveGisLayer}
              />

            </div>
          )}

          {/* Module 2: Interactive GIS Layer panel standalone */}
          {activeModule === "gismap" && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Map className="h-5 w-5 text-[#2563EB]" />
                  {t.interactiveMapTitle}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">Toggle live vector boundaries of Béjaïa historical landmarks.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3">
                  <MapContainer
                    parcels={currentParcels}
                    selectedParcel={selectedParcel}
                    onSelectParcel={(p) => setSelectedParcelId(p.id)}
                    layers={gisLayers}
                    onToggleLayer={handleToggleLayer}
                    patrimiaSynced={isSyncingPatrimIA}
                    selectedCityId={selectedCityId}
                    lang={lang}
                  />
                </div>

                <div className="space-y-4 lg:col-span-1">
                  {/* Layer controller list */}
                  <div className="bg-white border border-gray-200 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">GIS OVERLAY TOGGLES</span>
                    
                    <div className="space-y-2">
                      {gisLayers.map((layer) => (
                        <label
                          key={layer.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-150 hover:bg-slate-50 cursor-pointer select-none text-xs text-slate-700 font-sans"
                        >
                          <input
                            type="checkbox"
                            checked={layer.active}
                            onChange={() => handleToggleLayer(layer.id)}
                            className="accent-[#2563EB] h-4 w-4"
                          />
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: layer.color }}></span>
                          <span className="flex-1 truncate">{layer.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Module 3: Granular Parcel Information System */}
          {activeModule === "parcelinfo" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Layers className="h-5 w-5 text-[#2563EB]" />
                    {t.parcelSystemTitle}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">{t.appParcelIntro}</p>
                </div>

                {/* List selector of all Parcels block */}
                <div className="bg-white border border-gray-200 p-5 rounded-xl space-y-3">
                  <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest font-bold">{t.appCadastreLedger}</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto">
                    {currentParcels.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedParcelId(p.id)}
                        className={`p-3 rounded-xl border text-left transition select-none ${
                          selectedParcelId === p.id
                            ? "bg-[#2563EB]/5 border-[#2563EB] text-[#2563EB] font-bold"
                            : "bg-white border-gray-200 hover:bg-gray-50 text-slate-700"
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono mb-1">
                          <span>{p.id}</span>
                          <span className={`px-2 py-0.2 rounded-full text-[9px] ${
                            p.buildingStatus === "Excellent" ? "bg-emerald-100 text-emerald-800" :
                            p.buildingStatus === "Altering" ? "bg-amber-100 text-amber-800" :
                            "bg-red-100 text-red-800 animate-pulse"
                          }`}>
                            {p.buildingStatus}
                          </span>
                        </div>
                        <span className="block truncate font-extrabold text-xs">{p.owner}</span>
                        <span className="block text-[10px] text-zinc-500 italic mt-0.5">{p.constructionCentury}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-1">
                {selectedParcel ? (
                  <ParcelPanel
                    parcel={selectedParcel}
                    buildings={BUILDINGS}
                    onClose={() => setSelectedParcelId("")}
                    onOpenInterventionForm={() => setShowDirectForm(true)}
                    onSyncPatrimIA={handleDiagnosticRealtimeSync}
                    isSyncingPatrimIA={isSyncingPatrimIA}
                    onGenerateReport={() => setActiveModule("reports")}
                    lang={lang}
                  />
                ) : (
                  <div className="bg-white rounded-xl border border-zinc-250 flex flex-col items-center justify-center p-8 h-[400px] text-center shadow-inner">
                    <Compass className="h-10 w-10 text-gray-300 animate-spin" style={{ animationDuration: "14s" }} />
                    <h4 className="font-sans font-bold text-[#1F5E4E] mt-3">{t.selectParcel}</h4>
                    <p className="text-xs text-zinc-400 mt-1.5 max-w-xs">{t.casbahIntroExplain}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Module 5: AI Compliance Verification Engine */}
          {activeModule === "ai" && (
            <AiComplianceVerification
              lang={lang}
              activeRequest={requests[0] || null}
              onApplyCompliance={handleApplyComplianceResult}
            />
          )}

          {/* Module 6: Territorial Analysis View */}
          {activeModule === "territorial" && (
            <TerritorialAnalysis
              lang={lang}
            />
          )}

          {/* Module 7: Heritage Priority Index Calculator */}
          {activeModule === "priority" && (
            <HeritagePriorityCalculator
              lang={lang}
            />
          )}

          {/* Module 8: Project Monitoring & Ledger tracker */}
          {activeModule === "monitoring" && (
            <ProjectMonitoring
              lang={lang}
              requests={requests}
              onAddComment={handleAddNewComment}
            />
          )}

          {/* Module 9: Reports Bureau Standing */}
          {activeModule === "reports" && (
            <ReportsBureau
              lang={lang}
              activeParcel={selectedParcel}
            />
          )}

        </main>
      </div>

      {/* DETACHED POPUP MODALS LAYER */}
      {showDirectForm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-end">
          <div className="w-full max-w-lg h-full animate-slide-in">
            <InterventionForm
              lang={lang}
              parcel={selectedParcel}
              sectors={SECTORS}
              zones={ZONES}
              onClose={() => setShowDirectForm(false)}
              onSubmit={handleFormSubmission}
            />
          </div>
        </div>
      )}

    </div>
  );
}
