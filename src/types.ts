/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "Administrator",
  PLANNER = "Urban Planner",
  MUNICIPALITY = "Municipality",
  AUTHORITY = "Cultural Authority",
  OWNER = "Property Owner",
  CONSULTANT = "Consultant",
}

export interface UserSession {
  username: string;
  role: UserRole;
  avatar: string;
  agency: string;
}

export interface HistoricCity {
  id: string;
  name: string;
  region: string;
  establishmentYear: string;
  unescoStatus: boolean;
  totalAreaHectares: number;
  sectorsCount: number;
  parcelsCount: number;
  buildingsCount: number;
  criticalSectorsCount: number;
  description: string;
}

export interface SafeguardedSector {
  id: string;
  cityId: string;
  name: string;
  code: string;
  ppsmvssStatus: "Approved" | "In Revision" | "Under Study";
  areaHectares: number;
  parcelsCount: number;
  buildingsCount: number;
  conservationRules: string[];
}

export interface Zone {
  id: string;
  sectorId: string;
  name: string;
  code: string;
  protectionLevel: "Absolute (Zone A)" | "Modified (Zone B)" | "Buffer (Zone C)";
  maxHeightMeters: number;
  allowedMaterials: string[];
  conservationRules: string;
}

export interface UrbanBlock {
  id: string;
  zoneId: string;
  code: string;
  parcelsCount: number;
  averageAgeYears: number;
  riskTrend: "High" | "Medium" | "Stable";
}

export interface PatrimIADiagnosis {
  moistureIndex: number; // 0-100
  structuralCracks: boolean;
  structuralSeverity: "None" | "Minor" | "Moderate" | "Critical";
  thermalLossIndex: number; // 0-100
  woodRotDetected: boolean;
  pointCloudStatus: "Available" | "Not Scanned" | "Processing";
  lastScanDate: string;
  vulnerabilityFactor: number; // 1-10
}

export interface Parcel {
  id: string;
  blockId: string;
  owner: string;
  areaSqm: number;
  protectionLevel: "Exceptional" | "Notable" | "Ordinary" | "No Interest";
  buildingStatus: "Excellent" | "Good" | "Altering" | "Ruins" | "Danger";
  urbanRegulations: string;
  previousInterventions: number;
  coordinates: [number, number][]; // SVG Polygon points: relative [x, y]
  patrimia: PatrimIADiagnosis;
  address: string;
  constructionCentury: string;
}

export interface Building {
  id: string;
  parcelId: string;
  heightLevels: number;
  category: "Religious" | "Residential (Traditional)" | "Commerical" | "Fortress" | "Administrative";
  facadeStyle: string;
  roofType: string;
  foundationType: string;
  heritageRating: number; // 1-10
}

export interface InterventionRequest {
  id: string;
  parcelId: string;
  title: string;
  applicant: string;
  type: "Restoration" | "Rehabilitation" | "Maintenance" | "Emergency Stabilization" | "Extension";
  description: string;
  buildingUse: string;
  floorAreaSqm: number;
  levelsCount: number;
  modifications: {
    facade: boolean;
    roof: boolean;
    materials: boolean;
    structural: boolean;
    accessibility: boolean;
    energyRehab: boolean;
  };
  details: string;
  status: "Pending" | "Under Review (OGEBC)" | "Approved" | "Rejected" | "Partially Compliant Needs Modifications";
  createdAt: string;
  complianceResult?: ComplianceAnalysis;
  history: AuditLog[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  notes: string;
  signature?: string;
}

export interface ComplianceAnalysis {
  complianceScore: number; // 0-100
  riskScore: number; // 0-100
  approvalProbability: number; // 0-100
  status: "COMPLIANT" | "PARTIALLY COMPLIANT" | "NON-COMPLIANT";
  nonCompliantItems: string[];
  recommendedCorrections: string[];
  guidelineExcerpts: string[];
}

export interface PatrimonialPriorityIndex {
  heritageScore: number; // 1-10
  conditionScore: number; // 1-10
  socioPressureScore: number; // 1-10
  vulnerabilityScore: number; // 1-10
  ippScore: number; // 0-100
  urgencyLevel: "Low" | "Moderate" | "High" | "Immediate";
  recommendedBudget: number;
  recommendedAction: string;
}

export interface GISLayer {
  id: string;
  name: string;
  active: boolean;
  color: string;
  description: string;
  opacity: number;
}
