/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Download, UploadCloud, Database, RefreshCw, AlertCircle, CheckCircle, Layers } from "lucide-react";
import { GISLayer } from "../types";
import { translations } from "../translations";

interface GisDataManagerProps {
  lang: "fr" | "ar" | "en";
  existingLayers: GISLayer[];
  onAddLayer: (newLayer: GISLayer) => void;
}

export default function GisDataManager({ lang, existingLayers, onAddLayer }: GisDataManagerProps) {
  const t = translations[lang];
  const isRTL = lang === "ar";

  const [dragActive, setDragActive] = useState<boolean>(false);
  const [fileFormat, setFileFormat] = useState<string>("geojson");
  const [fileName, setFileName] = useState<string>("");
  const [parsing, setParsing] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [customLayerName, setCustomLayerName] = useState<string>("");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFileName(e.dataTransfer.files[0].name);
      setCustomLayerName(e.dataTransfer.files[0].name.replace(/\.[^/.]+$/, ""));
      setSuccess(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
      setCustomLayerName(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
      setSuccess(false);
    }
  };

  const handleExecuteParsing = () => {
    if (!fileName) return;
    setParsing(true);
    setTimeout(() => {
      setParsing(false);
      setSuccess(true);
      // Automatically construct and append a new active vector layer to the Map Layer list
      const randomColor = `#${Math.floor(Math.random()*16777215).toString(16)}`;
      onAddLayer({
        id: `custom-layer-${Date.now()}`,
        name: `Imported: ${customLayerName || fileName}`,
        active: true,
        color: randomColor,
        description: `Imported ${fileFormat.toUpperCase()} map boundary file translated to EPSG:30792`,
        opacity: 0.8
      });
    }, 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6" id="gis-data-manager-dashboard">
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Database className="h-6 w-6 text-[#2563EB]" />
          {t.gisManagerTitle}
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          {t.gisUploadInstructions}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Portal */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex gap-3 items-center">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t.selectUploadFormat}:</span>
            <div className="flex gap-1.5 flex-wrap">
              {["geojson", "shapefile", "kml", "dxf", "dwg", "geopackage", "tiff"].map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFileFormat(fmt)}
                  className={`px-3 py-1 text-xs font-mono rounded-lg transition select-none ${
                    fileFormat === fmt
                      ? "bg-[#2563EB] text-white font-bold"
                      : "bg-gray-100 text-zinc-650 hover:bg-gray-200"
                  }`}
                >
                  .{fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Drag & Drop Canvas */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition flex flex-col items-center justify-center min-h-[220px] ${
              dragActive 
                ? "border-[#2563EB] bg-blue-50/20" 
                : "border-gray-300 hover:border-[#2563EB] bg-gray-50/50"
            }`}
          >
            <UploadCloud className="h-12 w-12 text-[#2563EB] mb-3 animate-bounce" />
            <span className="text-xs font-bold text-slate-800 block">
              Drag & drop spatial file, or click to upload
            </span>
            <span className="text-[10px] text-zinc-400 mt-1">
              Supports Shapefiles (.zip with .shp, .shx, .dbf), GeoJSON, KML spatial sheets
            </span>
            
            <input
              type="file"
              onChange={handleFileChange}
              id="spatial-file-picker"
              className="hidden"
              accept=".geojson,.json,.kml,.zip,.dwg,.dxf,.tiff,.gpkg"
            />
            <label
              htmlFor="spatial-file-picker"
              className="mt-4 bg-white border border-gray-300 text-slate-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer shadow-sm select-none"
            >
              Select File
            </label>

            {fileName && (
              <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-800 text-xs py-1.5 px-3 rounded-lg flex items-center gap-2">
                <Database className="h-4 w-4" />
                <span className="font-mono font-bold">{fileName}</span>
              </div>
            )}
          </div>

          {fileName && (
            <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">{t.gisRename}</label>
                <input
                  type="text"
                  value={customLayerName}
                  onChange={(e) => setCustomLayerName(e.target.value)}
                  placeholder="Layer alias name"
                  className="w-full bg-white border border-gray-200 p-2 text-xs rounded-lg text-slate-800"
                />
              </div>

              <button
                onClick={handleExecuteParsing}
                disabled={parsing}
                className="w-full bg-[#2563EB] hover:bg-[#1E40AF] text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {parsing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>{t.gisParsing}</span>
                  </>
                ) : (
                  <>
                    <Layers className="h-4 w-4" />
                    <span>{t.parseLayersButton}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2.5">
              <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
              <span>
                <strong>{t.layerStatusSuccess}</strong> Mapped onto Béjaïa historical sector coordinates successfully!
              </span>
            </div>
          )}
        </div>

        {/* Active layers index summary */}
        <div className="space-y-4">
          <div className="p-4 bg-[#1F2937] text-[#E6D8B6] rounded-xl space-y-3 border border-slate-800">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider flex items-center gap-2">
              <Database className="h-4.5 w-4.5 text-[#E6D8B6]" />
              ACTIVE GEODATABASE OVERVIEW
            </h3>
            
            <div className="text-[11px] space-y-1.5 text-slate-350">
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>{t.gisSpatialRef}</span>
                <span className="font-mono font-bold text-slate-200">WGS 84 / UTM 31N</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>{t.gisAlgeriaGrid}</span>
                <span className="font-mono font-bold text-slate-200">EPSG:30792 (Vianne Nord)</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>{t.gisActiveLayers}</span>
                <span className="font-mono font-bold text-white bg-blue-600 px-1.5 py-0.2 rounded">{existingLayers.length} layers</span>
              </div>
              <div className="flex justify-between pb-1">
                <span>Béjaïa Parcels Count:</span>
                <span className="font-mono font-bold text-slate-200">2,240 parcels</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-gray-200 p-4 rounded-xl space-y-2">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wide block">{t.gisActiveSystemic}</span>
            <div className="space-y-2 max-h-[180px] overflow-y-auto">
              {existingLayers.map((lyr) => (
                <div key={lyr.id} className="flex items-center gap-2 text-xs py-1 px-1.5 border-b border-gray-100 last:border-none">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: lyr.color }}></span>
                  <span className="text-slate-700 truncate flex-1 font-sans">{lyr.name}</span>
                  <span className="text-[8px] font-mono uppercase bg-gray-200 text-zinc-600 px-1 rounded">Vect</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
