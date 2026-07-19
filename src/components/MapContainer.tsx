/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import PPSMVSS_LIMITS from "../data/ppsmvssLimits";
import ZONES_LIMITS from "../data/zonesLimits";

// Real parcel anchors inside the PPSMVSS perimeter (Casbah core, EPSG:4326).
const PARCEL_CENTERS: [number, number][] = [
  [36.75646, 5.08600],
  [36.75646, 5.08641],
  [36.75620, 5.08601],
  [36.75620, 5.08642],
  [36.75596, 5.08603],
  [36.75596, 5.08643],
  [36.75647, 5.08682],
];

// Build a realistically-sized parcel footprint (in real lat/lng) from its area.
function parcelGeoRing(lat: number, lng: number, areaSqm: number, rotDeg: number): [number, number][] {
  const w = Math.sqrt(areaSqm * 1.25); // meters (slightly rectangular)
  const h = areaSqm / w;
  const halfW = w / 2;
  const halfH = h / 2;
  const a = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const mLat = 1 / 111000;
  const mLng = 1 / (111320 * Math.cos((lat * Math.PI) / 180));
  const corners: [number, number][] = [
    [-halfW, -halfH], [halfW, -halfH], [halfW, halfH], [-halfW, halfH],
  ];
  return corners.map(([dx, dy]) => {
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    return [lat + ry * mLat, lng + rx * mLng] as [number, number];
  });
}
import {
  Layers,
  ZoomIn,
  ZoomOut,
  MousePointer,
  Compass,
  MapPin,
  Maximize2,
  Trash2,
  Search,
  Eye,
  Activity,
  Ruler,
  Paintbrush,
  Wrench,
  Globe
} from "lucide-react";
import { Parcel, GISLayer } from "../types";
import { BUILDINGS } from "../data";
import { translations } from "../translations";

interface MapContainerProps {
  parcels: Parcel[];
  selectedParcel: Parcel | null;
  onSelectParcel: (parcel: Parcel) => void;
  layers: GISLayer[];
  onToggleLayer: (layerId: string) => void;
  patrimiaSynced: boolean;
  selectedCityId: string;
  lang: "fr" | "ar" | "en";
}

export default function MapContainer({
  parcels,
  selectedParcel,
  onSelectParcel,
  layers,
  onToggleLayer,
  patrimiaSynced,
  selectedCityId,
  lang,
}: MapContainerProps) {
  const t = translations[lang];

  // Map Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteOverlayRef = useRef<L.TileLayer | null>(null);
  const vectorLayersGroupRef = useRef<L.FeatureGroup | null>(null);

  // Tools & HUD states
  const [selectedBasemap, setSelectedBasemap] = useState<"osm" | "google" | "esri" | "orthophoto">("osm");
  const [activeTool, setActiveTool] = useState<"select" | "draw" | "measure">("select");
  const [searchText, setSearchText] = useState<string>("");
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number } | null>(null);
  const [hoveredLatlng, setHoveredLatlng] = useState<L.LatLng | null>(null);

  // Measurements & Drawing Cache (Geographic LatLngs)
  const [measurementPoints, setMeasurementPoints] = useState<L.LatLng[]>([]);
  const [drawingPoints, setDrawingPoints] = useState<L.LatLng[]>([]);

  // Track active tool in a ref to bypass stale React closure within Leaflet click callbacks
  const activeToolRef = useRef(activeTool);
  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  // Spatial calibration helpers (repurposed to align SVG data nicely over Bejaia Medina center)
  const [lngCalib] = useState<number>(-0.00010);
  const [latCalib] = useState<number>(-0.00018);
  const [scaleCalib] = useState<number>(1.04);
  const [rotCalib] = useState<number>(-9.5);

  const svg2lnglat = (x: number, y: number) => {
    const refLng = 5.0784 + lngCalib;
    const refLat = 36.7570 + latCalib;

    const angleRad = (rotCalib * Math.PI) / 180;
    const cosTheta = Math.cos(angleRad);
    const sinTheta = Math.sin(angleRad);

    const baseScale = 0.000042 * scaleCalib;

    const dx = (x - 160) * baseScale;
    const dy = (y - 165) * baseScale;

    const lng = refLng + (dx * cosTheta - dy * sinTheta);
    const lat = refLat - (dx * sinTheta + dy * cosTheta);

    return { lng, lat };
  };

  const lnglat2svg = (lng: number, lat: number) => {
    const refLng = 5.0784 + lngCalib;
    const refLat = 36.7570 + latCalib;

    const angleRad = (rotCalib * Math.PI) / 180;
    const cosTheta = Math.cos(angleRad);
    const sinTheta = Math.sin(angleRad);

    const baseScale = 0.000042 * scaleCalib;

    const dlng = lng - refLng;
    const dlat = refLat - lat;

    const dx = (dlng * cosTheta + dlat * sinTheta) / baseScale;
    const dy = (-dlng * sinTheta + dlat * cosTheta) / baseScale;

    return {
      x: dx + 160,
      y: dy + 165,
    };
  };

  const getTerrainElevationValue = (x: number, y: number) => {
    const distToHigh = Math.sqrt(Math.pow(x - 50, 2) + Math.pow(y - 30, 2));
    const distToGouraya = Math.sqrt(Math.pow(x - 40, 2) + Math.pow(y - 210, 2));

    let elev = 6.5;
    elev += Math.max(0, 118 * (1 - distToHigh / 210));
    elev += Math.max(0, 88 * (1 - distToGouraya / 160));
    return parseFloat(elev.toFixed(1));
  };

  const getTerrainElevationValueGeo = (lat: number, lng: number) => {
    const svgPt = lnglat2svg(lng, lat);
    return getTerrainElevationValue(svgPt.x, svgPt.y);
  };

  // Clear manual measurements and drawings
  const clearManualOverlays = () => {
    setMeasurementPoints([]);
    setDrawingPoints([]);
  };

  // Submit search box query
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    const match = parcels.find(
      (p) =>
        p.id.toLowerCase().includes(searchText.toLowerCase()) ||
        p.address.toLowerCase().includes(searchText.toLowerCase())
    );
    if (match) {
      onSelectParcel(match);
    }
  };

  // Render check for list sidebar
  const isLayerActive = (id: string) => {
    return layers.find((l) => l.id === id)?.active || false;
  };

  // Geodistance calculator
  const getMeasurementDistance = () => {
    if (measurementPoints.length < 2) return null;
    let distanceMeters = 0;
    for (let i = 0; i < measurementPoints.length - 1; i++) {
      distanceMeters += measurementPoints[i].distanceTo(measurementPoints[i + 1]);
    }
    return distanceMeters.toFixed(1);
  };

  // --- MAP BOOTSTRAP ---
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Béjaïa Casbah core (inside the PPSMVSS perimeter)
    const initialMap = L.map(mapContainerRef.current, {
      center: [36.7561, 5.0866],
      zoom: 18,
      zoomControl: false,
      attributionControl: false,
    });

    mapInstanceRef.current = initialMap;

    // Initialize Vector Layers group
    const vectorGroup = L.featureGroup();
    vectorGroup.addTo(initialMap);
    vectorLayersGroupRef.current = vectorGroup;

    // Official PPSMVSS safeguarding perimeter + internal zone divisions
    // (exported from QGIS in EPSG:4326).
    const ppsmvssLayer = L.geoJSON(PPSMVSS_LIMITS as any, {
      style: { color: "#DC2626", weight: 3.5, opacity: 0.95, fill: false } as any,
    }).addTo(initialMap);
    ppsmvssLayer.bindTooltip("Périmètre PPSMVSS — Secteur sauvegardé de Béjaïa", { sticky: true });
    L.geoJSON(ZONES_LIMITS as any, {
      style: { color: "#2563EB", weight: 1.8, opacity: 0.85, dashArray: "5 4", fill: false } as any,
    }).addTo(initialMap);
    // Note: default view is the Casbah core so real-size parcels are visible;
    // the full perimeter is reachable via zoom-out / "Vue Globale".
    void ppsmvssLayer;

    // Listen to Map Clicks & Cursor Movements
    initialMap.on("mousemove", (e: L.LeafletMouseEvent) => {
      setHoveredLatlng(e.latlng);
      const svgPt = lnglat2svg(e.latlng.lng, e.latlng.lat);
      setHoveredPoint(svgPt);
    });

    initialMap.on("click", (e: L.LeafletMouseEvent) => {
      if (activeToolRef.current === "measure") {
        setMeasurementPoints((prev) => [...prev, e.latlng]);
      } else if (activeToolRef.current === "draw") {
        setDrawingPoints((prev) => [...prev, e.latlng]);
      }
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // --- BASEMAPS HANDLING ---
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }

    let url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    if (selectedBasemap === "google") {
      url = "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"; // Google Hybrid
    } else if (selectedBasemap === "esri") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"; // ESRI satellite
    } else if (selectedBasemap === "orthophoto") {
      url = "https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"; // Clarity Orthophotos
    }

    const tileLayer = L.tileLayer(url, {
      maxZoom: 20,
    });
    tileLayer.addTo(map);
    baseTileLayerRef.current = tileLayer;
  }, [selectedBasemap]);

  // --- INDEPENDENT SATELLITE LAYER (Layer 10) TOGGLE ---
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const isSatelliteActive = isLayerActive("satellite");

    if (satelliteOverlayRef.current) {
      map.removeLayer(satelliteOverlayRef.current);
      satelliteOverlayRef.current = null;
    }

    if (isSatelliteActive) {
      const satelliteOverlay = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          opacity: 0.9,
          maxZoom: 20,
        }
      );
      satelliteOverlay.addTo(map);
      satelliteOverlayRef.current = satelliteOverlay;
    }
  }, [layers]);

  // --- AUTOMATED FLY-TO ON SELECTION ---
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedParcel) return;

    try {
      // average lat lng centroid of polygon coords
      let totalLat = 0,
        totalLng = 0;
      selectedParcel.coordinates.forEach(([x, y]) => {
        const geoPt = svg2lnglat(x, y);
        totalLat += geoPt.lat;
        totalLng += geoPt.lng;
      });
      const avgLat = totalLat / selectedParcel.coordinates.length;
      const avgLng = totalLng / selectedParcel.coordinates.length;

      map.flyTo([avgLat, avgLng], 18, {
        duration: 1.2,
      });
    } catch (err) {
      console.warn("Could not fly to selected parcel coordinates.", err);
    }
  }, [selectedParcel]);

  // --- DYNAMIC GIS VECTOR PLOTTING & INSTANT TOGGLE REFRESHES ---
  useEffect(() => {
    const group = vectorLayersGroupRef.current;
    if (!group) return;

    group.clearLayers();

    // 1. RENDER PARCELS: Layer 1 (built-heritage) or Layer 2 (land-use) or Layer 7 (PPSMVSS regs) or Layer 8 (PatrimIA)
    const layer1Active = isLayerActive("built-heritage");
    const layer2Active = isLayerActive("land-use");
    const layer7Active = isLayerActive("preservation-regs");
    const layer8Active = isLayerActive("patrimia-diagnostics");

    if (layer1Active || layer2Active || layer7Active || layer8Active) {
      parcels.forEach((p, idx) => {
        // Realistic parcel footprint, anchored inside the PPSMVSS perimeter.
        const center = PARCEL_CENTERS[idx % PARCEL_CENTERS.length];
        const geoPoints = parcelGeoRing(center[0], center[1], p.areaSqm, idx * 23);

        // Determine polygon styling dynamically based on activated layers
        let color = "#3b82f6";
        let fillOpacity = 0.55;
        let weight = 1.5;
        let dashArray = "";

        if (layer8Active) {
          // PatrimIA Diagnostics Structural Crack colors
          const severity = p.patrimia.structuralSeverity;
          if (severity === "Critical") {
            color = "#ef4444";
            fillOpacity = 0.75;
          } else if (severity === "Moderate") {
            color = "#f59e0b";
            fillOpacity = 0.65;
          } else if (severity === "Minor") {
            color = "#60a5fa";
            fillOpacity = 0.5;
          } else {
            color = "#10b981";
            fillOpacity = 0.45;
          }
        } else if (layer7Active) {
          // PPSMVSS zone heights regulations colors
          if (p.protectionLevel === "Exceptional") {
            color = "#ec4899"; // Crimson neon Cap
            dashArray = "3, 5";
          } else if (p.protectionLevel === "Notable") {
            color = "#eab308";
            dashArray = "3, 5";
          } else {
            color = "#14b8a6";
          }
        } else if (layer2Active) {
          // Land use buildings categories
          const bld = BUILDINGS.find((b) => b.parcelId === p.id);
          const category = bld?.category || "Residential (Traditional)";
          if (category === "Fortress") color = "#7c2d12";
          else if (category === "Religious") color = "#0d9488";
          else if (category === "Commerical") color = "#b45309";
          else if (category === "Administrative") color = "#4b5563";
          else color = "#1e3a8a"; // Traditional Residential blue
        } else if (layer1Active) {
          // Built heritage protection levels
          if (p.protectionLevel === "Exceptional") color = "#dc2626";
          else if (p.protectionLevel === "Notable") color = "#f59e0b";
          else if (p.protectionLevel === "Ordinary") color = "#10b981";
          else color = "#9ca3af";
        }

        // Highlight selected parcel
        const isSelected = selectedParcel && selectedParcel.id === p.id;
        if (isSelected) {
          color = "#06b6d4"; // Vibrant cyan select highlight
          weight = 3.5;
          fillOpacity = 0.8;
        }

        const polygon = L.polygon(geoPoints, {
          color: color,
          fillColor: color,
          fillOpacity: fillOpacity,
          weight: weight,
          dashArray: dashArray,
        });

        // Dynamic Popup Attributes Panel
        const bldDetails = BUILDINGS.find((b) => b.parcelId === p.id);
        const popupContent = `
          <div style="font-family: sans-serif; font-size: 11px; min-width: 170px; color: #1e293b;">
            <h4 style="margin: 0 0 5px 0; font-size: 12px; font-weight: bold; color: #1F5E4E; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px;">
              ${p.id}
            </h4>
            <p style="margin: 2px 0;"><strong>${t.owner}:</strong> ${p.owner}</p>
            <p style="margin: 2px 0;"><strong>${t.buildingCondition || "Condition"}:</strong> ${p.buildingStatus}</p>
            <p style="margin: 2px 0;"><strong>${t.protectionLevel}:</strong> ${p.protectionLevel}</p>
            <p style="margin: 2px 0;"><strong>${t.mcArea}</strong> ${p.areaSqm} sqm</p>
            <p style="margin: 2px 0;"><strong>${t.mcEpoch}</strong> ${p.constructionCentury}</p>
            ${bldDetails ? `<p style="margin: 2px 0;"><strong>${t.mcHeights}</strong> ${bldDetails.heightLevels} Levels</p>` : ""}
            <p style="margin: 4px 0 0 0; font-size: 9px; color: #64748b; font-style: italic;">${t.mcClickHint}</p>
          </div>
        `;

        polygon.bindPopup(popupContent);

        polygon.on("click", (evt) => {
          onSelectParcel(p);
          polygon.openPopup(evt.latlng);
        });

        polygon.addTo(group);
      });
    }

    // 2. RENDER LAYER 3: Mobility Accessibility Corridor Networks
    if (isLayerActive("mobility")) {
      const pathway1 = [
        [36.7592, 5.0761],
        [36.7584, 5.0768],
        [36.7578, 5.0772],
        [36.7565, 5.0784],
      ];
      const pathway2 = [
        [36.7565, 5.0784],
        [36.7558, 5.0788],
        [36.7554, 5.0792],
      ];

      const pl1 = L.polyline(pathway1 as any, {
        color: "#60a5fa",
        weight: 3.5,
        dashArray: "6, 8",
        opacity: 0.85,
      }).bindTooltip("Traditional Medina Cobblestone Steps Corridor");

      const pl2 = L.polyline(pathway2 as any, {
        color: "#1e3a8a",
        weight: 4,
        dashArray: "1, 6",
        opacity: 0.9,
      }).bindTooltip("Historic Hammadite Port Access Route");

      pl1.addTo(group);
      pl2.addTo(group);
    }

    // 3. RENDER LAYER 4: Geohazard and Environmental Risk zones
    if (isLayerActive("environmental-risks")) {
      const risk1 = L.circle([36.7554, 5.0792], {
        radius: 50,
        color: "#ef4444",
        fillColor: "#f87171",
        fillOpacity: 0.35,
        weight: 1.5,
      }).bindPopup("<b>BAB EL-BAHR SHORE:</b> High marine salinity spray, structural cedarwood rot alert.");

      const risk2 = L.circle([36.7582, 5.0754], {
        radius: 65,
        color: "#f59e0b",
        fillColor: "#fbbf24",
        fillOpacity: 0.3,
        weight: 1.5,
      }).bindPopup("<b>GOURAYA SLOPES:</b> High geo-seepage and ancient retaining wall landslide soil creeps.");

      risk1.addTo(group);
      risk2.addTo(group);
    }

    // 4. RENDER LAYER 5: Safe Public Spaces & plazas Highlight
    if (isLayerActive("urban-environment")) {
      const space1 = L.circle([36.7565, 5.0784], {
        radius: 20,
        color: "#10b981",
        fillColor: "#34d399",
        fillOpacity: 0.45,
        weight: 2,
      }).bindTooltip("Place Gueydon - Primary Colonial-Traditional Central Plaza");

      const space2 = L.circle([36.7580, 5.0782], {
        radius: 12,
        color: "#10b981",
        fillColor: "#34d399",
        fillOpacity: 0.4,
        weight: 2,
      }).bindTooltip("Place Sidi Soufi - Hammadite Mosque Esplanade");

      space1.addTo(group);
      space2.addTo(group);
    }

    // 5. RENDER LAYER 6: Tourist Node High Traffic Indicators
    if (isLayerActive("socio-economic")) {
      const points = [
        { loc: [36.7592, 5.0762], desc: "Bordj Moussa Fortress and National Museum - Peak Tourist Hub" },
        { loc: [36.7554, 5.0792], desc: "Gate of the Sea (Bab el-Bahr) - Historic Landmark Monument" },
        { loc: [36.7580, 5.0780], desc: "Sidi Soufi medieval Mosque Structure" },
      ];

      points.forEach((pt) => {
        const starIcon = L.divIcon({
          className: "custom-tourist-node",
          html: `
            <div class="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 border-2 border-white shadow-lg text-white font-bold text-xs animate-bounce">
              ★
            </div>
          `,
          iconSize: [24, 24],
        });

        L.marker(pt.loc as any, { icon: starIcon })
          .bindPopup(`<b>TOURIST LANDMARK:</b><br/>${pt.desc}`)
          .addTo(group);
      });
    }

    // 6. RENDER LAYER 9: Ongoing Scaffolding Restorations and permits
    if (isLayerActive("projects-interventions")) {
      // Plots near Amrani House parcel-bj-102 & Souk parcel-bj-202
      const restorations = [
        { loc: [36.7585, 5.0769], title: "Amrani Wood Corbel Restoration site", id: "REQ-30792" },
        { loc: [36.7558, 5.0789], title: "Medina Soap Crafts Workshop rehabilitation", id: "REQ-30514" },
      ];

      restorations.forEach((rest) => {
        const craneIcon = L.divIcon({
          className: "crane-indicator",
          html: `
            <div class="flex items-center justify-center w-7 h-7 rounded bg-amber-500 border border-black shadow text-slate-900 font-extrabold text-[10px] animate-pulse">
              ⚙
            </div>
          `,
          iconSize: [28, 28],
        });

        L.marker(rest.loc as any, { icon: craneIcon })
          .bindPopup(`<b>ACTIVE REHABILITATION PERMIT</b><br/>ID: ${rest.id}<br/>${rest.title}`)
          .addTo(group);
      });
    }

    // 7. DRAW ACTIVE MEASUREMENT TAPES Overlay
    if (measurementPoints.length > 0) {
      // Draw lines
      const pl = L.polyline(measurementPoints, {
        color: "#e6d8b6",
        weight: 3,
        dashArray: "3, 6",
      });
      pl.addTo(group);

      // Draw pins
      measurementPoints.forEach((pt, idx) => {
        const pinIcon = L.divIcon({
          className: "ruler-pin",
          html: `
            <div class="flex items-center justify-center w-4 h-4 rounded-full bg-amber-500 text-black font-mono text-[9px] font-bold border border-white">
              ${idx + 1}
            </div>
          `,
          iconSize: [16, 16],
        });
        L.marker(pt, { icon: pinIcon }).addTo(group);
      });
    }

    // 8. DRAW VECTOR DUSTING NODES Overlay
    if (drawingPoints.length > 0) {
      if (drawingPoints.length >= 3) {
        L.polygon(drawingPoints, {
          color: "#2563eb",
          fillColor: "#3b82f6",
          fillOpacity: 0.35,
          weight: 2,
        }).addTo(group);
      } else {
        L.polyline(drawingPoints, {
          color: "#2563eb",
          weight: 2,
        }).addTo(group);
      }

      drawingPoints.forEach((pt, idx) => {
        const drawIcon = L.divIcon({
          className: "draw-node-pin",
          html: `
            <div class="w-2.5 h-2.5 rounded-full bg-blue-600 border border-white shadow"></div>
          `,
          iconSize: [10, 10],
        });
        L.marker(pt, { icon: drawIcon }).addTo(group);
      });
    }
  }, [layers, parcels, selectedParcel, activeTool, measurementPoints, drawingPoints]);

  return (
    <div className="bg-[#1E1E1E] text-white rounded-xl overflow-hidden border border-gray-800 flex flex-col h-[520px] shadow-2xl relative" id="gis-interactive-map">
      {/* Map Control Top Bar */}
      <div className="bg-[#151515] px-4 py-3 border-b border-gray-800 flex flex-wrap justify-between items-center gap-3 z-10">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#E6D8B6]" />
          <h3 className="font-sans font-medium text-sm tracking-wide text-gray-200 uppercase">
            {t.geoCoreEngine} &nbsp;
            <span className="text-[#E6D8B6] bg-gray-900 border border-gray-800 text-[10px] py-0.5 px-2 rounded-full font-mono">
              {t.realGisLeaflet}
            </span>
          </h3>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center bg-gray-900 rounded-lg border border-gray-800 px-2.5 py-1">
          <input
            type="text"
            placeholder={t.searchPlaceholder || "Search..."}
            className="bg-transparent text-xs text-gray-200 outline-none w-44 placeholder-gray-500 font-mono"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button type="submit" className="text-gray-400 hover:text-white transition">
            <Search className="h-4.5 w-4.5" />
          </button>
        </form>

        {/* Toolbar selectors */}
        <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800">
          <button
            onClick={() => {
              setActiveTool("select");
              clearManualOverlays();
            }}
            className={`p-1.5 rounded text-xs flex items-center gap-1 transition ${
              activeTool === "select" ? "bg-[#1F5E4E] text-white font-medium" : "text-gray-400 hover:text-white"
            }`}
            title="Pan & Select Mode"
          >
            <MousePointer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.selectPan}</span>
          </button>
          <button
            onClick={() => {
              setActiveTool("measure");
              setDrawingPoints([]);
            }}
            className={`p-1.5 rounded text-xs flex items-center gap-1 transition ${
              activeTool === "measure" ? "bg-[#1F5E4E] text-white font-medium" : "text-gray-400 hover:text-white"
            }`}
            title={t.measurementTape}
          >
            <Ruler className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.measureMode}</span>
          </button>
          <button
            onClick={() => {
              setActiveTool("draw");
              setMeasurementPoints([]);
            }}
            className={`p-1.5 rounded text-xs flex items-center gap-1 transition ${
              activeTool === "draw" ? "bg-[#1F5E4E] text-white font-medium" : "text-gray-400 hover:text-white"
            }`}
            title={t.boundaryDrawTool}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.drawTool}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 relative overflow-hidden">
        {/* Left GIS Layers Glass Panel */}
        <div className="absolute left-3 top-3 bottom-3 w-52 bg-black/85 backdrop-blur-md rounded-lg border border-gray-800 p-2.5 z-10 flex flex-col overflow-y-auto text-xs hidden md:flex">
          <div className="flex items-center justify-between border-b border-gray-800 pb-1.5 mb-2">
            <span className="font-semibold text-[10px] uppercase text-gray-400 tracking-wider">{t.gisDataLayers}</span>
            <Activity className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
          </div>

          <div className="space-y-1.5 flex-1">
            {layers.map((layer) => (
              <label
                key={layer.id}
                className={`flex items-start gap-2 p-1.5 rounded cursor-pointer transition select-none ${
                  layer.active ? "bg-[#1F5E4E]/20 text-white" : "text-gray-400 hover:bg-gray-900"
                }`}
              >
                <input
                  type="checkbox"
                  className="mt-0.5 accent-[#1F5E4E]"
                  checked={layer.active}
                  onChange={() => onToggleLayer(layer.id)}
                />
                <div className="flex flex-col">
                  <span className={`${layer.active ? "font-medium text-white" : "text-gray-300"}`}>
                    {layer.name}
                  </span>
                  <span className="text-[8.5px] text-zinc-500 leading-tight block truncate w-36 mt-0.5">
                    {layer.description}
                  </span>
                </div>
              </label>
            ))}
          </div>

          {/* Quick Basemap Matrices Radio Grid inside HUD */}
          <div className="border-t border-gray-850 pt-2 mt-2">
            <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest block mb-1">
              {t.basemaps || "Regulatory Basemaps"}
            </span>
            <div className="grid grid-cols-2 gap-1 text-[9.5px]">
              <button
                onClick={() => setSelectedBasemap("osm")}
                className={`px-1.5 py-1 rounded border capitalize transition text-center ${
                  selectedBasemap === "osm" ? "border-amber-400 bg-amber-400/10 text-white font-bold" : "border-gray-800 text-gray-400"
                }`}
              >
                OSM Street
              </button>
              <button
                onClick={() => setSelectedBasemap("google")}
                className={`px-1.5 py-1 rounded border capitalize transition text-center ${
                  selectedBasemap === "google" ? "border-amber-400 bg-amber-400/10 text-white font-bold" : "border-gray-800 text-gray-400"
                }`}
              >
                Google Hybrid
              </button>
              <button
                onClick={() => setSelectedBasemap("esri")}
                className={`px-1.5 py-1 rounded border capitalize transition text-center ${
                  selectedBasemap === "esri" ? "border-amber-400 bg-amber-400/10 text-white font-bold" : "border-gray-800 text-gray-400"
                }`}
              >
                ESRI Satellite
              </button>
              <button
                onClick={() => setSelectedBasemap("orthophoto")}
                className={`px-1.5 py-1 rounded border capitalize transition text-center ${
                  selectedBasemap === "orthophoto" ? "border-amber-400 bg-amber-400/10 text-white font-bold" : "border-gray-800 text-gray-400"
                }`}
              >
                Clarity Ortho
              </button>
            </div>
          </div>
        </div>

        {/* REAL LEAFLET MAP ELEMENT ROOT CONTAINER */}
        <div ref={mapContainerRef} className="w-full h-full relative z-0" style={{ minHeight: "200px" }}>
          {/* Real-time coordinates display bottom-right */}
          <div className="absolute right-3 bottom-3 bg-black/85 backdrop-blur-md border border-gray-800 rounded px-3 py-2 text-[10px] font-mono text-gray-400 select-none flex flex-col items-end gap-0.5 min-w-[155px] z-[1000] shadow-lg">
            <span className="text-gray-500 text-[8.5px] uppercase tracking-wider font-bold">{t.gisSpatialTracking}</span>
            <span className="text-zinc-500 text-[8px]">{t.localProjection}</span>
            <span className="text-[#E6D8B6]">
              {hoveredPoint ? `X: ${hoveredPoint.x.toFixed(1)} | Y: ${hoveredPoint.y.toFixed(1)}` : "X: --- | Y: ---"}
            </span>
            {hoveredLatlng && (
              <div className="text-[8.5px] text-zinc-400 w-full border-t border-gray-850 pt-1 mt-1 font-mono flex flex-col gap-0.5">
                <span className="text-zinc-500 text-[8px]">{t.geographicWgs84}</span>
                <div className="flex justify-between">
                  <span>LAT:</span>
                  <span className="text-emerald-400 font-bold">{hoveredLatlng.lat.toFixed(6)}° N</span>
                </div>
                <div className="flex justify-between">
                  <span>LNG:</span>
                  <span className="text-emerald-400 font-bold">{hoveredLatlng.lng.toFixed(6)}° E</span>
                </div>
              </div>
            )}
            <span className="text-[9px] text-gray-450 border-t border-gray-850 w-full pt-1.5 mt-1 flex justify-between gap-1">
              <span className="text-gray-550">{t.topElevation}:</span>
              <span className="text-amber-500 font-bold font-sans">
                {hoveredLatlng ? `${getTerrainElevationValueGeo(hoveredLatlng.lat, hoveredLatlng.lng)}m` : "---"}
              </span>
            </span>
          </div>

          {/* Active Measurement Status Panel */}
          {activeTool === "measure" && measurementPoints.length > 0 && (
            <div className="absolute top-3 right-3 bg-[#111] border border-gray-800 rounded p-2.5 text-xs text-gray-200 z-[1000] w-48 shadow-xl">
              <span className="font-semibold text-[10px] text-gray-400 uppercase tracking-widest block mb-1">{t.rulerModule}</span>
              {measurementPoints.length === 1 ? (
                <p className="text-gray-400 text-[10px]">{t.mcMeasureHint}</p>
              ) : (
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">{t.mcCalcDistance}</span>
                    <span className="text-[#E6D8B6] font-bold font-mono text-sm">{getMeasurementDistance()}m</span>
                  </div>
                  <button
                    onClick={() => setMeasurementPoints([])}
                    className="w-full text-center text-[10px] bg-gray-800 hover:bg-gray-700 py-1 rounded transition mt-1 pointer-events-auto"
                  >
                    Reset Ruler
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Drawing Module HUD */}
          {activeTool === "draw" && (
            <div className="absolute top-3 right-3 bg-[#111111] border border-gray-800 rounded p-2.5 text-xs text-gray-200 z-[1000] w-52 shadow-xl">
              <span className="font-semibold text-[10px] text-zinc-400 uppercase tracking-widest block mb-1">{t.vectorDrafting}</span>
              <p className="text-[10px] text-zinc-400 mb-1.5">{t.mcDrawHint}</p>
              <div className="font-mono text-[9px] text-blue-300 max-h-20 overflow-y-auto mb-2 bg-black/40 p-1 rounded">
                {drawingPoints.length > 0 ? (
                  drawingPoints.map((pt, i) => (
                    <div key={i}>
                      Node {i + 1}: ({pt.lat.toFixed(5)}°, {pt.lng.toFixed(5)}°)
                    </div>
                  ))
                ) : (
                  <div className="text-zinc-650">{t.emptyPointsCache}</div>
                )}
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={clearManualOverlays}
                  disabled={drawingPoints.length === 0}
                  className="flex-1 bg-gray-800 hover:bg-gray-750 text-[10px] py-1 rounded disabled:opacity-40 pointer-events-auto"
                >
                  Clear Nodes
                </button>
                <button
                  onClick={() => {
                    if (drawingPoints.length > 2) {
                      alert(`Draft parcel overlay mapped successfully with ${drawingPoints.length} vertices inside EPSG:30791 projection!`);
                      clearManualOverlays();
                    }
                  }}
                  disabled={drawingPoints.length <= 2}
                  className="flex-1 bg-blue-600 hover:bg-blue-550 text-white text-[10px] font-semibold py-1 rounded disabled:opacity-40 pointer-events-auto"
                >
                  Lock Polygon
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Map zooming slider & details bottom layout */}
      <div className="bg-[#151515] border-t border-gray-800 px-4 py-2 flex justify-between items-center z-10">
        <span className="text-[10px] font-mono text-zinc-500 uppercase">
          SPATIAL WGS84 GPS GRID | CALIBRATING EPSG NORD-ALGERIE
        </span>

        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
            }}
            className="p-1 rounded bg-gray-900 border border-gray-800 hover:bg-gray-800 transition text-[#E6D8B6]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              if (mapInstanceRef.current) {
                // Whole protected sector overview (PPSMVSS perimeter)
                mapInstanceRef.current.setView([36.7561, 5.0866], 15);
              }
            }}
            className="text-[10px] font-mono bg-gray-900 border border-gray-800 text-gray-400 px-2 py-1 rounded hover:text-white transition"
          >
            {t.resetView || "Recenter"}
          </button>
          <button
            onClick={() => {
              if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
            }}
            className="p-1 rounded bg-gray-900 border border-gray-800 hover:bg-gray-800 transition text-[#E6D8B6]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
