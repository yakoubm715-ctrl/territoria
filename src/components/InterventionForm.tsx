/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Wrench, X, Sparkles, Sliders, UploadCloud, CheckCircle, Database } from "lucide-react";
import { Parcel, InterventionRequest, SafeguardedSector, Zone } from "../types";
import { translations } from "../translations";

interface InterventionFormProps {
  lang: "fr" | "ar" | "en";
  parcel: Parcel | null;
  sectors: SafeguardedSector[];
  zones: Zone[];
  onClose: () => void;
  onSubmit: (request: InterventionRequest) => void;
}

export default function InterventionForm({
  lang,
  parcel,
  sectors,
  zones,
  onClose,
  onSubmit
}: InterventionFormProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";

  // Form states
  const [projectName, setProjectName] = useState<string>("");
  const [applicant, setApplicant] = useState<string>("");
  const [institution, setInstitution] = useState<string>("");
  const [selectedSecId, setSelectedSecId] = useState<string>(sectors[0]?.id || "");
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id || "");
  const [interventionType, setInterventionType] = useState<
    "Restoration" | "Rehabilitation" | "Maintenance" | "Emergency Stabilization" | "Extension"
  >("Restoration");
  const [buildingUse, setBuildingUse] = useState<string>("");
  const [numFloors, setNumFloors] = useState<number>(2);
  const [floorArea, setFloorArea] = useState<number>(120);

  // Modifications checkboxes
  const [modFacade, setModFacade] = useState<boolean>(false);
  const [modRoof, setModRoof] = useState<boolean>(false);
  const [modMaterials, setModMaterials] = useState<boolean>(false);
  const [modStructural, setModStructural] = useState<boolean>(false);
  const [modAccessibility, setModAccessibility] = useState<boolean>(false);
  const [modEnergyRehab, setModEnergyRehab] = useState<boolean>(false);

  const [details, setDetails] = useState<string>("");
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(-1);

  // Drag and drop upload mock
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadProgress(0);
      const name = e.target.files[0].name;
      
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setAttachedFiles((prevFiles) => [...prevFiles, name]);
            return -1;
          }
          return prev + 25;
        });
      }, 300);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName || !applicant) return;

    const requestObj: InterventionRequest = {
      id: `REQ-${Math.floor(10000 + Math.random() * 90000)}`,
      parcelId: parcel ? parcel.id : "parcel-bj-102",
      title: projectName,
      applicant,
      type: interventionType,
      description: details || `Proposal for ${interventionType} at selected medina envelope.`,
      buildingUse: buildingUse || "Residential (Traditional)",
      floorAreaSqm: floorArea,
      levelsCount: numFloors,
      modifications: {
        facade: modFacade,
        roof: modRoof,
        materials: modMaterials,
        structural: modStructural,
        accessibility: modAccessibility,
        energyRehab: modEnergyRehab
      },
      details: `Affiliated: ${institution || "Private Ownership"}`,
      status: "Pending",
      createdAt: new Date().toISOString(),
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: applicant,
          role: "Applicant",
          action: "Draft Proposal Uploaded",
          notes: `Project blueprint submitted under PPSMVSS rules. Attached documents: ${attachedFiles.join(", ") || "None"}`,
          signature: `APP_${Math.floor(100 + Math.random() * 900)}`
        }
      ]
    };

    onSubmit(requestObj);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden flex flex-col h-full" id="intervention-request-form-sidebar">
      
      {/* Header */}
      <div className="bg-[#2563EB] text-white p-4 flex justify-between items-center relative">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-[#E6D8B6]" />
          <div>
            <h3 className="font-sans font-bold text-base text-white">
              {t.newInterventionRequest}
            </h3>
            <p className="text-white/85 text-[11px] font-mono mt-0.5">
              {parcel ? `Focus: ${parcel.id} (${parcel.address})` : "General Medina application"}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white transition p-1 bg-black/10 rounded">
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="p-4 flex-1 overflow-y-auto space-y-4 text-xs">
        
        {/* Project info card */}
        <div className="space-y-3">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">1. GENERAL PROJECT IDENTITY</span>
          
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 block">{t.projectName}</label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Traditional Lime render repair"
              className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-slate-800 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.applicant}</label>
              <input
                type="text"
                required
                value={applicant}
                onChange={(e) => setApplicant(e.target.value)}
                placeholder="Mehdi Amrani"
                className="w-full bg-white border border-gray-250 p-2 text-slate-800"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.institutionLabel}</label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. OGEBC Béjaïa"
                className="w-full bg-white border border-gray-250 p-2 text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Spatial details */}
        <div className="space-y-3 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">2. GEOSPATIAL PROPERTIES</span>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.sectorLabel}</label>
              <select
                value={selectedSecId}
                onChange={(e) => setSelectedSecId(e.target.value)}
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-700"
              >
                {sectors.map((sec) => (
                  <option key={sec.id} value={sec.id}>{sec.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.zoneLabel}</label>
              <select
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value)}
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-700"
              >
                {zones.map((zn) => (
                  <option key={zn.id} value={zn.id}>{zn.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Technical specifications */}
        <div className="space-y-3 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold">3. TECHNICAL CONSECUTIVE DETAILS</span>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.categoryLabel}</label>
              <select
                value={interventionType}
                onChange={(e) => setInterventionType(e.target.value as any)}
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-700"
              >
                <option value="Restoration">{t.ifOpt1}</option>
                <option value="Rehabilitation">{t.ifOpt2}</option>
                <option value="Maintenance">{t.ifOpt3}</option>
                <option value="Emergency Stabilization">{t.ifOpt4}</option>
                <option value="Extension">{t.ifOpt5}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.adaptiveUse}</label>
              <input
                type="text"
                value={buildingUse}
                onChange={(e) => setBuildingUse(e.target.value)}
                placeholder="e.g. Traditional Guesthouse / Library"
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.numFloors}</label>
              <input
                type="number"
                min="1"
                max="5"
                value={numFloors}
                onChange={(e) => setNumFloors(parseInt(e.target.value) || 1)}
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">{t.ifFloorArea}</label>
              <input
                type="number"
                value={floorArea}
                onChange={(e) => setFloorArea(parseInt(e.target.value) || 50)}
                className="w-full bg-white border border-gray-250 p-2 rounded text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Structural Modifications checkboxes */}
        <div className="space-y-2 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest font-bold">4. INTERVENTION MODIFICATIONS REGISTER</span>
          
          <div className="grid grid-cols-2 gap-2 text-slate-700 font-sans">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modFacade}
                onChange={(e) => setModFacade(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.facadeMod}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modRoof}
                onChange={(e) => setModRoof(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.roofMod}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modMaterials}
                onChange={(e) => setModMaterials(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.materialMod}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modStructural}
                onChange={(e) => setModStructural(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.structuralMod}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modAccessibility}
                onChange={(e) => setModAccessibility(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.accessibilityMod}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modEnergyRehab}
                onChange={(e) => setModEnergyRehab(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>{t.energyRehabMod}</span>
            </label>
          </div>
        </div>

        {/* Detailed Description */}
        <div className="space-y-1.5 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest font-bold block">5. SPECIFICATIONS & TEXT DETAILS</span>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Introduce custom material lists, stone-joining mortar, traditional mortar specifications..."
            rows={2}
            className="w-full bg-white border border-gray-250 p-2 rounded text-slate-800 font-sans"
          />
        </div>

        {/* Upload documents */}
        <div className="space-y-2 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-mono text-zinc-400 block uppercase tracking-widest font-bold">{t.uploadSection}</span>
          
          <div className="border border-dashed border-gray-300 bg-slate-50 p-4 rounded-lg text-center relative">
            <UploadCloud className="h-8 w-8 text-blue-500 mx-auto mb-1 animate-pulse" />
            <span className="text-[11px] text-zinc-600 block">{t.ifDragDrop}</span>
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              id="request-file-uploader"
            />
            <label
              htmlFor="request-file-uploader"
              className="mt-2 inline-block bg-white border border-gray-200 text-zinc-700 font-bold px-3 py-1 rounded text-[10px] cursor-pointer"
            >
              Browse Files
            </label>

            {uploadProgress >= 0 && (
              <div className="mt-2 text-[10px] text-blue-700">
                Uploading: {uploadProgress}% ...
              </div>
            )}
          </div>

          {attachedFiles.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-700 uppercase">Attached files ({attachedFiles.length}):</span>
              <div className="space-y-1">
                {attachedFiles.map((f, fIdx) => (
                  <div key={fIdx} className="bg-emerald-50 border border-emerald-150 p-1.5 rounded text-emerald-800 flex items-center gap-1.5 text-[10px]">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="font-mono truncate flex-1">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submission button */}
        <div className="pt-3">
          <button
            type="submit"
            className="w-full bg-[#1F5E4E] hover:bg-[#164338] text-[#E6D8B6] font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition active:scale-[0.98]"
          >
            Submit Proposal to Registry
          </button>
        </div>

      </form>
    </div>
  );
}
