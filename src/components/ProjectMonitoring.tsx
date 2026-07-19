/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FolderGit, CheckCircle, Clock, AlertTriangle, MessageSquare, PenTool, Award, Search, Sparkles } from "lucide-react";
import { InterventionRequest, AuditLog } from "../types";
import { translations } from "../translations";

interface ProjectMonitoringProps {
  lang: "fr" | "ar" | "en";
  requests: InterventionRequest[];
  onAddComment: (requestId: string, log: AuditLog) => void;
}

export default function ProjectMonitoring({ lang, requests, onAddComment }: ProjectMonitoringProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";

  const [activeReqId, setActiveReqId] = useState<string>(requests[0]?.id || "");
  const [newComment, setNewComment] = useState<string>("");
  const [signerName, setSignerName] = useState<string>("Dr. Arslan Mansour");
  const [signerRole, setSignerRole] = useState<string>("Architectural Inspector");

  const selectedRequest = requests.find((r) => r.id === activeReqId);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedRequest) return;

    const signatureKey = `SIG_DEC_${Math.floor(1000 + Math.random() * 9000)}`;
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: signerName || "Inspector General",
      role: signerRole || "Authority",
      action: "Regulatory Technical Note",
      notes: newComment,
      signature: signatureKey
    };

    onAddComment(selectedRequest.id, newLog);
    setNewComment("");
  };

  // Counting statuses
  const approvedCount = requests.filter((r) => r.status === "Approved").length;
  const pendingCount = requests.filter((r) => r.status === "Pending" || r.status === "Under Review (OGEBC)").length;
  const alteringCount = requests.filter((r) => r.status.includes("Needs Modifications") || r.status === "Rejected").length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="project-monitoring-panel">
      <div className="border-b border-gray-100 pb-4">
        <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest block font-bold">{t.pmTag}</span>
        <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
          <FolderGit className="h-6 w-6 text-[#2563EB]" />
          {t.projectPipeline}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {t.pmSubtitle}
        </p>
      </div>

      {/* KPI mini row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-150 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-zinc-500 font-mono font-bold block">{t.approvedCount}</span>
            <span className="text-xl font-bold text-emerald-800">{approvedCount} {t.pmProjectsActive}</span>
          </div>
          <CheckCircle className="h-7 w-7 text-emerald-600 opacity-65" />
        </div>

        <div className="bg-blue-50 border border-blue-150 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-zinc-500 font-mono font-bold block">{t.ongoingCount}</span>
            <span className="text-xl font-bold text-blue-800">{pendingCount} {t.pmInProcessing}</span>
          </div>
          <Clock className="h-7 w-7 text-blue-600 opacity-65 animate-pulse" />
        </div>

        <div className="bg-amber-50 border border-amber-150 p-3 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase text-zinc-500 font-mono font-bold block">{t.underReviewCount}</span>
            <span className="text-xl font-bold text-amber-800">{alteringCount} {t.pmCorrectionSteps}</span>
          </div>
          <AlertTriangle className="h-7 w-7 text-amber-600 opacity-65" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Requests List selection */}
        <div className="space-y-2 lg:col-span-1 border-r border-gray-150 pr-4">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block mb-2 font-bold select-none">{t.pmTitle}</span>
          
          <div className="space-y-2 max-h-[350px] overflow-y-auto">
            {requests.map((req) => (
              <button
                key={req.id}
                onClick={() => setActiveReqId(req.id)}
                className={`w-full p-3.5 rounded-xl border text-left transition text-xs block ${
                  activeReqId === req.id
                    ? "bg-[#2563EB]/5 border-[#2563EB] text-[#2563EB] font-bold"
                    : "bg-white border-gray-200 hover:bg-gray-50 text-slate-700"
                }`}
                style={{ direction: isRTL ? "rtl" : "ltr" }}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[10px] font-bold text-zinc-400">ID: {req.id}</span>
                  <span className={`text-[9px] font-bold px-2 py-0.2 rounded-full ${
                    req.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                    req.status.includes("Review") ? "bg-blue-100 text-blue-800 animate-pulse" :
                    "bg-amber-100 text-amber-850"
                  }`}>
                    {req.status.split(" ")[0]}
                  </span>
                </div>
                <span className="font-extrabold truncate block">{req.title}</span>
                <span className="font-mono text-[9px] block text-zinc-500 mt-1 uppercase">Applicant: {req.applicant}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Timeline steps & comment signing box */}
        <div className="lg:col-span-2 space-y-4">
          {selectedRequest ? (
            <div className="space-y-4">
              
              {/* Timeline Header */}
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-sans font-bold text-sm text-slate-800">{selectedRequest.title}</h3>
                    <p className="text-zinc-500 text-[11px] font-mono tracking-wide mt-0.5">
                      Scope: {selectedRequest.type} • Structure levels: {selectedRequest.levelsCount} floors ({selectedRequest.floorAreaSqm} sqm)
                    </p>
                  </div>
                  <span className="text-[10px] bg-slate-200 text-slate-700 font-bold py-0.5 px-2 rounded-full font-mono">
                    {selectedRequest.id}
                  </span>
                </div>
                <p className="text-xs text-slate-650 leading-relaxed italic pr-4">
                  "{selectedRequest.description}"
                </p>
              </div>

              {/* Time progression list */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                  {t.timelineTracker}
                </span>

                <div className="space-y-3 border-l border-zinc-200 pl-4 ml-2">
                  {selectedRequest.history.map((hist, hIdx) => (
                    <div key={hIdx} className="relative text-xs space-y-1">
                      {/* circle node */}
                      <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                      
                      <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                        <span>{new Date(hist.timestamp).toLocaleDateString()} {new Date(hist.timestamp).toLocaleTimeString()}</span>
                        <span className="bg-slate-100 text-zinc-650 px-1 py-0.1 rounded font-bold uppercase">{hist.action}</span>
                      </div>

                      <div className="font-sans text-slate-800 font-bold">
                        {hist.actor} <span className="text-zinc-400 font-normal">({hist.role})</span>
                      </div>

                      <p className="text-zinc-600">{hist.notes}</p>
                      
                      {hist.signature && (
                        <div className="pt-0.5 flex items-center gap-1.5 text-emerald-750 font-mono text-[9px] bg-emerald-50/70 border border-emerald-100 py-1 px-2.5 rounded-lg w-max">
                          <PenTool className="h-3 w-3 text-emerald-600" />
                          <span>{t.pmStampKey} <strong>{hist.signature}</strong></span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Comments form with Stamp credentials */}
              <form onSubmit={handlePostComment} className="border-t border-gray-150 pt-4 space-y-3">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide block flex items-center gap-1">
                  <PenTool className="h-4 w-4 text-[#2563EB]" />
                  {t.pmAppendDecision}
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">{t.pmOfficerName}</label>
                    <input
                      type="text"
                      required
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder={t.pmPhName}
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg text-slate-850"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">{t.pmRole}</label>
                    <input
                      type="text"
                      required
                      value={signerRole}
                      onChange={(e) => setSignerRole(e.target.value)}
                      placeholder={t.pmPhRole}
                      className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg text-slate-850"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">{t.pmNote}</label>
                  <textarea
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder={t.pmPhNote}
                    rows={2}
                    className="w-full bg-white border border-gray-200 p-2.5 text-xs rounded-lg text-slate-850 font-sans focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="pt-1 select-none">
                  <button
                    type="submit"
                    className="bg-[#2563EB] hover:bg-[#1E40AF] text-white py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition active:scale-95 flex items-center gap-1.5"
                  >
                    <Award className="h-4 w-4" />
                    <span>{t.addComment}</span>
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <div className="text-center py-12 text-zinc-400 italic">{t.pmNoRequest}</div>
          )}
        </div>

      </div>
    </div>
  );
}
