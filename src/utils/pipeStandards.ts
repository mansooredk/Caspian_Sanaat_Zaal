import { PipeConfig } from '../types';

export interface StandardSize {
  mm: number;
  inch: string;
}

export const STANDARD_SIZES: StandardSize[] = [
  { mm: 16, inch: '3/8' },
  { mm: 20, inch: '1/2' },
  { mm: 25, inch: '3/4' },
  { mm: 32, inch: '1' },
  { mm: 40, inch: '1 1/4' },
  { mm: 50, inch: '1 1/2' },
  { mm: 63, inch: '2' },
  { mm: 75, inch: '2 1/2' },
  { mm: 90, inch: '3' },
  { mm: 110, inch: '4' },
  { mm: 125, inch: '5' },
  { mm: 140, inch: '5 1/2' },
  { mm: 160, inch: '6' },
  { mm: 180, inch: '7' },
  { mm: 200, inch: '8' },
  { mm: 225, inch: '9' },
  { mm: 250, inch: '10' },
  { mm: 280, inch: '11' },
  { mm: 315, inch: '12' },
  { mm: 355, inch: '14' },
  { mm: 400, inch: '16' },
  { mm: 450, inch: '18' },
  { mm: 500, inch: '20' },
  { mm: 560, inch: '22' },
  { mm: 630, inch: '24' }
];

export const PRESSURE_OPTIONS = [3.2, 4, 5, 6, 8, 10, 12.5, 16, 20, 25];

interface SpecValue {
  emin: number;
  emax: number;
  weight: number;
}

// Full specifications dictionary matching DIN 8074 / ISO 4427 exactly from the attached document
export const PIPE_SPEC_DATABASE: Record<string, Record<number, SpecValue>> = {
  '41': {
    63: { emin: 1.8, emax: 2.1, weight: 0.368 },
    75: { emin: 2.0, emax: 2.2, weight: 0.462 },
    90: { emin: 2.2, emax: 2.6, weight: 0.647 },
    110: { emin: 2.7, emax: 3.1, weight: 0.952 },
    125: { emin: 3.1, emax: 3.6, weight: 1.25 },
    140: { emin: 3.5, emax: 4.0, weight: 1.56 },
    160: { emin: 4.0, emax: 4.5, weight: 2.02 },
    180: { emin: 4.4, emax: 5.0, weight: 2.51 },
    200: { emin: 4.9, emax: 5.5, weight: 3.08 },
    225: { emin: 5.5, emax: 6.2, weight: 3.90 },
    250: { emin: 6.2, emax: 7.0, weight: 4.88 },
    280: { emin: 6.9, emax: 7.7, weight: 6.04 },
    315: { emin: 7.7, emax: 8.6, weight: 7.59 },
    355: { emin: 8.7, emax: 9.7, weight: 9.65 },
    400: { emin: 9.8, emax: 10.9, weight: 12.20 },
    450: { emin: 11.0, emax: 12.2, weight: 15.40 },
    500: { emin: 12.3, emax: 13.7, weight: 19.20 },
    560: { emin: 13.7, emax: 15.2, weight: 23.90 },
    630: { emin: 15.4, emax: 17.1, weight: 30.20 }
  },
  '33': {
    50: { emin: 1.8, emax: 2.1, weight: 0.290 },
    63: { emin: 2.0, emax: 2.3, weight: 0.403 },
    75: { emin: 2.3, emax: 2.7, weight: 0.557 },
    90: { emin: 2.8, emax: 3.2, weight: 0.800 },
    110: { emin: 3.4, emax: 3.9, weight: 1.190 },
    125: { emin: 3.9, emax: 4.4, weight: 1.530 },
    140: { emin: 4.3, emax: 4.9, weight: 1.900 },
    160: { emin: 4.9, emax: 5.5, weight: 2.450 },
    180: { emin: 5.5, emax: 6.2, weight: 3.100 },
    200: { emin: 6.2, emax: 7.0, weight: 3.880 },
    225: { emin: 6.9, emax: 7.7, weight: 4.820 },
    250: { emin: 7.7, emax: 8.6, weight: 5.980 },
    280: { emin: 8.6, emax: 9.6, weight: 7.470 },
    315: { emin: 9.7, emax: 10.8, weight: 9.470 },
    355: { emin: 10.9, emax: 12.1, weight: 12.00 },
    400: { emin: 12.3, emax: 13.7, weight: 15.20 },
    450: { emin: 13.8, emax: 15.3, weight: 19.20 },
    500: { emin: 15.3, emax: 17.0, weight: 23.60 },
    560: { emin: 17.2, emax: 19.1, weight: 29.70 },
    630: { emin: 19.3, emax: 21.4, weight: 37.50 }
  },
  '26': {
    40: { emin: 1.8, emax: 2.1, weight: 0.229 },
    50: { emin: 2.0, emax: 2.3, weight: 0.317 },
    63: { emin: 2.5, emax: 2.9, weight: 0.495 },
    75: { emin: 2.9, emax: 3.3, weight: 0.683 },
    90: { emin: 3.5, emax: 4.0, weight: 0.988 },
    110: { emin: 4.2, emax: 4.8, weight: 1.450 },
    125: { emin: 4.8, emax: 5.4, weight: 1.860 },
    140: { emin: 5.4, emax: 6.1, weight: 2.350 },
    160: { emin: 6.2, emax: 7.0, weight: 3.080 },
    180: { emin: 6.9, emax: 7.7, weight: 3.830 },
    200: { emin: 7.7, emax: 8.6, weight: 4.740 },
    225: { emin: 8.6, emax: 9.6, weight: 5.960 },
    250: { emin: 9.6, emax: 10.7, weight: 7.380 },
    280: { emin: 10.7, emax: 11.9, weight: 9.200 },
    315: { emin: 12.1, emax: 13.5, weight: 11.70 },
    355: { emin: 13.6, emax: 15.1, weight: 14.80 },
    400: { emin: 15.3, emax: 17.0, weight: 18.80 },
    450: { emin: 17.2, emax: 19.1, weight: 23.70 },
    500: { emin: 19.1, emax: 21.2, weight: 29.20 },
    560: { emin: 21.4, emax: 23.7, weight: 36.60 },
    630: { emin: 24.1, emax: 26.7, weight: 46.40 }
  },
  '21': {
    40: { emin: 2.0, emax: 2.3, weight: 0.251 },
    50: { emin: 2.4, emax: 2.8, weight: 0.378 },
    63: { emin: 3.0, emax: 3.4, weight: 0.586 },
    75: { emin: 3.6, emax: 4.1, weight: 0.836 },
    90: { emin: 4.3, emax: 4.9, weight: 1.200 },
    110: { emin: 5.3, emax: 6.0, weight: 1.790 },
    125: { emin: 6.0, emax: 6.7, weight: 2.290 },
    140: { emin: 6.7, emax: 7.5, weight: 2.860 },
    160: { emin: 7.7, emax: 8.6, weight: 3.750 },
    180: { emin: 8.6, emax: 9.6, weight: 4.710 },
    200: { emin: 9.6, emax: 10.7, weight: 5.840 },
    225: { emin: 10.8, emax: 12.0, weight: 7.370 },
    250: { emin: 11.9, emax: 13.2, weight: 9.020 },
    280: { emin: 13.4, emax: 14.9, weight: 11.40 },
    315: { emin: 15.0, emax: 16.6, weight: 14.30 },
    355: { emin: 16.9, emax: 18.7, weight: 18.20 },
    400: { emin: 19.1, emax: 21.2, weight: 23.10 },
    450: { emin: 21.5, emax: 23.8, weight: 29.30 },
    500: { emin: 23.9, emax: 26.4, weight: 36.10 },
    560: { emin: 26.7, emax: 29.5, weight: 45.20 },
    630: { emin: 30.0, emax: 33.1, weight: 57.00 }
  },
  '17': {
    32: { emin: 2.0, emax: 2.3, weight: 0.198 },
    40: { emin: 2.4, emax: 2.8, weight: 0.299 },
    50: { emin: 3.0, emax: 3.4, weight: 0.458 },
    63: { emin: 3.8, emax: 4.3, weight: 0.728 },
    75: { emin: 4.5, emax: 5.1, weight: 1.030 },
    90: { emin: 5.4, emax: 6.1, weight: 1.470 },
    110: { emin: 6.6, emax: 7.4, weight: 2.190 },
    125: { emin: 7.4, emax: 8.3, weight: 2.790 },
    140: { emin: 8.3, emax: 9.3, weight: 3.500 },
    160: { emin: 9.5, emax: 10.6, weight: 4.570 },
    180: { emin: 10.7, emax: 11.9, weight: 5.770 },
    200: { emin: 11.9, emax: 13.2, weight: 7.120 },
    225: { emin: 13.4, emax: 14.9, weight: 9.030 },
    250: { emin: 14.8, emax: 16.4, weight: 11.10 },
    280: { emin: 16.6, emax: 18.4, weight: 13.90 },
    315: { emin: 18.7, emax: 20.7, weight: 17.60 },
    355: { emin: 21.1, emax: 23.4, weight: 22.40 },
    400: { emin: 23.7, emax: 26.2, weight: 28.30 },
    450: { emin: 26.7, emax: 29.5, weight: 35.80 },
    500: { emin: 29.7, emax: 32.8, weight: 44.20 },
    560: { emin: 33.2, emax: 36.7, weight: 55.40 },
    630: { emin: 37.4, emax: 41.3, weight: 70.20 }
  },
  '13.6': {
    25: { emin: 2.0, emax: 2.3, weight: 0.152 },
    32: { emin: 2.4, emax: 2.8, weight: 0.235 },
    40: { emin: 3.0, emax: 3.5, weight: 0.360 },
    50: { emin: 3.7, emax: 4.2, weight: 0.555 },
    63: { emin: 4.7, emax: 5.3, weight: 0.883 },
    75: { emin: 5.6, emax: 6.3, weight: 1.250 },
    90: { emin: 6.7, emax: 7.5, weight: 1.790 },
    110: { emin: 8.1, emax: 9.1, weight: 2.640 },
    125: { emin: 9.2, emax: 10.3, weight: 3.400 },
    140: { emin: 10.3, emax: 11.5, weight: 4.260 },
    160: { emin: 11.8, emax: 13.1, weight: 5.560 },
    180: { emin: 13.3, emax: 14.8, weight: 7.050 },
    200: { emin: 14.7, emax: 16.3, weight: 8.650 },
    225: { emin: 16.6, emax: 18.4, weight: 11.00 },
    250: { emin: 18.4, emax: 20.4, weight: 13.50 },
    280: { emin: 20.6, emax: 22.8, weight: 16.90 },
    315: { emin: 23.2, emax: 25.7, weight: 21.50 },
    355: { emin: 26.1, emax: 28.9, weight: 27.20 },
    400: { emin: 29.4, emax: 32.5, weight: 34.50 },
    450: { emin: 33.1, emax: 36.6, weight: 43.70 },
    500: { emin: 36.8, emax: 40.6, weight: 53.90 },
    560: { emin: 41.2, emax: 45.5, weight: 67.60 },
    630: { emin: 46.3, emax: 51.1, weight: 85.50 }
  },
  '11': {
    20: { emin: 2.0, emax: 2.3, weight: 0.118 },
    25: { emin: 2.3, emax: 2.7, weight: 0.173 },
    32: { emin: 3.0, emax: 3.4, weight: 0.282 },
    40: { emin: 3.7, emax: 4.2, weight: 0.434 },
    50: { emin: 4.6, emax: 5.2, weight: 0.673 },
    63: { emin: 5.8, emax: 6.5, weight: 1.060 },
    75: { emin: 6.8, emax: 7.6, weight: 1.480 },
    90: { emin: 8.2, emax: 9.2, weight: 2.140 },
    110: { emin: 10.0, emax: 11.1, weight: 3.180 },
    125: { emin: 11.4, emax: 12.7, weight: 4.120 },
    140: { emin: 12.7, emax: 14.1, weight: 5.130 },
    160: { emin: 14.6, emax: 16.2, weight: 6.740 },
    180: { emin: 16.4, emax: 18.2, weight: 8.510 },
    200: { emin: 18.2, emax: 20.2, weight: 10.50 },
    225: { emin: 20.5, emax: 22.7, weight: 13.30 },
    250: { emin: 22.7, emax: 25.1, weight: 16.30 },
    280: { emin: 25.4, emax: 28.1, weight: 20.50 },
    315: { emin: 28.6, emax: 31.6, weight: 25.90 },
    355: { emin: 32.2, emax: 35.6, weight: 32.90 },
    400: { emin: 36.3, emax: 40.1, weight: 41.70 },
    450: { emin: 40.9, emax: 45.1, weight: 52.80 },
    500: { emin: 45.4, emax: 50.1, weight: 65.20 },
    560: { emin: 50.8, emax: 56.0, weight: 81.70 },
    630: { emin: 57.2, emax: 63.1, weight: 103.0 }
  },
  '9': {
    16: { emin: 2.0, emax: 2.3, weight: 0.092 },
    20: { emin: 2.3, emax: 2.7, weight: 0.134 },
    25: { emin: 3.0, emax: 3.4, weight: 0.213 },
    32: { emin: 3.6, emax: 4.1, weight: 0.331 },
    40: { emin: 4.5, emax: 5.1, weight: 0.514 },
    50: { emin: 5.6, emax: 6.3, weight: 0.796 },
    63: { emin: 7.1, emax: 8.0, weight: 1.270 },
    75: { emin: 8.4, emax: 9.4, weight: 1.780 },
    90: { emin: 10.1, emax: 11.2, weight: 2.570 },
    110: { emin: 12.3, emax: 13.7, weight: 3.820 },
    125: { emin: 14.0, emax: 15.6, weight: 4.920 },
    140: { emin: 15.7, emax: 17.4, weight: 6.180 },
    160: { emin: 17.9, emax: 19.8, weight: 8.040 },
    180: { emin: 20.1, emax: 22.3, weight: 10.20 },
    200: { emin: 22.4, emax: 24.8, weight: 12.60 },
    225: { emin: 25.2, emax: 27.9, weight: 15.90 },
    250: { emin: 27.9, emax: 30.8, weight: 19.60 },
    280: { emin: 31.3, emax: 34.6, weight: 24.60 },
    315: { emin: 35.2, emax: 38.9, weight: 31.10 },
    355: { emin: 39.7, emax: 43.8, weight: 39.50 },
    400: { emin: 44.7, emax: 49.3, weight: 50.10 },
    450: { emin: 50.3, emax: 55.5, weight: 63.40 },
    500: { emin: 55.8, emax: 61.5, weight: 78.10 },
    560: { emin: 62.5, emax: 68.9, weight: 98.00 }
  },
  '7.4': {
    16: { emin: 2.3, emax: 2.7, weight: 0.104 },
    20: { emin: 3.0, emax: 3.4, weight: 0.166 },
    25: { emin: 3.5, emax: 4.0, weight: 0.243 },
    32: { emin: 4.4, emax: 5.0, weight: 0.390 },
    40: { emin: 5.5, emax: 6.2, weight: 0.607 },
    50: { emin: 6.9, emax: 7.7, weight: 0.945 },
    63: { emin: 8.6, emax: 9.6, weight: 1.490 },
    75: { emin: 10.3, emax: 11.5, weight: 2.120 },
    90: { emin: 12.3, emax: 13.7, weight: 3.030 },
    110: { emin: 15.1, emax: 16.8, weight: 4.540 },
    125: { emin: 17.1, emax: 19.0, weight: 5.840 },
    140: { emin: 19.2, emax: 21.3, weight: 7.330 },
    160: { emin: 21.9, emax: 24.2, weight: 9.540 },
    180: { emin: 24.6, emax: 27.2, weight: 12.10 },
    200: { emin: 27.4, emax: 30.3, weight: 14.90 },
    225: { emin: 30.8, emax: 34.0, weight: 18.80 },
    250: { emin: 34.2, emax: 37.8, weight: 23.30 },
    280: { emin: 38.3, emax: 42.3, weight: 29.20 },
    315: { emin: 43.1, emax: 47.6, weight: 36.90 },
    355: { emin: 48.5, emax: 53.5, weight: 46.80 },
    400: { emin: 54.7, emax: 60.3, weight: 59.40 },
    450: { emin: 61.5, emax: 67.8, weight: 75.20 },
    500: { emin: 68.3, emax: 75.3, weight: 92.80 }
  },
  '6': {
    16: { emin: 3.0, emax: 3.4, weight: 0.125 },
    20: { emin: 3.4, emax: 3.9, weight: 0.182 },
    25: { emin: 4.2, emax: 4.8, weight: 0.281 },
    32: { emin: 5.4, emax: 6.1, weight: 0.458 },
    40: { emin: 6.7, emax: 7.5, weight: 0.708 },
    50: { emin: 8.3, emax: 9.3, weight: 1.100 },
    63: { emin: 10.5, emax: 11.7, weight: 1.740 },
    75: { emin: 12.5, emax: 13.9, weight: 2.470 },
    90: { emin: 15.0, emax: 16.7, weight: 3.540 },
    110: { emin: 18.3, emax: 20.3, weight: 5.290 },
    125: { emin: 20.8, emax: 23.0, weight: 6.820 },
    140: { emin: 23.3, emax: 25.8, weight: 8.560 },
    160: { emin: 26.6, emax: 29.4, weight: 11.20 },
    180: { emin: 29.9, emax: 33.0, weight: 14.10 },
    200: { emin: 33.2, emax: 36.7, weight: 17.40 },
    225: { emin: 37.4, emax: 41.3, weight: 22.10 },
    250: { emin: 41.5, emax: 45.8, weight: 27.20 },
    280: { emin: 46.5, emax: 51.3, weight: 34.10 },
    315: { emin: 52.3, emax: 57.7, weight: 43.20 },
    355: { emin: 59.0, emax: 65.0, weight: 54.80 },
    400: { emin: 66.5, emax: 73.3, weight: 69.60 }
  }
};

export const PE100_PNS = [4, 5, 6, 8, 10, 12.5, 16, 20, 25];
export const PE80_PNS = [3.2, 4, 5, 6, 8, 10, 12.5, 16, 20, 25];

export function getAvailableODs(material: string, pn: number): number[] {
  const sdr = getSDRForMaterial(material, pn);
  const sdrKey = sdr.toString();
  const sdrGroup = PIPE_SPEC_DATABASE[sdrKey];
  if (!sdrGroup) return [];
  return Object.keys(sdrGroup).map(Number).sort((a, b) => a - b);
}

export function getSDRForMaterial(material: string, pn: number): number {
  if (material === 'pe100') {
    if (pn <= 4) return 41;
    if (pn <= 5) return 33;
    if (pn <= 6) return 26;
    if (pn <= 8) return 21;
    if (pn <= 10) return 17;
    if (pn <= 12.5) return 13.6;
    if (pn <= 16) return 11;
    if (pn <= 20) return 9;
    if (pn <= 25) return 7.4;
    return 7.4; // fallback standard PE100 limit
  }
  
  // Default PE80 SDR ratios from specification
  if (material === 'pe80') {
    if (pn <= 3.2) return 41;
    if (pn <= 4) return 33;
    if (pn <= 5) return 26;
    if (pn <= 6) return 21;
    if (pn <= 8) return 17;
    if (pn <= 10) return 13.6;
    if (pn <= 12.5) return 11;
    if (pn <= 16) return 9;
    if (pn <= 20) return 7.4;
    if (pn <= 25) return 6;
    return 6;
  }

  // PVC & Steel / Other mappings aligned to polymeric equivalents to prevent user configuration failure
  if (material === 'pvc') {
    if (pn <= 6) return 41;
    if (pn <= 8) return 33;
    if (pn <= 10) return 26;
    if (pn <= 12.5) return 21;
    if (pn <= 16) return 17;
    return 13.6;
  }

  // Steel / default ratio index
  return 17;
}

export function getODTolerance(od: number): number {
  if (od <= 32) return 0.3;
  if (od <= 40) return 0.4;
  if (od <= 50) return 0.4;
  if (od <= 63) return 0.4;
  if (od <= 75) return 0.5;
  if (od <= 90) return 0.6;
  if (od <= 110) return 1.0;
  if (od <= 125) return 1.2;
  if (od <= 140) return 1.3;
  if (od <= 160) return 1.5;
  if (od <= 180) return 1.7;
  if (od <= 200) return 1.8;
  if (od <= 225) return 2.1;
  if (od <= 250) return 2.3;
  if (od <= 280) return 2.6;
  if (od <= 315) return 2.9;
  if (od <= 355) return 3.2;
  if (od <= 400) return 3.6;
  if (od <= 450) return 4.1;
  if (od <= 500) return 4.5;
  if (od <= 560) return 5.0;
  if (od <= 630) return 5.7;
  return Math.round((0.009 * od) * 10) / 10;
}

export function calculatePipeDimensions(material: string, od: number, pn: number) {
  const normOD = Number(od);
  const sdr = getSDRForMaterial(material, pn);
  const sdrKey = sdr.toString();
  const odTol = getODTolerance(normOD);

  // Try direct lookup inside the DIN 8074 specification dataset
  const sdrGroup = PIPE_SPEC_DATABASE[sdrKey];
  if (sdrGroup && sdrGroup[normOD]) {
    const data = sdrGroup[normOD];
    return {
      sdr,
      thickness: data.emin,
      maxThickness: data.emax,
      minOD: normOD,
      maxOD: Math.round((normOD + odTol) * 10) / 10,
      insideDiameter: Math.round((normOD - 2 * data.emin) * 10) / 10,
      weight: data.weight
    };
  }

  // Fallback calculations for values outside the specifications or custom sizes / non-polymeric structures
  let thickness = 3.0;
  let weightPerMeter = 1.0;
  
  if (material === 'steel' || material === 'carbon_steel' || material === 'stainless_steel') {
    // Schedule based lookup proxies for heavy steel lines
    if (normOD <= 25) thickness = 2.8;
    else if (normOD <= 50) thickness = 3.6;
    else if (normOD <= 110) thickness = 6.0;
    else if (normOD <= 200) thickness = 8.2;
    else if (normOD <= 400) thickness = 10.3;
    else thickness = 12.7;

    if (pn >= 25) thickness = Math.round(thickness * 1.4 * 10) / 10;
    
    // steel weight formula = (OD - t) * t * 0.0246615
    weightPerMeter = Math.max(0.2, (normOD - thickness) * thickness * 0.0246615);
  } else {
    // Polymeric standard rule formula: nominal thickness = OD / SDR
    thickness = Math.max(1.8, Math.round((normOD / sdr) * 10) / 10);
    // PE standard density factor is ~0.00298
    weightPerMeter = Math.max(0.1, (normOD - thickness) * thickness * 0.00298);
  }

  const minOD = normOD;
  const maxOD = normOD + odTol;
  const insideDiameter = Math.max(0, normOD - 2 * thickness);
  const emax = Math.round((thickness * 1.1 + 0.2) * 10) / 10;

  return {
    sdr,
    thickness: Math.round(thickness * 10) / 10,
    maxThickness: emax,
    minOD,
    maxOD: Math.round(maxOD * 10) / 10,
    insideDiameter: Math.round(insideDiameter * 10) / 10,
    weight: Math.round(weightPerMeter * 1000) / 1000
  };
}
