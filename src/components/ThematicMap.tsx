/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface HeatBlob {
  lat: number;
  lng: number;
  radius: number; // meters
  color: string; // hex
  label?: string;
}

interface ThematicMapProps {
  center: [number, number];
  zoom?: number;
  blobs: HeatBlob[];
  /** Optional GeoJSON of the safeguarding-plan boundary, drawn as a red outline. */
  boundary?: GeoJSON.GeoJsonObject | null;
}

/**
 * A real OpenStreetMap (Leaflet) map with a thematic "heatmap" overlay rendered
 * as soft translucent circles at real coordinates. Replaces the previous
 * simulated black render.
 */
export default function ThematicMap({ center, zoom = 15, blobs, boundary }: ThematicMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);
  const boundaryRef = useRef<L.GeoJSON | null>(null);

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);
    overlayRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    // Leaflet needs a size recalculation once the container is laid out.
    setTimeout(() => map.invalidateSize(), 150);
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw thematic blobs whenever the selection changes
  useEffect(() => {
    const group = overlayRef.current;
    if (!group) return;
    group.clearLayers();
    blobs.forEach((b) => {
      // Layered circles to fake a soft heat gradient
      L.circle([b.lat, b.lng], {
        radius: b.radius * 1.6, color: b.color, weight: 0, fillColor: b.color, fillOpacity: 0.12,
      }).addTo(group);
      L.circle([b.lat, b.lng], {
        radius: b.radius, color: b.color, weight: 0, fillColor: b.color, fillOpacity: 0.22,
      }).addTo(group);
      const core = L.circle([b.lat, b.lng], {
        radius: b.radius * 0.5, color: b.color, weight: 0, fillColor: b.color, fillOpacity: 0.4,
      }).addTo(group);
      if (b.label) {
        core.bindTooltip(b.label, { permanent: true, direction: "top", className: "thematic-hotspot-label" });
      }
    });
  }, [blobs]);

  // Draw / update the safeguarding boundary
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (boundaryRef.current) {
      map.removeLayer(boundaryRef.current);
      boundaryRef.current = null;
    }
    if (boundary) {
      const gj = L.geoJSON(boundary, {
        style: { color: "#DC2626", weight: 3, fill: false, dashArray: "4 3" } as any,
      }).addTo(map);
      boundaryRef.current = gj;
      try {
        map.fitBounds(gj.getBounds(), { padding: [20, 20] });
      } catch {
        /* keep current view */
      }
    }
  }, [boundary]);

  return <div ref={containerRef} className="absolute inset-0 rounded-xl" style={{ minHeight: 200 }} />;
}
