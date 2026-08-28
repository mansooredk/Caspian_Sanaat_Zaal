export type Language = 'en' | 'fa';

export type Page =
  | 'home'
  | 'about'
  | 'products'
  | 'configurator'
  | 'order'
  | 'projects'
  | 'certifications'
  | 'contact'
  | 'cart'
  | 'articles';

export interface PipeConfig {
  category: 'industrial' | 'agricultural' | 'engineering';
  pipeType: string;
  diameter: number; // in mm, outer diameter (e.g., 50 to 1200)
  length: number; // in meters
  thickness: number; // in mm (e.g., 2 to 60)
  material: 'pe80' | 'pe100' | 'pvc' | 'steel' | 'other' | 'carbon_steel' | 'stainless_steel' | 'grp';
  pressureRating: number; // in bar (e.g., 4 to 100)
  application: string;
  temperature: number; // in °C (-20 to 150)
  color: string;
  coating: string;
  quantity: number;
  totalLength?: number; // total engineering required length in meters
  branchLength?: 6 | 12; // 6 meters or 12 meters
  standard?: string;
  projectName?: string;
}

export interface QuoteRequest {
  id: string;
  customerInfo: {
    name: string;
    company: string;
    industry: string;
    position: string;
    phone: string;
    email: string;
    country: string;
    city: string;
    address: string;
    projectInfo: string;
  };
  config: PipeConfig;
  pricing: InvoicePricing;
  createdAt: string;
  status: 'pending' | 'reviewed' | 'approved';
}

export interface InvoicePricing {
  unitPrice: number;
  weightPerMeter: number;
  totalWeight: number;
  materialCost: number;
  manufacturingCost: number;
  shippingEstimate: number;
  tax: number;
  finalTotal: number;
}

export interface CommercialOrderConfig {
  manufacturingLengthType: '6m' | '12m' | 'custom';
  customLengthMeters?: number;
  orderingMethod: 'by_pipes' | 'by_length';
  pipeQuantity: number;
  totalRequiredLengthMeters: number;
  calculatedPipeCount: number;
  roundedTotalLengthMeters: number;
  remainingCutLengthMeters: number;
  packaging: 'loose' | 'bundles' | 'pallets' | 'container';
  additionalProcessing: {
    factoryCutting: boolean;
    endCapsInstalled: boolean;
    identificationLabels: boolean;
    customBatchNumber: boolean;
    pressureTestCertificate: boolean;
    qualityInspectionReport: boolean;
    materialCertificate: boolean;
  };
  accessories: {
    id: string;
    nameEn: string;
    nameFa: string;
    category: string;
    quantity: number;
    unit: string;
  }[];
  projectReservePercent: number; // e.g. 0, 5, 10, 15, custom
  customReservePercent?: number;
  deliveryPriority: 'standard' | 'priority' | 'scheduled' | 'milestone';
  scheduledDeliveryDate?: string;
  projectMetadata: {
    projectName: string;
    internalReference: string;
    poReference: string;
    siteName: string;
    notes: string;
  };
}

export interface EngineeringProduct {
  engineeringId: string;
  material: string;
  outerDiameter: number;
  pressureClass: number;
  sdr: string | number;
  wallThickness: number;
  standard: string;
  safetyFactor: string | number;
  estimatedLifetime: string | number;
  designTemperature: number;
  fluidType: string;
  timestamp: string;
}

export interface EngineeringOrderObject {
  id: string;
  sessionId: string;
  timestamp: string;
  status: 'draft' | 'submitted_for_quotation' | 'approved';
  engineeringConfig: PipeConfig;
  engineeringSpecs: {
    sdr: string;
    wallThickness: number;
    outerDiameter: number;
    pressureClassPN: number;
    material: string;
    fluidType: string;
    installationMethod: string;
    operatingTemperature: number;
    standards: string[];
    safetyFactor: number;
    estimatedLifetimeYears: number;
    engineeringApproved: boolean;
  };
  commercialConfig: CommercialOrderConfig;
  physicalEstimates: {
    approximateWeightKg: number;
    approximateBundleCount: number;
    approximateShipmentVolumeM3: number;
  };
}

export interface QuotationProduct {
  id: string;
  timestamp: string;
  projectId: string;
  productCode: string;
  material: string;
  SDR: string | number;
  PN: number | string;
  OD: number | string;
  wallThickness: number | string;
  length: number;
  weight: number;
  fluid: string;
  temperature: number;
  pressure: number;
  industry: string;
  application: string;
  configurationSummary: string;
  engineeringReview: string;
  pricePlaceholder: string | number;
  quantity: number;
  thumbnail: string;
  status: 'configured' | 'pending_review' | 'approved';
}

export interface Product {
  id: string;
  category: 'industrial' | 'agricultural' | 'engineering';
  titleEn: string;
  titleFa: string;
  descEn: string;
  descFa: string;
  specsEn: { label: string; value: string }[];
  specsFa: { label: string; value: string }[];
  pdfUrl: string;
  featuresEn: string[];
  featuresFa: string[];
  image: string;
}

export interface ProjectCase {
  id: string;
  titleEn: string;
  titleFa: string;
  clientEn: string;
  clientFa: string;
  locationEn: string;
  locationFa: string;
  year: number;
  descriptionEn: string;
  descriptionFa: string;
  scopeEn: string[];
  scopeFa: string[];
  image: string;
}

export interface Certification {
  id: string;
  titleEn: string;
  titleFa: string;
  authorityEn: string;
  authorityFa: string;
  number: string;
  year: number;
  type: 'iso' | 'national' | 'technical';
  image: string;
}
