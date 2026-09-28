'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Asset, Project } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { 
  MapPin, 
  Layers, 
  Search, 
  Building, 
  ShieldAlert, 
  ChevronRight, 
  ExternalLink,
  Zap,
  Droplet,
  Train,
  GraduationCap,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function MapPage() {
  const { refreshKey } = useApp();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<string>('ALL');
  const [showRiskHeatmap, setShowRiskHeatmap] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [astRes, prjRes] = await Promise.all([
          fetch('/api/assets').then(r => r.json()),
          fetch('/api/projects').then(r => r.json())
        ]);
        if (astRes.success) {
          setAssets(astRes.data);
          setSelectedAsset(astRes.data[0]);
        }
        if (prjRes.success) setProjects(prjRes.data);
      } catch (e) {
        console.error('Error loading map assets:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [refreshKey]);

  const filteredAssets = assets.filter(a => {
    if (selectedLayer === 'ALL') return true;
    return a.type === selectedLayer;
  });

  const getMarkerColor = (asset: Asset) => {
    if (showRiskHeatmap) {
      if (asset.risk === 'CRITICAL' || asset.risk === 'HIGH') return '#e11d48';
      if (asset.risk === 'MEDIUM') return '#f59e0b';
      return '#10b981';
    }
    switch (asset.type) {
      case 'ROAD': return '#026fc2';
      case 'RAILWAY_TRACK': return '#9333ea';
      case 'WATER_PIPELINE': return '#06b6d4';
      case 'EV_CHARGER': return '#eab308';
      case 'SCHOOL_BUILDING': return '#10b981';
      default: return '#64748b';
    }
  };

  // Convert GPS Coordinates to Relative Map Percentages
  // Bounds around Ahmedabad - Gandhinagar Corridor: Lat [23.00 to 23.30], Lng [72.48 to 72.70]
  const getMapCoords = (coords: [number, number]) => {
    const latMin = 23.03;
    const latMax = 23.26;
    const lngMin = 72.50;
    const lngMax = 72.68;

    const lat = coords[0];
    const lng = coords[1];

    // X is longitude, Y is latitude inverted
    const x = Math.max(10, Math.min(90, ((lng - lngMin) / (lngMax - lngMin)) * 100));
    const y = Math.max(10, Math.min(90, 100 - ((lat - latMin) / (latMax - latMin)) * 100));

    return { x: `${x}%`, y: `${y}%` };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              GIS Spatial Infrastructure Map & Corridor Overlay
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Geographic context for corridor assets, cross-department intersections, and risk concentration zones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200">
            AHMEDABAD–GANDHINAGAR CORRIDOR
          </span>
        </div>
      </div>

      {/* Map Filter Controls Bar */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 items-center justify-between shadow-xs">
        {/* Layer Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-500 shrink-0">Layer:</span>
          {[
            { id: 'ALL', label: 'All Layers' },
            { id: 'ROAD', label: 'Roads' },
            { id: 'RAILWAY_TRACK', label: 'Railways' },
            { id: 'WATER_PIPELINE', label: 'Water Lines' },
            { id: 'EV_CHARGER', label: 'EV Hubs' },
            { id: 'SCHOOL_BUILDING', label: 'Schools' },
          ].map(l => (
            <button
              key={l.id}
              onClick={() => setSelectedLayer(l.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedLayer === l.id
                  ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Heatmap Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRiskHeatmap(!showRiskHeatmap)}
            className={`text-xs px-3 py-1.5 rounded-lg font-bold border transition-colors flex items-center gap-1.5 ${
              showRiskHeatmap
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Risk Heatmap Overlay</span>
          </button>
        </div>
      </div>

      {/* MAP VIEWER & INTERACTIVE ASSET DRAWER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Map Canvas Area */}
        <div className="lg:col-span-2 bg-slate-950 rounded-2xl border border-slate-800 p-4 relative overflow-hidden min-h-[520px] flex flex-col justify-between shadow-lg">
          {/* Top Map HUD */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono text-slate-200">
              <span className="text-gov-400 font-bold">STATE GIS GRID:</span> [23.0338°N - 23.2156°N, 72.5850°E]
            </div>
            <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-emerald-400">
              ● {filteredAssets.length} Spatial Assets Mapped
            </div>
          </div>

          {/* Interactive GIS Visual Plane */}
          <div className="relative z-10 my-auto h-[400px] w-full border border-slate-800/80 rounded-xl bg-[#0b1324] overflow-hidden">
            {/* SVG Background Grid and Roads */}
            <svg className="w-full h-full absolute inset-0 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Sabarmati River Waterway Polyline */}
              <path
                d="M 520 0 C 480 120, 360 220, 340 400"
                fill="none"
                stroke="#0369a1"
                strokeWidth="28"
                strokeOpacity="0.3"
              />
              <text x="360" y="320" fill="#38bdf8" fontSize="10" fontFamily="sans-serif" opacity="0.6">
                Sabarmati River Channel
              </text>

              {/* SG Highway Corridor Line */}
              <line
                x1="18%"
                y1="85%"
                x2="75%"
                y2="15%"
                stroke="#0284c7"
                strokeWidth="6"
                strokeDasharray="8 4"
                strokeOpacity="0.8"
              />

              {/* Railway Mainline Track Intersection */}
              <line
                x1="30%"
                y1="10%"
                x2="55%"
                y2="90%"
                stroke="#a855f7"
                strokeWidth="4"
                strokeDasharray="4 4"
                strokeOpacity="0.8"
              />

              {/* Water Trunk Feeder Pipe */}
              <line
                x1="25%"
                y1="70%"
                x2="65%"
                y2="40%"
                stroke="#06b6d4"
                strokeWidth="3"
                strokeOpacity="0.7"
              />
            </svg>

            {/* Render Asset GIS Markers */}
            {filteredAssets.map((asset) => {
              const coords = getMapCoords(asset.location?.coordinates || [22.3072, 73.1812]);
              const isSelected = selectedAsset?.id === asset.id;
              const color = getMarkerColor(asset);

              return (
                <div
                  key={asset.id}
                  style={{ left: coords.x, top: coords.y }}
                  onClick={() => setSelectedAsset(asset)}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                >
                  {/* Ping Animation for High Risk */}
                  {(asset.risk === 'HIGH' || asset.risk === 'CRITICAL') && (
                    <span
                      className="absolute -inset-2 rounded-full animate-ping opacity-75"
                      style={{ backgroundColor: color }}
                    />
                  )}

                  {/* Marker Node */}
                  <div
                    style={{ backgroundColor: color, borderColor: isSelected ? '#ffffff' : color }}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black shadow-lg border-2 transition-all group-hover:scale-125 ${
                      isSelected ? 'ring-4 ring-white/50 scale-125' : ''
                    }`}
                  >
                    {asset.type === 'ROAD' ? 'R' :
                     asset.type === 'RAILWAY_TRACK' ? 'T' :
                     asset.type === 'WATER_PIPELINE' ? 'W' :
                     asset.type === 'EV_CHARGER' ? 'E' : 'S'}
                  </div>

                  {/* Tooltip on Hover */}
                  <div className="hidden group-hover:block absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-36 bg-slate-900/95 text-white text-[11px] p-2 rounded-lg border border-slate-700 shadow-xl pointer-events-none text-center">
                    <div className="font-bold text-gov-300">{asset.code}</div>
                    <div className="truncate text-slate-300">{asset.name}</div>
                    <div className="mt-1 font-mono text-[10px]">Condition: {asset.condition}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Map Legend */}
          <div className="relative z-10 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Road (R)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Railway Track (T)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Water Pipeline (W)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> EV Charger (E)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> School (S)</span>
            </div>
            <span className="font-mono text-slate-500">Scale: 1:50,000 • WGS84 Datum</span>
          </div>
        </div>

        {/* Right: Selected Asset Compact Card */}
        <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          {selectedAsset ? (
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {selectedAsset.code}
                  </span>
                  <StatusBadge status={selectedAsset.condition} size="sm" />
                </div>
                <span className="text-xs font-bold text-gov-700 dark:text-gov-400">
                  {selectedAsset.type}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-3">
                {selectedAsset.name}
              </h3>

              <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <div>
                  <span className="text-slate-500">Address / Corridor:</span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedAsset.location?.address || 'Gujarat Corridor'}
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">GPS Coordinates:</span>
                  <div className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedAsset.location?.coordinates
                      ? `[${selectedAsset.location.coordinates[0]}°N, ${selectedAsset.location.coordinates[1]}°E]`
                      : '[22.30°N, 73.18°E]'}
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Owner Department:</span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedAsset.ownerDepartmentName}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-slate-500">Criticality:</span>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{selectedAsset.criticality}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Risk Score:</span>
                    <div className={`font-bold ${selectedAsset.risk === 'HIGH' ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {selectedAsset.risk} ({selectedAsset.riskScore}/100)
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Current Step:</span>
                  <div className="font-bold text-gov-700 dark:text-gov-400">{selectedAsset.lifecycleStage?.replace(/_/g, ' ')}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500">
              <Info className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              <p className="text-xs">Click on any marker on the map to view asset details</p>
            </div>
          )}

          {selectedAsset && (
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <Link href={`/assets/${selectedAsset.id}`}>
                <Button size="md" variant="primary" className="w-full">
                  Open Asset 360 Full Profile →
                </Button>
              </Link>
              {selectedAsset.projectId && (
                <Link href={`/projects/${selectedAsset.projectId}`}>
                  <Button size="sm" variant="outline" className="w-full">
                    View Associated Project Corridor
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
