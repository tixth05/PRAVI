'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Asset, AssetType, AssetCategory, ConditionRating, CriticalityLevel } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useApp } from '@/context/AppContext';
import { 
  Building, 
  Search, 
  Filter, 
  Plus, 
  MapPin, 
  ChevronRight, 
  Zap, 
  Droplet, 
  Train, 
  GraduationCap, 
  ShieldAlert, 
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export default function AssetsPage() {
  const pathname = usePathname();
  const isPortal = pathname?.startsWith('/portal');
  const getAssetLink = (id: string) => isPortal ? `/portal/assets/${id}` : `/assets/${id}`;
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedCondition, setSelectedCondition] = useState<string>('ALL');

  // New Asset Wizard State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [isSubmittingAsset, setIsSubmittingAsset] = useState(false);

  // Form fields
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<AssetCategory>('TRANSPORT');
  const [newType, setNewType] = useState<AssetType>('ROAD');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('Ahmedabad');
  const [newDepartment, setNewDepartment] = useState('Roads & Buildings / Transport Dept');
  const [newPerson, setNewPerson] = useState('Er. Rajesh Patel');
  const [newCondition, setNewCondition] = useState<ConditionRating>('GOOD');
  const [newCriticality, setNewCriticality] = useState<CriticalityLevel>('HIGH');

  // Type-specific field states
  const [roadLanes, setRoadLanes] = useState(4);
  const [roadSurface, setRoadSurface] = useState<'ASPHALT' | 'CONCRETE'>('ASPHALT');
  const [evPowerKw, setEvPowerKw] = useState(120);
  const [evPorts, setEvPorts] = useState(4);
  const [waterDiameterMm, setWaterDiameterMm] = useState(1000);
  const [schoolStudents, setSchoolStudents] = useState(800);

  useEffect(() => {
    fetch('/api/assets')
      .then(res => res.json())
      .then(json => {
        if (json.success) setAssets(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          a.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (a.location?.address || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || a.type === selectedType;
    const matchesCondition = selectedCondition === 'ALL' || a.condition === selectedCondition;
    return matchesSearch && matchesType && matchesCondition;
  });

  const getAssetIcon = (type: AssetType) => {
    switch (type) {
      case 'ROAD': return Layers;
      case 'RAILWAY_TRACK': return Train;
      case 'WATER_PIPELINE': return Droplet;
      case 'EV_CHARGER': return Zap;
      case 'SCHOOL_BUILDING': return GraduationCap;
      default: return Building;
    }
  };

  const handleCreateAsset = async () => {
    if (!newCode || !newName || !newAddress) {
      showToast('error', 'Validation Error', 'Please fill in Asset Code, Name, and Location Address.');
      return;
    }

    try {
      setIsSubmittingAsset(true);

      let attributes: any;
      if (newType === 'ROAD') {
        attributes = {
          type: 'ROAD',
          data: {
            lengthKm: 5.2,
            widthMeters: 18.0,
            lanes: Number(roadLanes),
            surfaceType: roadSurface,
            trafficImportance: 'HIGH_CORRIDOR'
          }
        };
      } else if (newType === 'EV_CHARGER') {
        attributes = {
          type: 'EV_CHARGER',
          data: {
            powerCapacityKw: Number(evPowerKw),
            connectorType: 'CCS2',
            portsCount: Number(evPorts),
            gridConnectionKv: 11,
            operator: 'State Fast Power',
            availabilityPercent: 98,
            utilizationHoursPerDay: 8,
            energyDeliveredKwh: 500,
            uptimePercent: 99,
            faultCount: 0
          }
        };
      } else if (newType === 'WATER_PIPELINE') {
        attributes = {
          type: 'WATER_PIPELINE',
          data: {
            diameterMm: Number(waterDiameterMm),
            lengthKm: 8.0,
            material: 'DUCTILE_IRON',
            pressureRatingBar: 16,
            flowCapacityMld: 150,
            leakHistoryCount: 0
          }
        };
      } else if (newType === 'SCHOOL_BUILDING') {
        attributes = {
          type: 'SCHOOL_BUILDING',
          data: {
            totalBuiltAreaSqFt: 22000,
            floors: 3,
            studentCapacity: Number(schoolStudents),
            constructionYear: 2022,
            structuralCondition: 'GOOD',
            electricalCondition: 'GOOD',
            plumbingCondition: 'GOOD',
            occupancyCurrent: 650,
            fireSafetyNocValid: true,
            accessibilityRamp: true
          }
        };
      } else {
        attributes = {
          type: 'RAILWAY_TRACK',
          data: {
            trackGauge: 'BROAD_GAUGE',
            electrified: true,
            maxSpeedKmph: 130,
            crossingsCount: 1,
            signalingType: 'ELECTRONIC_INTERLOCKING'
          }
        };
      }

      const res = await fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asset: {
            code: newCode.toUpperCase(),
            name: newName,
            category: newCategory,
            type: newType,
            ownerDepartment: 'TRANSPORT_HIGHWAYS',
            ownerDepartmentName: newDepartment,
            responsiblePerson: newPerson,
            location: {
              address: newAddress,
              city: newCity,
              state: 'Gujarat',
              coordinates: [23.1000, 72.6000]
            },
            installationDate: '2024-01-10',
            lifecycleStage: 'OPERATE',
            condition: newCondition,
            risk: 'LOW',
            riskScore: 20,
            criticality: newCriticality,
            status: 'OPERATIONAL',
            estimatedCostInr: 50000000,
            attributes,
            documents: []
          },
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', 'Asset Created', `Asset ${newCode} successfully added to inventory.`);
        setIsCreateModalOpen(false);
        setWizardStep(1);
        setNewCode('');
        setNewName('');
        setNewAddress('');
        triggerRefresh();
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmittingAsset(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Building className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              State Infrastructure Assets 360
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Unified asset model supporting Roads, Railways, Water Pipelines, EV Charging Hubs, and Public Buildings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setWizardStep(1);
              setIsCreateModalOpen(true);
            }}
          >
            Register New Asset
          </Button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by code, asset name, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-600"
          />
        </div>

        {/* Asset Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto">
          {[
            { id: 'ALL', label: 'All Assets' },
            { id: 'ROAD', label: 'Roads & Expressways' },
            { id: 'RAILWAY_TRACK', label: 'Rail Tracks' },
            { id: 'WATER_PIPELINE', label: 'Water Pipelines' },
            { id: 'EV_CHARGER', label: 'EV Fast Chargers' },
            { id: 'SCHOOL_BUILDING', label: 'Public Schools' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedType(t.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedType === t.id
                  ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Condition Filter */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500 font-semibold">Condition:</span>
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <option value="ALL">All Conditions</option>
            <option value="GOOD">Good / Excellent</option>
            <option value="FAIR">Fair</option>
            <option value="POOR">Poor (Action Needed)</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      </div>

      {/* Assets Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading asset inventory...</div>
      ) : filteredAssets.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800">
          <Building className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No assets match your search or filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssets.map((asset) => {
            const Icon = getAssetIcon(asset.type);
            const isRoadDemo = asset.id === 'ast-road-102';

            return (
              <div
                key={asset.id}
                className={`bg-white dark:bg-slate-850 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md flex flex-col justify-between ${
                  isRoadDemo
                    ? 'border-gov-400 dark:border-gov-600 ring-1 ring-gov-400/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-gov-700 dark:text-gov-400">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
                          {asset.code}
                        </span>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                          {asset.type.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={asset.condition} size="sm" />
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    <Link href={getAssetLink(asset.id)} className="hover:text-gov-700 dark:hover:text-gov-400 hover:underline">
                      {asset.name}
                    </Link>
                  </h3>

                  <div className="mt-3 text-xs text-slate-500 space-y-1.5">
                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{asset.location?.address || 'Gujarat'}</span>
                    </div>
                    <div>Owner: <strong className="text-slate-700 dark:text-slate-300">{asset.ownerDepartmentName}</strong></div>
                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <span>Criticality: <strong className="text-slate-800 dark:text-slate-200">{asset.criticality}</strong></span>
                      <span>Risk: <strong className={asset.risk === 'HIGH' ? 'text-rose-600 font-bold' : 'text-slate-700'}>{asset.risk} ({asset.riskScore}/100)</strong></span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">
                    Current Step: {asset.lifecycleStage?.replace(/_/g, ' ')}
                  </span>
                  <Link href={getAssetLink(asset.id)}>
                    <Button size="sm" variant="outline" icon={<ChevronRight className="w-3.5 h-3.5" />}>
                      Asset 360
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PROGRESSIVE STEP ASSET CREATION WIZARD MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Register New Infrastructure Asset (Progressive Form)"
        subtitle={`Step ${wizardStep} of 3: ${wizardStep === 1 ? 'Identity & Classification' : wizardStep === 2 ? 'Location & Ownership' : 'Type-Specific Engineering Attributes'}`}
        size="lg"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          {/* STEP 1: IDENTITY & CLASSIFICATION */}
          {wizardStep === 1 && (
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Asset Classification Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={newType}
                  onChange={(e) => {
                    const t = e.target.value as AssetType;
                    setNewType(t);
                    if (t === 'ROAD') setNewCategory('TRANSPORT');
                    else if (t === 'RAILWAY_TRACK') setNewCategory('RAIL');
                    else if (t === 'WATER_PIPELINE') setNewCategory('UTILITY');
                    else if (t === 'EV_CHARGER') setNewCategory('ENERGY');
                    else if (t === 'SCHOOL_BUILDING') setNewCategory('SOCIAL');
                  }}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg font-semibold"
                >
                  <option value="ROAD">Road / Highway (Transport Infrastructure)</option>
                  <option value="RAILWAY_TRACK">Railway Track / Rail Infrastructure</option>
                  <option value="WATER_PIPELINE">Water Pipeline (Utility Infrastructure)</option>
                  <option value="EV_CHARGER">EV Charging Station (Energy / Mobility)</option>
                  <option value="SCHOOL_BUILDING">Public School Building (Social Infrastructure)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Asset Code (e.g. R-105, EVC-201) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. R-105"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg uppercase font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Asset Full Name / Descriptor <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. SP Ring Road Bypass Corridor Section 2"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Initial Condition</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as ConditionRating)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="EXCELLENT">Excellent (Brand New)</option>
                    <option value="GOOD">Good (Operational)</option>
                    <option value="FAIR">Fair (Minor Wear)</option>
                    <option value="POOR">Poor (Requires Maintenance)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Strategic Criticality</label>
                  <select
                    value={newCriticality}
                    onChange={(e) => setNewCriticality(e.target.value as CriticalityLevel)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="CRITICAL">Critical (Vital State Link)</option>
                    <option value="HIGH">High (Primary Arterial)</option>
                    <option value="MEDIUM">Medium (Regional Feeder)</option>
                    <option value="LOW">Low (Local Feeder)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: LOCATION & OWNERSHIP */}
          {wizardStep === 2 && (
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                  Location / Physical Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chainage KM 42+500, SG Highway to Sanand"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">City / Region</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Responsible Officer</label>
                  <input
                    type="text"
                    value={newPerson}
                    onChange={(e) => setNewPerson(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Owner Department</label>
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
              </div>
            </div>
          )}

          {/* STEP 3: DYNAMIC TYPE-SPECIFIC SPECS */}
          {wizardStep === 3 && (
            <div className="space-y-3">
              <div className="p-3 bg-gov-50 dark:bg-gov-950/40 rounded-lg border border-gov-200 dark:border-gov-800 text-xs text-gov-900 dark:text-gov-200 font-medium">
                Showing dynamic attributes for: <strong>{newType}</strong>
              </div>

              {newType === 'ROAD' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Number of Lanes</label>
                    <input
                      type="number"
                      value={roadLanes}
                      onChange={(e) => setRoadLanes(Number(e.target.value))}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Surface Type</label>
                    <select
                      value={roadSurface}
                      onChange={(e) => setRoadSurface(e.target.value as any)}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                    >
                      <option value="ASPHALT">Bituminous Asphalt</option>
                      <option value="CONCRETE">Rigid Concrete</option>
                    </select>
                  </div>
                </div>
              )}

              {newType === 'EV_CHARGER' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Power Rating (kW)</label>
                    <input
                      type="number"
                      value={evPowerKw}
                      onChange={(e) => setEvPowerKw(Number(e.target.value))}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Dispenser Ports</label>
                    <input
                      type="number"
                      value={evPorts}
                      onChange={(e) => setEvPorts(Number(e.target.value))}
                      className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                </div>
              )}

              {newType === 'WATER_PIPELINE' && (
                <div>
                  <label className="block font-bold mb-1">Diameter (mm)</label>
                  <input
                    type="number"
                    value={waterDiameterMm}
                    onChange={(e) => setWaterDiameterMm(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
              )}

              {newType === 'SCHOOL_BUILDING' && (
                <div>
                  <label className="block font-bold mb-1">Student Capacity</label>
                  <input
                    type="number"
                    value={schoolStudents}
                    onChange={(e) => setSchoolStudents(Number(e.target.value))}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
              )}

              {newType === 'RAILWAY_TRACK' && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Standard Broad Gauge (1676mm) • Electrified 25kV AC • 130 km/h design speed
                </div>
              )}
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            {wizardStep > 1 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setWizardStep(prev => prev - 1)}
              >
                ← Back
              </Button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </Button>

              {wizardStep < 3 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (wizardStep === 1 && (!newCode || !newName)) {
                      showToast('error', 'Required Fields', 'Please enter code and name');
                      return;
                    }
                    if (wizardStep === 2 && !newAddress) {
                      showToast('error', 'Required Fields', 'Please enter location address');
                      return;
                    }
                    setWizardStep(prev => prev + 1);
                  }}
                >
                  Next Step →
                </Button>
              ) : (
                <Button
                  variant="success"
                  size="sm"
                  isLoading={isSubmittingAsset}
                  onClick={handleCreateAsset}
                >
                  ✓ Complete Registration
                </Button>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
