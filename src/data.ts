/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  UserRole,
  HistoricCity,
  SafeguardedSector,
  Zone,
  UrbanBlock,
  Parcel,
  Building,
  InterventionRequest,
  GISLayer
} from "./types";

export const CITIES: HistoricCity[] = [
  {
    id: "bejaia-medina",
    name: "Safeguarded Sector of Béjaïa medina",
    region: "Béjaïa Province, Kabylia",
    establishmentYear: "11th Century (Hammadite Empire Golden Seat)",
    unescoStatus: true,
    totalAreaHectares: 92.80,
    sectorsCount: 3,
    parcelsCount: 1300,
    buildingsCount: 1729,
    criticalSectorsCount: 2,
    description: "Béjaïa (ancient Saldae/Bugia) is a legendary historic maritime citadel. Under the Hammadite dynasty in the 11th century, it became one of the most prosperous science capitals of the Mediterranean. It is currently protected through the permanent PPSMVSS regulatory decree, preserving majestic ruins, ancient gates, fortresses, and traditional stone medinas."
  },
  {
    id: "algiers-casbah",
    name: "Algiers Historic Kasbah",
    region: "Algiers Metropolitan",
    establishmentYear: "10th Century (Hammadi / Ottoman Epoch)",
    unescoStatus: true,
    totalAreaHectares: 105,
    sectorsCount: 3,
    parcelsCount: 1850,
    buildingsCount: 1620,
    criticalSectorsCount: 1,
    description: "La Casbah occupies one of the finest coastal sites on the Mediterranean. It is an exceptional traditional Islamic human settlement containing highly integrated Ottoman architectural fabrics, palaces, hammams, and mosques."
  },
  {
    id: "mzab-valley",
    name: "Ghardaïa M'zab Valley",
    region: "Sahara Ghardaïa Province",
    establishmentYear: "11th Century (Ibadite Pentapolis)",
    unescoStatus: true,
    totalAreaHectares: 4000,
    sectorsCount: 5,
    parcelsCount: 7420,
    buildingsCount: 6800,
    criticalSectorsCount: 2,
    description: "Five fortified cities (ksour) of highly homogeneous architecture reflecting early non-hierarchical community master planning with micro-climatic adobe, solar orientation, and innovative hydraulic oases."
  }
];

export const SECTORS: SafeguardedSector[] = [
  // Béjaïa Sectors
  {
    id: "bejaia-haute",
    cityId: "bejaia-medina",
    name: "Secteur Haute Médina & Fort Espagnol",
    code: "PPSMVSS-BJ-01",
    ppsmvssStatus: "Approved",
    areaHectares: 41.7,
    parcelsCount: 551,
    buildingsCount: 727,
    conservationRules: [
      "Rigid structural height caps to safeguard visual corridors to Bordj Moussa fortress",
      "Traditional ashlar sandstone masonry must NOT be covered with sand-cement mixtures",
      "Preserve historical wooden beams (traditional cedar wood) in structural joists",
      "No modern concrete load-bearing additions on classical facades"
    ]
  },
  {
    id: "bejaia-marine",
    cityId: "bejaia-medina",
    name: "Secteur Maritime & Port de Bab el-Bahr",
    code: "PPSMVSS-BJ-02",
    ppsmvssStatus: "Approved",
    areaHectares: 33.0,
    parcelsCount: 418,
    buildingsCount: 576,
    conservationRules: [
      "Strict moisture extraction framework to resist marine salinity degradation",
      "Ground floor commercial adaptions must fit traditional carved timber frames",
      "No demolition of vaulted passageways or defensive curtain structures"
    ]
  },
  {
    id: "bejaia-gouraya",
    cityId: "bejaia-medina",
    name: "Zone Tampon Gouraya & Sidi Touati",
    code: "PPSMVSS-BJ-03",
    ppsmvssStatus: "In Revision",
    areaHectares: 18.1,
    parcelsCount: 331,
    buildingsCount: 426,
    conservationRules: [
      "Buffer zone at the mountain feet. No visual intrusion on national park forest boundary",
      "Strict restriction on building extensions and height levels",
      "Mandatory natural lime-sand mortar of earth-beige colors matching national park colors"
    ]
  },
  // Algiers Casbah placeholder
  {
    id: "casbah-haute",
    cityId: "algiers-casbah",
    name: "Haute Casbah (Upper Fortress)",
    code: "PPSMVSS-CH-01",
    ppsmvssStatus: "Approved",
    areaHectares: 42.5,
    parcelsCount: 820,
    buildingsCount: 710,
    conservationRules: [
      "No external concrete additions allowed",
      "Traditional pure lime paint finish (neutral/casbah blue) only",
      "Roof cedarwood beams must be fully preserved or replaced in-kind",
      "Maximum construction height capped at traditional ground + 2 levels"
    ]
  }
];

export const ZONES: Zone[] = [
  // Béjaïa Zones
  {
    id: "bejaia-zone-a",
    sectorId: "bejaia-haute",
    name: "Zone A - Protection Absolue (Fort Espagnol Perimeter)",
    code: "Zone-BJ-A",
    protectionLevel: "Absolute (Zone A)",
    maxHeightMeters: 8.5,
    allowedMaterials: ["Ashlar Sandstone", "Cedar Wood", "Hydraulic Lime NHL-2", "Volcanic Pozzolan", "Terracotta Tiles"],
    conservationRules: "Exceptional class monuments zone. Access limited to scientific consolidation and pure conservation works. Strictly no modern architectural alteration, elevation or layout change."
  },
  {
    id: "bejaia-zone-b",
    sectorId: "bejaia-marine",
    name: "Zone B - Réhabilitation Active (Souks & Bab el-Bahr Core)",
    code: "Zone-BJ-B",
    protectionLevel: "Modified (Zone B)",
    maxHeightMeters: 11.5,
    allowedMaterials: ["Traditional Brick", "Lime Mortar", "Treated Soft Timber", "Wrought Iron", "Local Clay"],
    conservationRules: "Controlled internal modeling and adaptions allowed for tourist hospitality, museum shops and artisan ateliers, while maintaining exact original structural load alignments and facades."
  },
  {
    id: "bejaia-zone-c",
    sectorId: "bejaia-gouraya",
    name: "Zone C - Zone Tampon Sidi Touati",
    code: "Zone-BJ-C",
    protectionLevel: "Buffer (Zone C)",
    maxHeightMeters: 6.0,
    allowedMaterials: ["Pumice Concrete Blocks", "Earthen Mortar", "Fieldstone", "Olive wood rafters"],
    conservationRules: "Transition buffer. Visual integration with mount Gouraya slopes is compulsory. Roof terraces must incorporate traditional soil-planting thermal techniques."
  },
  // Algiers Casbah zone placeholder
  {
    id: "casbah-haute-a",
    sectorId: "casbah-haute",
    name: "Absolute Protection Zone - Citadel Perimeter",
    code: "Zone-A",
    protectionLevel: "Absolute (Zone A)",
    maxHeightMeters: 9.5,
    allowedMaterials: ["Limestone", "Cedarwood", "Lime plaster", "Terracotta Tiles", "Volcanic Ash Mortar"],
    conservationRules: "Strictly limited to heritage restoration and urgent stabilization. Absolutely no structural envelope alterations or extensions are permitted."
  }
];

export const BLOCKS: UrbanBlock[] = [
  // Béjaïa Blocks
  { id: "block-bj-01", zoneId: "bejaia-zone-a", code: "Block-BJ-BordjMoussa", parcelsCount: 6, averageAgeYears: 480, riskTrend: "High" },
  { id: "block-bj-02", zoneId: "bejaia-zone-b", code: "Block-BJ-BabelBahr", parcelsCount: 5, averageAgeYears: 320, riskTrend: "Medium" },
  { id: "block-bj-03", zoneId: "bejaia-zone-c", code: "Block-BJ-SidiTouati", parcelsCount: 4, averageAgeYears: 290, riskTrend: "Stable" },
  // Algiers original
  { id: "block-ch-01", zoneId: "casbah-haute-a", code: "Block-CH01", parcelsCount: 6, averageAgeYears: 240, riskTrend: "High" }
];

export const PARCELS: Parcel[] = [
  // Béjaïa high core block (Bordj Moussa area)
  {
    id: "parcel-bj-101",
    blockId: "block-bj-01",
    owner: "Ministère de la Culture / National Museum Division",
    areaSqm: 520,
    protectionLevel: "Exceptional",
    buildingStatus: "Excellent",
    urbanRegulations: "Béjaïa PPSMVSS Clause 12: National Monument. Highly restrictive preservation. Strictly zero structural extensions or modern cement mortars.",
    previousInterventions: 3,
    coordinates: [[20, 20], [60, 25], [55, 65], [15, 60]],
    address: "Plateau de Bordj Moussa, Béjaïa Haute",
    constructionCentury: "16th-century fortress foundation (Bordj Moussa Spanish castle)",
    patrimia: {
      moistureIndex: 18,
      structuralCracks: false,
      structuralSeverity: "None",
      thermalLossIndex: 25,
      woodRotDetected: false,
      pointCloudStatus: "Available",
      lastScanDate: "2026-02-14",
      vulnerabilityFactor: 2
    }
  },
  {
    id: "parcel-bj-102",
    blockId: "block-bj-01",
    owner: "Famille Amrani (Private Custodian)",
    areaSqm: 245,
    protectionLevel: "Notable",
    buildingStatus: "Altering",
    urbanRegulations: "PPSMVSS Clause 14: Timber structures must utilize slaked-lime injections. Any modern concrete addition on facades is strictly illegal.",
    previousInterventions: 1,
    coordinates: [[60, 25], [110, 18], [105, 50], [55, 65]],
    address: "Rue de la Grande Pêcherie, Béjaïa Haute",
    constructionCentury: "Late 11th century (Hammadite Foundation)",
    patrimia: {
      moistureIndex: 68,
      structuralCracks: true,
      structuralSeverity: "Moderate",
      thermalLossIndex: 58,
      woodRotDetected: true,
      pointCloudStatus: "Available",
      lastScanDate: "2026-05-10",
      vulnerabilityFactor: 6
    }
  },
  {
    id: "parcel-bj-103",
    blockId: "block-bj-01",
    owner: "Hammadite Waqf Foundation / Mosque Sidi Soufi",
    areaSqm: 410,
    protectionLevel: "Exceptional",
    buildingStatus: "Excellent",
    urbanRegulations: "PPSMVSS Clause 19: Traditional masonry is strictly mandated. Moisture level tracking points must remain unobstructed.",
    previousInterventions: 4,
    coordinates: [[110, 18], [160, 22], [150, 58], [105, 50]],
    address: "Place de la Grande Mosquée Sidi Soufi, Béjaïa",
    constructionCentury: "Reconstructed on 12th century Hammadite foundations",
    patrimia: {
      moistureIndex: 24,
      structuralCracks: false,
      structuralSeverity: "None",
      thermalLossIndex: 32,
      woodRotDetected: false,
      pointCloudStatus: "Available",
      lastScanDate: "2026-04-01",
      vulnerabilityFactor: 3
    }
  },
  // Béjaïa blocks near sea (Bab el-Bahr)
  {
    id: "parcel-bj-201",
    blockId: "block-bj-02",
    owner: "Association de Sauvegarde de Béjaïa / State Domain",
    areaSqm: 380,
    protectionLevel: "Exceptional",
    buildingStatus: "Danger",
    urbanRegulations: "PPSMVSS Clause 9: Soil salt consolidation required. Stone arch of Sea Gate (Bab el-Bahr) requires immediate structural supporting scaffoldings.",
    previousInterventions: 2,
    coordinates: [[22, 100], [70, 95], [65, 140], [15, 135]],
    address: "Boulevard de la Marine - Porte de la Mer (Bab el-Bahr), Béjaïa",
    constructionCentury: "11th-century Hammadite Defensive Gateway",
    patrimia: {
      moistureIndex: 94,
      structuralCracks: true,
      structuralSeverity: "Critical",
      thermalLossIndex: 70,
      woodRotDetected: true,
      pointCloudStatus: "Available",
      lastScanDate: "2026-06-03",
      vulnerabilityFactor: 9
    }
  },
  {
    id: "parcel-bj-202",
    blockId: "block-bj-02",
    owner: "Artisanal Soap-Makers Cooperative (Private)",
    areaSqm: 195,
    protectionLevel: "Ordinary",
    buildingStatus: "Good",
    urbanRegulations: "PPSMVSS Clause 25: Commercial remodeling allowed provided traditional wood lattice (Mashrabiya style) is integrated.",
    previousInterventions: 0,
    coordinates: [[70, 95], [120, 85], [115, 130], [65, 140]],
    address: "Ancien Souk des Tisserands, Béjaïa Marine",
    constructionCentury: "19th-century traditional brick reconstruction",
    patrimia: {
      moistureIndex: 45,
      structuralCracks: false,
      structuralSeverity: "Minor",
      thermalLossIndex: 42,
      woodRotDetected: false,
      pointCloudStatus: "Not Scanned",
      lastScanDate: "N/A",
      vulnerabilityFactor: 4
    }
  },
  // Béjaïa block at high Gouraya feet
  {
    id: "parcel-bj-301",
    blockId: "block-bj-03",
    owner: "Sidi Touati Hermitage Trust",
    areaSqm: 160,
    protectionLevel: "Notable",
    buildingStatus: "Ruins",
    urbanRegulations: "PPSMVSS Clause 31: Buffer restrictions enforce single floor profiles to keep views towards Saint-Yemma Gouraya peak clean.",
    previousInterventions: 0,
    coordinates: [[25, 190], [65, 185], [60, 220], [18, 225]],
    address: "Contreforts du Gouraya, Sidi Touati, Béjaïa",
    constructionCentury: "14th-century Marabout ruin and prayer gardens",
    patrimia: {
      moistureIndex: 55,
      structuralCracks: true,
      structuralSeverity: "Critical",
      thermalLossIndex: 85,
      woodRotDetected: true,
      pointCloudStatus: "Processing",
      lastScanDate: "2026-05-20",
      vulnerabilityFactor: 7
    }
  },

  // Algiers Casbah original first parcel as fallback sync coordinate
  {
    id: "parcel-ch-101",
    blockId: "block-ch-01",
    owner: "Association de Sauvegarde de la Casbah / State Domain",
    areaSqm: 245,
    protectionLevel: "Exceptional",
    buildingStatus: "Altering",
    urbanRegulations: "Art. 14 PPSMVSS: Facades must keep standard double-arched cedarwood bay windows. Structural underpinning needed.",
    previousInterventions: 2,
    coordinates: [[150, 150], [195, 140], [210, 180], [160, 195]],
    address: "12 Rue des Lotophages, Casbah Haute, Alger",
    constructionCentury: "17th Century (Dey Palace Annex)",
    patrimia: {
      moistureIndex: 78,
      structuralCracks: true,
      structuralSeverity: "Moderate",
      thermalLossIndex: 65,
      woodRotDetected: true,
      pointCloudStatus: "Available",
      lastScanDate: "2026-03-12",
      vulnerabilityFactor: 8
    }
  }
];

export const BUILDINGS: Building[] = [
  // Béjaïa Buildings
  { id: "bld-bj-101", parcelId: "parcel-bj-101", heightLevels: 2, category: "Fortress", facadeStyle: "Hammadite Defensive rubblestone mixed with Spanish ashlar", roofType: "Flat flagstone roof with parapet layers", foundationType: "Vaulted deep bedrock caverns", heritageRating: 10 },
  { id: "bld-bj-102", parcelId: "parcel-bj-102", heightLevels: 3, category: "Residential (Traditional)", facadeStyle: "Kabyle urban stone facade with clay tiled timber lintels", roofType: "Terrace terracotta tiles framework", foundationType: "Traditional fieldstone footings", heritageRating: 8 },
  { id: "bld-bj-103", parcelId: "parcel-bj-103", heightLevels: 1, category: "Religious", facadeStyle: "Medieval Islamic arches and traditional handworked tile mosaics", roofType: "Clay brick roof tiles on cedarwood support", foundationType: "Underground stone vaulted chambers", heritageRating: 10 },
  { id: "bld-bj-201", parcelId: "parcel-bj-201", heightLevels: 1, category: "Fortress", facadeStyle: "Monumental historic horseshoe arch (Porte de la Mer)", roofType: "None (defensive open gate tower)", foundationType: "Ancient Numidian marine bedrock anchors", heritageRating: 10 },
  { id: "bld-bj-202", parcelId: "parcel-bj-202", heightLevels: 2, category: "Commerical", facadeStyle: "Ottoman-epoch commercial stone arches with wooden shutters", roofType: "Lime concrete flat terrace", foundationType: "Rubble masonry retaining wall", heritageRating: 7 },
  { id: "bld-bj-301", parcelId: "parcel-bj-301", heightLevels: 1, category: "Religious", facadeStyle: "Vernacular cubic structure (Marabout shrine dome)", roofType: "Whitewashed masonry dome", foundationType: "Shallow fieldstone foundation", heritageRating: 9 },

  // Algiers placeholder
  { id: "bld-101", parcelId: "parcel-ch-101", heightLevels: 3, category: "Residential (Traditional)", facadeStyle: "Ottoman Algiers Corbelled", roofType: "Terrace timber rafters", foundationType: "Vaulted Stone Slabs", heritageRating: 9 }
];

export const GIS_LAYERS: GISLayer[] = [
  { id: "built-heritage", name: "Layer 1: Built Heritage & Protection Levels", active: true, color: "#2563EB", description: "Mapping parcel protection tiers in Béjaïa (Exceptional, Notable, Ordinary, etc.)", opacity: 0.85 },
  { id: "land-use", name: "Layer 2: Real-time Land Use & Zoning Limits", active: false, color: "#1E40AF", description: "Residential, religious, fortress, public domain status", opacity: 0.70 },
  { id: "mobility", name: "Layer 3: Historic Mobility and Accessibility Network", active: false, color: "#60A5FA", description: "Historic pedestrian pathways, steps, ancient rampart roads, vehicle barriers", opacity: 0.65 },
  { id: "environmental-risks", name: "Layer 4: Environmental & Geohazard Risks (Gouraya Slopes)", active: false, color: "#EF4444", description: "Landslide risks, ocean moisture corrosion, soil micro-creeps", opacity: 0.75 },
  { id: "urban-environment", name: "Layer 5: Safe Urban Environment & Public Spaces", active: false, color: "#10B981", description: "Traditional squares (Place de Guidon), public fountains, defensive gateways", opacity: 0.60 },
  { id: "socio-economic", name: "Layer 6: Tourism & Commerical Gentrification", active: false, color: "#8B5CF6", description: "Active tourist footfall levels, souvenir shops density", opacity: 0.60 },
  { id: "preservation-regs", name: "Layer 7: PPSMVSS Béjaïa Height Thresholds", active: false, color: "#EC4899", description: "Strict height caps and allowed lime mortar specifications", opacity: 0.75 },
  { id: "patrimia-diagnostics", name: "Layer 8: PatrimIA Live Point Clouds", active: false, color: "#FBBF24", description: "Voxel maps, LiDAR point clouds, active crack optical sensors live status", opacity: 0.80 },
  { id: "projects-interventions", name: "Layer 9: Ongoing Scaffolding & Emergency Works", active: false, color: "#F59E0B", description: "Shoring projects, scaffolding works and active regulatory compliance permits", opacity: 0.75 },
  { id: "satellite", name: "Layer 10: High-Definition Aerial Orthophotos", active: false, color: "#6B7280", description: "Orthophotographic capture of historic medina contours", opacity: 0.90 }
];

export const INITIAL_REQUESTS: InterventionRequest[] = [
  {
    id: "REQ-30792",
    parcelId: "parcel-bj-102",
    title: "Amrani Hammadite House Wooden Corbel Replacement",
    applicant: "National Heritage Expert Office (Béjaïa Division)",
    type: "Restoration",
    description: "Correction of deteriorating structural cedarwood joists holding up the primary second-floor cantilevered living terrace. Complete removal of previous unapproved cement patch jobs.",
    buildingUse: "Traditional Mediatheque",
    floorAreaSqm: 140,
    levelsCount: 3,
    modifications: {
      facade: true,
      roof: false,
      materials: true,
      structural: true,
      accessibility: false,
      energyRehab: false
    },
    details: "Using premium cedar wood logs from Akfadou Mounts, joined using traditional dowel joinery and hydrated slaked lime mortar without cement additives.",
    status: "Under Review (OGEBC)",
    createdAt: "2026-06-12T14:24:00Z",
    history: [
      {
        id: "ACT-BJ-01",
        timestamp: "2026-06-12T14:30:00Z",
        actor: "Director Sarah Khalfoun",
        role: "Urban Planner",
        action: "Initial Registry",
        notes: "Detailed structural diagnostic reports and LiDAR laser scans entered into ledger.",
        signature: "SKHAL_SIG_8820"
      }
    ]
  },
  {
    id: "REQ-30514",
    parcelId: "parcel-bj-202",
    title: "Old Medina Souk Traditional Workspace Rehabilitation",
    applicant: "Béjaïa Artisanal Soap Guild",
    type: "Rehabilitation",
    description: "Rehabilitating the interior vaults for historic soap-crafting workspace and setting up custom carved traditional cedar window screens (Mashrabiya) to meet the public facade rules.",
    buildingUse: "Artisanal Soap Workshop and Store",
    floorAreaSqm: 95,
    levelsCount: 2,
    modifications: {
      facade: true,
      roof: false,
      materials: true,
      structural: false,
      accessibility: true,
      energyRehab: false
    },
    details: "Hand-crafted timber woodwork matching historic designs of Bab el-Bahr trade district.",
    status: "Approved",
    createdAt: "2026-05-18T11:45:00Z",
    complianceResult: {
      complianceScore: 94,
      riskScore: 12,
      approvalProbability: 97,
      status: "COMPLIANT",
      nonCompliantItems: [],
      recommendedCorrections: ["Insure the woodwork is handled by native carvers skilled in traditional Kabyle geometric carvings."],
      guidelineExcerpts: ["Béjaïa PPSMVSS Code Clause 45: Facade openings near old souk lanes must keep traditional timber textures styled with local geometric styles."]
    },
    history: [
      {
        id: "ACT-BJ-04",
        timestamp: "2026-05-18T11:45:00Z",
        actor: "Mustapha Oudina",
        role: "Consultant",
        action: "Submission",
        notes: "Project specifications loaded into portal."
      },
      {
        id: "ACT-BJ-05",
        timestamp: "2026-05-22T10:15:00Z",
        actor: "Inspector Karim Yahiaoui",
        role: "Cultural Authority",
        action: "Authorize",
        notes: "Fully approved. Fits correct historical standards.",
        signature: "K_YAHIA_OGEBC_307"
      }
    ]
  }
];
