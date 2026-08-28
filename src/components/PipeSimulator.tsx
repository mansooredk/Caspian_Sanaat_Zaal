import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PipeConfig } from '../types';
import { getSeniorEngineerExplanation } from '../utils/engineerConsultant';
import { RecommendationConfidenceTag, EngineeringSourceRef } from './TrustLayer';
import { 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  RefreshCw, 
  Maximize2, 
  Minimize2,
  Camera,
  Gauge,
  Scissors,
  Droplets,
  Box,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Scale,
  ShieldCheck,
  Compass,
  Ruler,
  Eye,
  EyeOff,
  Move,
  Download,
  Crosshair,
  Info
} from 'lucide-react';

export type ViewPreset = 'iso' | 'side' | 'front' | 'top';
export type DimensionHighlight = 'od' | 'thickness' | 'id' | 'length' | null;

export interface PipeSimulatorProps {
  config: PipeConfig;
  lang: 'en' | 'fa';
  className?: string;
  externalViewMode?: '3d' | 'cross-section' | 'internal' | 'stress' | 'flow';
  isCinematicScanning?: boolean;
  scanProgress?: number;
  hideHeaderBar?: boolean;
  hideGaugesBar?: boolean;
  hideEquationsBar?: boolean;
  showAnnotationsDefault?: boolean;
  onViewModeChange?: (mode: '3d' | 'cross-section' | 'internal' | 'stress' | 'flow') => void;
}

export default function PipeSimulator({
  config,
  lang,
  className = '',
  externalViewMode,
  isCinematicScanning = false,
  scanProgress = 0,
  hideHeaderBar = false,
  hideGaugesBar = false,
  hideEquationsBar = false,
  showAnnotationsDefault = true,
  onViewModeChange
}: PipeSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Camera angles and viewport state
  const [rotX, setRotX] = useState<number>(-0.32);
  const [rotY, setRotY] = useState<number>(0.62);
  const rotXRef = useRef<number>(-0.32);
  const rotYRef = useRef<number>(0.62);
  const targetRotXRef = useRef<number>(-0.32);
  const targetRotYRef = useRef<number>(0.62);
  const targetZoomRef = useRef<number>(1.0);
  const isTransitioningCamera = useRef<boolean>(false);

  const lastMetricsUpdateRef = useRef<number>(0);
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<'3d' | 'cross-section' | 'internal' | 'stress' | 'flow'>('3d');
  const [activePreset, setActivePreset] = useState<ViewPreset>('iso');
  const [showAnnotations, setShowAnnotations] = useState<boolean>(showAnnotationsDefault);
  const [activeDimension, setActiveDimension] = useState<DimensionHighlight>(null);
  const [isPanMode, setIsPanMode] = useState<boolean>(false);

  // Phase 27 Cinematic Reveal State
  const cinematicZoomRef = useRef<number>(0);
  const darkLightingRef = useRef<number>(0);
  const prevScanningRef = useRef<boolean>(false);
  const [showCompletionChip, setShowCompletionChip] = useState<boolean>(false);

  useEffect(() => {
    if (prevScanningRef.current && !isCinematicScanning) {
      setShowCompletionChip(true);
      const timer = setTimeout(() => {
        setShowCompletionChip(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
    prevScanningRef.current = !!isCinematicScanning;
  }, [isCinematicScanning]);

  // Synchronize external viewMode prop if provided
  useEffect(() => {
    if (externalViewMode) {
      setViewMode(externalViewMode);
    }
  }, [externalViewMode]);

  const handleSetViewMode = (mode: '3d' | 'cross-section' | 'internal' | 'stress' | 'flow') => {
    setViewMode(mode);
    if (onViewModeChange) {
      onViewModeChange(mode);
    }
  };

  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [lightingEnv, setLightingEnv] = useState<'underground' | 'outdoor' | 'indoor'>('underground');

  // Live status reaction state
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [lastChanged, setLastChanged] = useState<'pn' | 'od' | 'material' | 'fluid' | 'temperature' | 'general'>('general');

  // Animated live engineering counter display state
  const [displayMetrics, setDisplayMetrics] = useState({
    weight: 2.84,
    sf: 1.25,
    flow: 12.3,
    bendRadius: 2.20,
    sdr: 11.0,
    hoopStress: 5.0,
    derating: 1.00
  });

  const dragStart = useRef({ x: 0, y: 0 });
  const prevConfigRef = useRef<PipeConfig>(config);

  // Interpolated geometry state for smooth 500ms morphing transitions
  const currentGeom = useRef({
    od: config.diameter || 110,
    thickness: config.thickness || 10,
    pn: config.pressureRating || 10,
    len: config.length || 6,
    matBlend: config.material === 'pe100' ? 1 : config.material === 'pe80' ? 0.8 : 0.5,
    temp: config.temperature || 20
  });

  // Smooth metric animation lerp ref
  const animMetricsRef = useRef({
    weight: 2.84,
    sf: 1.25,
    flow: 12.3,
    bendRadius: 2.20,
    sdr: 11.0,
    hoopStress: 5.0,
    derating: 1.00
  });

  // Track animation frame and time
  const animTimeRef = useRef<number>(0);

  // Determine if config is in "Empty State" (before any selections made)
  const isEmptyState = !config.diameter && !config.material && (!config.application || config.application === 'general');

  // Detect Parameter Changes & Trigger Live Reaction
  useEffect(() => {
    const prev = prevConfigRef.current;
    let changedField: 'pn' | 'od' | 'material' | 'fluid' | 'temperature' | 'general' = 'general';

    if (config.pressureRating !== prev.pressureRating) changedField = 'pn';
    else if (config.diameter !== prev.diameter) changedField = 'od';
    else if (config.material !== prev.material) changedField = 'material';
    else if (config.application !== prev.application) changedField = 'fluid';
    else if (config.temperature !== prev.temperature) changedField = 'temperature';

    setLastChanged(changedField);
    setIsUpdating(true);

    const timer = setTimeout(() => {
      setIsUpdating(false);
    }, 450);

    prevConfigRef.current = config;
    return () => clearTimeout(timer);
  }, [config.pressureRating, config.diameter, config.material, config.application, config.temperature, config.thickness]);

  // Apply Camera Presets
  const applyPreset = (preset: ViewPreset) => {
    setActivePreset(preset);
    setAutoRotate(false);
    isTransitioningCamera.current = true;

    if (preset === 'iso') {
      targetRotXRef.current = -0.32;
      targetRotYRef.current = 0.62;
      targetZoomRef.current = 1.0;
    } else if (preset === 'side') {
      targetRotXRef.current = 0;
      targetRotYRef.current = 0;
      targetZoomRef.current = 1.05;
    } else if (preset === 'front') {
      targetRotXRef.current = 0;
      targetRotYRef.current = Math.PI / 2; // 90 deg, looking down circular bore
      targetZoomRef.current = 1.25;
    } else if (preset === 'top') {
      targetRotXRef.current = -Math.PI / 2;
      targetRotYRef.current = 0;
      targetZoomRef.current = 1.05;
    }

    setPan({ x: 0, y: 0 });
  };

  // Mouse / Touch Drag Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isCinematicScanning) return;
    setIsDragging(true);
    isTransitioningCamera.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isCinematicScanning || !isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    if (e.shiftKey || isPanMode) {
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
    } else {
      rotYRef.current += dx * 0.007;
      rotXRef.current = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, rotXRef.current + dy * 0.007));
      setRotY(rotYRef.current);
      setRotX(rotXRef.current);
      targetRotXRef.current = rotXRef.current;
      targetRotYRef.current = rotYRef.current;
    }

    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (isCinematicScanning) return;
    if (e.touches.length === 1) {
      setIsDragging(true);
      isTransitioningCamera.current = false;
      dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (isCinematicScanning || !isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStart.current.x;
    const dy = e.touches[0].clientY - dragStart.current.y;

    if (isPanMode) {
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
    } else {
      rotYRef.current += dx * 0.007;
      rotXRef.current = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, rotXRef.current + dy * 0.007));
      setRotY(rotYRef.current);
      setRotX(rotXRef.current);
      targetRotXRef.current = rotXRef.current;
      targetRotYRef.current = rotYRef.current;
    }
    dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = () => setIsDragging(false);

  // Camera Controls
  const rotateLeft = () => { 
    isTransitioningCamera.current = false;
    rotYRef.current -= 0.2; 
    setRotY(rotYRef.current); 
  };
  const rotateRight = () => { 
    isTransitioningCamera.current = false;
    rotYRef.current += 0.2; 
    setRotY(rotYRef.current); 
  };
  const rotateUp = () => { 
    isTransitioningCamera.current = false;
    rotXRef.current = Math.min(Math.PI / 2.1, rotXRef.current + 0.15); 
    setRotX(rotXRef.current); 
  };
  const rotateDown = () => { 
    isTransitioningCamera.current = false;
    rotXRef.current = Math.max(-Math.PI / 2.1, rotXRef.current - 0.15); 
    setRotX(rotXRef.current); 
  };
  const zoomIn = () => setZoom((z) => Math.min(2.4, z + 0.15));
  const zoomOut = () => setZoom((z) => Math.max(0.4, z - 0.15));

  const resetCamera = () => {
    applyPreset('iso');
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
    } else {
      setIsFullscreen(false);
    }
  };

  // Listen for ESC to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const handleTakeScreenshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `Caspian_DigitalTwin_OD${config.diameter || 110}mm_PN${config.pressureRating || 10}_${viewMode}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Environment Lighting Profiles with Temperature Warming Effect
  const getLightingParams = () => {
    const isHot = (config.temperature || 20) > 40;

    if (lightingEnv === 'underground') {
      return {
        bg: '#080E18',
        ambient: isHot ? 'rgba(30, 20, 25, 0.95)' : 'rgba(15, 23, 42, 0.95)',
        specularColor: isHot ? { r: 251, g: 146, b: 60 } : { r: 56, g: 189, b: 248 },
        shadowColor: 'rgba(2, 6, 23, 0.85)',
        earthBounce: true
      };
    } else if (lightingEnv === 'outdoor') {
      return {
        bg: '#080E18',
        ambient: 'rgba(20, 30, 48, 0.9)',
        specularColor: isHot ? { r: 245, g: 158, b: 11 } : { r: 251, g: 191, b: 36 },
        shadowColor: 'rgba(10, 15, 30, 0.8)',
        earthBounce: false
      };
    } else {
      return {
        bg: '#080E18',
        ambient: 'rgba(18, 28, 45, 0.9)',
        specularColor: isHot ? { r: 249, g: 115, b: 22 } : { r: 226, g: 232, b: 240 },
        shadowColor: 'rgba(5, 10, 20, 0.85)',
        earthBounce: false
      };
    }
  };

  // Fluid visual properties
  const getFluidStyle = () => {
    const app = (config.application || '').toLowerCase();
    if (app.includes('chem') || app.includes('acid') || app.includes('industrial')) {
      return {
        color: 'rgba(245, 158, 11, 0.75)',
        particleColor: '#fef08a',
        glow: '#f59e0b',
        type: lang === 'fa' ? 'سیالات صنعتی و شیمیایی' : 'Industrial Chemical Fluid'
      };
    } else if (app.includes('gas') || app.includes('fuel')) {
      return {
        color: 'rgba(241, 245, 249, 0.7)',
        particleColor: '#ffffff',
        glow: '#38bdf8',
        type: lang === 'fa' ? 'گاز طبیعی فشرده' : 'Natural Gas Stream'
      };
    } else if (app.includes('sewage') || app.includes('waste') || app.includes('drain')) {
      return {
        color: 'rgba(16, 185, 129, 0.7)',
        particleColor: '#6ee7b7',
        glow: '#10b981',
        type: lang === 'fa' ? 'فاضلاب و پساب صنعتی' : 'Wastewater Discharge'
      };
    } else {
      return {
        color: 'rgba(56, 189, 248, 0.75)',
        particleColor: '#bae6fd',
        glow: '#38bdf8',
        type: lang === 'fa' ? 'آب شرب بهداشتی (DVGW)' : 'Potable Water (DVGW Compliant)'
      };
    }
  };

  // Main Render Loop with Smooth Geometry & Metric Morphing (500ms lerp)
  useEffect(() => {
    let animId: number;

    const renderFrame = () => {
      animTimeRef.current += 0.04;
      const t = animTimeRef.current;

      // Smooth camera preset interpolation
      if (isTransitioningCamera.current) {
        const dX = targetRotXRef.current - rotXRef.current;
        const dY = targetRotYRef.current - rotYRef.current;
        const dZ = targetZoomRef.current - zoom;

        rotXRef.current += dX * 0.12;
        rotYRef.current += dY * 0.12;
        setRotX(rotXRef.current);
        setRotY(rotYRef.current);

        if (Math.abs(dZ) > 0.01) {
          setZoom((z) => z + dZ * 0.12);
        }

        if (Math.abs(dX) < 0.002 && Math.abs(dY) < 0.002 && Math.abs(dZ) < 0.01) {
          rotXRef.current = targetRotXRef.current;
          rotYRef.current = targetRotYRef.current;
          setRotX(rotXRef.current);
          setRotY(rotYRef.current);
          isTransitioningCamera.current = false;
        }
      }

      // Idle camera orbit (~3° over 16s) if enabled
      if (autoRotate && !isDragging && !isTransitioningCamera.current) {
        rotYRef.current += 0.0004;
        setRotY(rotYRef.current);
      }

      // Smooth Geometry Lerping (500ms continuous morphing)
      const targetOD = config.diameter || 110;
      const targetPN = config.pressureRating || 10;
      const targetMatStr = (config.material || 'pe100').toLowerCase();
      const targetAppStr = (config.application || '').toLowerCase();
      const targetTemp = config.temperature || 20;

      // Compute Target SDR per DIN 8074
      let targetSdr = 11;
      if (targetMatStr === 'pe100') {
        if (targetPN <= 6) targetSdr = 26;
        else if (targetPN <= 10) targetSdr = 17;
        else if (targetPN <= 16) targetSdr = 11;
        else if (targetPN <= 20) targetSdr = 9;
        else targetSdr = 7.4;
      } else {
        if (targetPN <= 6) targetSdr = 21;
        else if (targetPN <= 10) targetSdr = 13.6;
        else if (targetPN <= 16) targetSdr = 9;
        else targetSdr = 7.4;
      }

      const targetThickness = config.thickness || (targetOD / targetSdr);
      const targetLen = config.length || 6;
      const targetMatBlend = targetMatStr === 'pe100' ? 1 : targetMatStr === 'pe80' ? 0.8 : 0.5;

      // Lerp Geometry
      currentGeom.current.od += (targetOD - currentGeom.current.od) * 0.08;
      currentGeom.current.thickness += (targetThickness - currentGeom.current.thickness) * 0.08;
      currentGeom.current.pn += (targetPN - currentGeom.current.pn) * 0.08;
      currentGeom.current.len += (targetLen - currentGeom.current.len) * 0.08;
      currentGeom.current.matBlend += (targetMatBlend - currentGeom.current.matBlend) * 0.08;
      currentGeom.current.temp += (targetTemp - currentGeom.current.temp) * 0.08;

      // Calculate Target Live Engineering Metrics
      const curOD = currentGeom.current.od;
      const curThick = currentGeom.current.thickness;
      const curPN = currentGeom.current.pn;
      const curMatBlend = currentGeom.current.matBlend;
      const innerDiam = Math.max(1, curOD - 2 * curThick);

      // Linear Weight kg/m
      const targetWeight = Math.PI * ((curOD - curThick) * curThick) / 1000 * 0.955;

      // Safety Factor
      let targetSF = 1.25;
      if (targetAppStr.includes('chem') || targetAppStr.includes('acid') || targetAppStr.includes('gas') || targetAppStr.includes('mining')) {
        targetSF = 1.50;
      }

      // Hydraulic Flow L/s (v = 1.5 m/s)
      const areaM2 = (Math.PI * Math.pow(innerDiam / 1000, 2)) / 4;
      const targetFlow = areaM2 * 1.5 * 1000;

      // Min Bend Radius m
      const targetBendRadius = (20 * curOD) / 1000;

      // Temperature Derating Factor fT
      let targetDerating = 1.0;
      if (targetTemp > 50) targetDerating = 0.63;
      else if (targetTemp > 40) targetDerating = 0.74;
      else if (targetTemp > 30) targetDerating = 0.84;
      else if (targetTemp > 20) targetDerating = 0.91;

      // Hoop Stress MPa
      const targetHoopStress = (curPN * (curOD - curThick)) / (20 * Math.max(0.5, curThick));

      // Lerp Metrics
      const am = animMetricsRef.current;
      am.weight += (targetWeight - am.weight) * 0.1;
      am.sf += (targetSF - am.sf) * 0.1;
      am.flow += (targetFlow - am.flow) * 0.1;
      am.bendRadius += (targetBendRadius - am.bendRadius) * 0.1;
      am.sdr += (targetSdr - am.sdr) * 0.1;
      am.hoopStress += (targetHoopStress - am.hoopStress) * 0.1;
      am.derating += (targetDerating - am.derating) * 0.1;

      // Update React State for UI Display Counters (throttled to ~150ms)
      const now = Date.now();
      if (now - lastMetricsUpdateRef.current > 150) {
        lastMetricsUpdateRef.current = now;
        setDisplayMetrics({
          weight: am.weight,
          sf: am.sf,
          flow: am.flow,
          bendRadius: am.bendRadius,
          sdr: am.sdr,
          hoopStress: am.hoopStress,
          derating: am.derating
        });
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(renderFrame);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animId = requestAnimationFrame(renderFrame);
        return;
      }

      // Phase 27 Cinematic Interpolations
      const light = getLightingParams();
      if (isCinematicScanning) {
        cinematicZoomRef.current += (0.28 - cinematicZoomRef.current) * 0.08;
        darkLightingRef.current += (0.75 - darkLightingRef.current) * 0.08;
        rotYRef.current += 0.0018; // Smooth 15° camera rotation across scan
      } else {
        cinematicZoomRef.current += (0 - cinematicZoomRef.current) * 0.08;
        darkLightingRef.current += (0 - darkLightingRef.current) * 0.08;
      }

      // 1. CLEAR VIEWPORT CANVAS WITH PROFESSIONAL DARK ENGINEERING SURFACE
      const darkFactor = darkLightingRef.current;
      const bgR = Math.round(8 * (1 - darkFactor * 0.7));
      const bgG = Math.round(14 * (1 - darkFactor * 0.7));
      const bgB = Math.round(24 * (1 - darkFactor * 0.7));
      ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. BLUEPRINT SUB-GRID OVERLAY (Clean CAD Grid)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.035)';
      ctx.lineWidth = 1;
      const gridSize = 28;

      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // 3. PRECISION CORNER RETICLES
      const pad = 12;
      const retLen = 14;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1;

      ctx.beginPath(); ctx.moveTo(pad, pad + retLen); ctx.lineTo(pad, pad); ctx.lineTo(pad + retLen, pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(canvas.width - pad - retLen, pad); ctx.lineTo(canvas.width - pad, pad); ctx.lineTo(canvas.width - pad, pad + retLen); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, canvas.height - pad - retLen); ctx.lineTo(pad, canvas.height - pad); ctx.lineTo(pad + retLen, canvas.height - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(canvas.width - pad - retLen, canvas.height - pad); ctx.lineTo(canvas.width - pad, canvas.height - pad); ctx.lineTo(canvas.width - pad, canvas.height - pad - retLen); ctx.stroke();

      const cx = canvas.width / 2 + pan.x;
      const cy = canvas.height / 2 + pan.y;

      // 4. COORDINATE AXIS TRIAD (Clean Isometric Origin)
      const axisLen = 20;
      const origX = pad + 18;
      const origY = canvas.height - pad - 42;

      ctx.strokeStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX + axisLen, origY); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.font = '8px JetBrains Mono, monospace'; ctx.fillText('X', origX + axisLen + 3, origY + 3);

      ctx.strokeStyle = '#10b981';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX, origY - axisLen); ctx.stroke();
      ctx.fillStyle = '#10b981'; ctx.fillText('Y', origX - 2, origY - axisLen - 3);

      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX - 10, origY + 10); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillText('Z', origX - 16, origY + 16);

      // -----------------------------------------------------------------
      // EMPTY STATE: BLUEPRINT WIREFRAME
      // -----------------------------------------------------------------
      if (isEmptyState) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        const bpWidth = Math.min(canvas.width * 0.55, 360);
        const bpH = 70;
        const bpX = cx - bpWidth / 2;
        const bpY = cy - bpH / 2;

        ctx.strokeRect(bpX, bpY, bpWidth, bpH);
        
        ctx.beginPath();
        ctx.moveTo(bpX, bpY + 12); ctx.lineTo(bpX + bpWidth, bpY + 12);
        ctx.moveTo(bpX, bpY + bpH - 12); ctx.lineTo(bpX + bpWidth, bpY + bpH - 12);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          lang === 'fa' ? '◄ پیش‌نویس مهندسی - در انتظار انتخاب مشخصات ►' : '◄ BLUEPRINT DRAFT - AWAITING CONFIGURATION ►',
          cx,
          cy + 4
        );
        ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.font = '9px JetBrains Mono, monospace';
        ctx.fillText(
          lang === 'fa' ? 'اولین پارامتر را برای فعال‌سازی Digital Twin انتخاب کنید' : 'Select parameters to initialize Digital Twin',
          cx,
          cy + 22
        );
        ctx.textAlign = 'left';

        animId = requestAnimationFrame(renderFrame);
        return;
      }

      // -----------------------------------------------------------------
      // CONFIGURED STATE: RENDER DYNAMIC 3D DIGITAL TWIN PIPE
      // -----------------------------------------------------------------
      const curLen = currentGeom.current.len;
      const sdrRatioVal = (curOD / curThick).toFixed(1);

      // Model Scale Factor (Calculated for comfortable framing)
      const isMobile = canvas.width < 640;
      const isTablet = canvas.width >= 640 && canvas.width < 1024;
      const baseScale = isMobile ? 1.30 : isTablet ? 1.65 : 1.95;
      const effectiveZoom = zoom * baseScale;

      const normDiameter = Math.max(0.15, Math.min(1.0, curOD / 1200));
      const baseRadiusOut = (32 + normDiameter * 56) * effectiveZoom;
      const normThickness = Math.max(0.08, Math.min(0.42, curThick / curOD));
      const vizThickness = Math.max(3.5, baseRadiusOut * normThickness * 1.8);
      const baseRadiusIn = Math.max(6, baseRadiusOut - vizThickness);
      
      const normLength = Math.max(0.2, Math.min(1.0, curLen / 12));
      const cPipeLength = (135 + normLength * 135) * effectiveZoom;

      const cosX = Math.cos(rotXRef.current);
      const sinX = Math.sin(rotXRef.current);
      const cosY = Math.cos(rotYRef.current);
      const sinY = Math.sin(rotYRef.current);

      const project3D = (x: number, y: number, z: number) => {
        const rYx = x * cosY - z * sinY;
        const rYz = x * sinY + z * cosY;
        const rXx = rYx;
        const rXy = y * cosX - rYz * sinX;
        const rXz = y * sinX + rYz * cosX;

        return {
          x: cx + rXx,
          y: cy + rXy,
          depth: rXz,
        };
      };

      const numDiscs = 22;
      const numPointsPerDisc = 30;
      const discs: any[] = [];

      for (let d = 0; d <= numDiscs; d++) {
        const zVal = -cPipeLength / 2 + (cPipeLength * d) / numDiscs;
        const outerPoints: any[] = [];
        const innerPoints: any[] = [];

        for (let p = 0; p < numPointsPerDisc; p++) {
          const theta = (p * 2 * Math.PI) / numPointsPerDisc;
          const ox = baseRadiusOut * Math.cos(theta);
          const oy = baseRadiusOut * Math.sin(theta);
          const ix = baseRadiusIn * Math.cos(theta);
          const iy = baseRadiusIn * Math.sin(theta);

          outerPoints.push(project3D(ox, oy, zVal));
          innerPoints.push(project3D(ix, iy, zVal));
        }

        discs.push({
          zVal,
          outer: outerPoints,
          inner: innerPoints,
          center: project3D(0, 0, zVal),
        });
      }

      const isYPositive = rotYRef.current >= 0;
      const loopStart = isYPositive ? 0 : numDiscs - 1;
      const step = isYPositive ? 1 : -1;

      const getFEAColor = (ratioNorm: number) => {
        const clamped = Math.max(0, Math.min(1, ratioNorm));
        if (clamped < 0.25) {
          const k = clamped / 0.25;
          return `rgb(0, ${Math.floor(120 + 130 * k)}, ${Math.floor(220 + 35 * k)})`;
        } else if (clamped < 0.5) {
          const k = (clamped - 0.25) / 0.25;
          return `rgb(${Math.floor(16 * k)}, ${Math.floor(230 - 30 * k)}, ${Math.floor(255 - 150 * k)})`;
        } else if (clamped < 0.75) {
          const k = (clamped - 0.5) / 0.25;
          return `rgb(${Math.floor(16 + 230 * k)}, ${Math.floor(200 - 50 * k)}, 0)`;
        } else {
          const k = (clamped - 0.75) / 0.25;
          return `rgb(${Math.floor(246 + 9 * k)}, ${Math.floor(150 - 110 * k)}, 0)`;
        }
      };

      const sdrNum = parseFloat(sdrRatioVal) || 11;
      const stressFactor = Math.min(1.0, Math.max(0.1, (curPN / 16) * (11 / sdrNum)));

      // Render Cylindrical Mesh Segments
      for (let d = loopStart; isYPositive ? d < numDiscs : d > 0; d += step) {
        const dCurrent = d;
        const dNext = d + step;

        for (let p = 0; p < numPointsPerDisc; p++) {
          const pNext = (p + 1) % numPointsPerDisc;

          if (viewMode === 'cross-section' && p < numPointsPerDisc / 2) {
            continue;
          }

          const pt1 = discs[dCurrent].outer[p];
          const pt2 = discs[dCurrent].outer[pNext];
          const pt3 = discs[dNext].outer[pNext];
          const pt4 = discs[dNext].outer[p];

          const ux = pt2.x - pt1.x;
          const uy = pt2.y - pt1.y;
          const vx = pt4.x - pt1.x;
          const vy = pt4.y - pt1.y;
          const crossZ = ux * vy - uy * vx;

          if (crossZ > 0 || viewMode === 'internal' || viewMode === 'flow') {
            ctx.beginPath();
            ctx.moveTo(pt1.x, pt1.y);
            ctx.lineTo(pt2.x, pt2.y);
            ctx.lineTo(pt3.x, pt3.y);
            ctx.lineTo(pt4.x, pt4.y);
            ctx.closePath();

            if (viewMode === 'stress') {
              const segRatio = (p / numPointsPerDisc) * 0.35 + stressFactor * 0.65;
              ctx.fillStyle = getFEAColor(segRatio);
              ctx.strokeStyle = 'rgba(8, 14, 24, 0.4)';
              ctx.lineWidth = 0.5;
              ctx.fill();
              ctx.stroke();
            } else if (viewMode === 'internal' || viewMode === 'flow') {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
              ctx.lineWidth = 0.5;
              ctx.fill();
              ctx.stroke();
            } else {
              const lightAngle = (p / numPointsPerDisc) * 2 * Math.PI - 1.2;
              const lightReflect = Math.abs(Math.cos(lightAngle));

              let baseR = 12, baseG = 19, baseB = 30;
              if (curMatBlend < 0.9 && curMatBlend >= 0.7) {
                baseR = 28; baseG = 40; baseB = 56;
              } else if (curMatBlend < 0.7) {
                baseR = 60; baseG = 75; baseB = 95;
              }

              const specR = light.specularColor.r;
              const specG = light.specularColor.g;
              const specB = light.specularColor.b;

              let fillOpacity = 1.0;
              let isWireframeOnly = false;
              let specIntensity = 0.38;

              if (isCinematicScanning) {
                if (scanProgress < 20) {
                  isWireframeOnly = true;
                } else if (scanProgress < 50) {
                  fillOpacity = (scanProgress - 20) / 30;
                  specIntensity = 0.1;
                } else if (scanProgress < 75) {
                  specIntensity = 0.25;
                } else {
                  specIntensity = 0.6;
                }
              }

              let studioBoost = 0;
              if (isCinematicScanning && scanProgress >= 45 && scanProgress <= 95) {
                const sweepNorm = (scanProgress - 45) / 50;
                const sweepZ = -cPipeLength / 2 + cPipeLength * sweepNorm;
                const distToSweep = Math.abs(discs[dCurrent].zVal - sweepZ);
                const sweepRange = cPipeLength * 0.14;
                if (distToSweep < sweepRange) {
                  studioBoost = Math.pow(1 - distToSweep / sweepRange, 2) * 180;
                }
              }

              // Active Highlight Effect if Length is active
              if (activeDimension === 'length') {
                studioBoost += 15;
              }

              if (isWireframeOnly) {
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
              } else {
                const finalR = Math.min(255, Math.floor(baseR * (0.6 + lightReflect * 0.4) + specR * Math.pow(lightReflect, 8) * specIntensity + studioBoost));
                const finalG = Math.min(255, Math.floor(baseG * (0.6 + lightReflect * 0.4) + specG * Math.pow(lightReflect, 8) * specIntensity + studioBoost));
                const finalB = Math.min(255, Math.floor(baseB * (0.6 + lightReflect * 0.4) + specB * Math.pow(lightReflect, 8) * specIntensity + studioBoost));

                ctx.fillStyle = `rgba(${finalR}, ${finalG}, ${finalB}, ${fillOpacity})`;
                ctx.strokeStyle = `rgba(2, 6, 23, ${fillOpacity * 0.9})`;
                ctx.lineWidth = 0.5;
                ctx.fill();
                ctx.stroke();
              }
            }
          }

          if (viewMode === 'internal' || viewMode === 'flow') {
            const ipt1 = discs[dCurrent].inner[p];
            const ipt2 = discs[dCurrent].inner[pNext];
            const ipt3 = discs[dNext].inner[pNext];
            const ipt4 = discs[dNext].inner[p];

            ctx.beginPath();
            ctx.moveTo(ipt1.x, ipt1.y);
            ctx.lineTo(ipt2.x, ipt2.y);
            ctx.lineTo(ipt3.x, ipt3.y);
            ctx.lineTo(ipt4.x, ipt4.y);
            ctx.closePath();

            const fluidStyle = getFluidStyle();
            ctx.fillStyle = fluidStyle.color;
            ctx.strokeStyle = 'rgba(255, 122, 26, 0.3)';
            ctx.lineWidth = 0.4;
            ctx.fill();
            ctx.stroke();
          }
        }

        if (viewMode === 'cross-section') {
          ctx.fillStyle = '#DC2626';
          ctx.strokeStyle = '#991B1B';
          ctx.lineWidth = 1;

          const oA = discs[dCurrent].outer[0];
          const iA = discs[dCurrent].inner[0];
          const iB = discs[dNext].inner[0];
          const oB = discs[dNext].outer[0];

          ctx.beginPath(); ctx.moveTo(oA.x, oA.y); ctx.lineTo(iA.x, iA.y); ctx.lineTo(iB.x, iB.y); ctx.lineTo(oB.x, oB.y); ctx.closePath();
          ctx.fill(); ctx.stroke();

          const cutIdx = Math.floor(numPointsPerDisc / 2);
          const oC = discs[dCurrent].outer[cutIdx];
          const iC = discs[dCurrent].inner[cutIdx];
          const iD = discs[dNext].inner[cutIdx];
          const oD = discs[dNext].outer[cutIdx];

          ctx.beginPath(); ctx.moveTo(oC.x, oC.y); ctx.lineTo(iC.x, iC.y); ctx.lineTo(iD.x, iD.y); ctx.lineTo(oD.x, oD.y); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }

      // Fluid Flow Particle Movement
      if (viewMode === 'flow') {
        const fluidStyle = getFluidStyle();
        const numParticles = 28;
        const speedFactor = 1.6 / Math.sqrt(curOD / 110);

        ctx.fillStyle = fluidStyle.particleColor;
        ctx.shadowColor = fluidStyle.glow;
        ctx.shadowBlur = 8;

        for (let i = 0; i < numParticles; i++) {
          const offset = (i / numParticles + t * 0.12 * speedFactor) % 1.0;
          const dIdx = Math.floor(offset * numDiscs) % numDiscs;
          const discCenter = discs[dIdx].center;

          const particleAngle = (i * 137.5 * Math.PI) / 180;
          const particleR = (baseRadiusIn * 0.55) * Math.sin(i + t);
          const pX = discCenter.x + particleR * Math.cos(particleAngle);
          const pY = discCenter.y + particleR * Math.sin(particleAngle);

          ctx.beginPath();
          ctx.arc(pX, pY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      // Front Disc Rim
      const frontIdx = rotYRef.current >= 0 ? numDiscs : 0;
      const frontDisc = discs[frontIdx];

      ctx.fillStyle = viewMode === 'stress' ? getFEAColor(stressFactor) : curMatBlend >= 0.9 ? '#0a0f18' : '#1c2836';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1;

      const drawEndRim = (outerPts: any[], innerPts: any[]) => {
        ctx.beginPath();
        const count = outerPts.length;
        const startP = viewMode === 'cross-section' ? Math.floor(count / 2) : 0;

        for (let i = startP; i < count; i++) {
          const pt = outerPts[i];
          if (i === startP) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }

        if (viewMode === 'cross-section') {
          ctx.lineTo(innerPts[count - 1].x, innerPts[count - 1].y);
          for (let i = count - 1; i >= startP; i--) {
            ctx.lineTo(innerPts[i].x, innerPts[i].y);
          }
          ctx.lineTo(outerPts[startP].x, outerPts[startP].y);
        } else {
          ctx.closePath();
          for (let i = count - 1; i >= 0; i--) {
            const pt = innerPts[i];
            if (i === count - 1) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
        }

        ctx.closePath();
        ctx.fill('evenodd');
        ctx.stroke();
      };

      drawEndRim(frontDisc.outer, frontDisc.inner);

      // Inner Rim Ring
      ctx.strokeStyle = activeDimension === 'id' ? '#10B981' : '#38bdf8';
      ctx.lineWidth = activeDimension === 'id' ? 2.5 : 1.8;
      ctx.beginPath();
      const rimStartP = viewMode === 'cross-section' ? Math.floor(frontDisc.inner.length / 2) : 0;
      for (let i = rimStartP; i < frontDisc.inner.length; i++) {
        const pt = frontDisc.inner[i];
        if (i === rimStartP) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Outer Rim Ring (Highlight if OD active)
      if (activeDimension === 'od') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < frontDisc.outer.length; i++) {
          const pt = frontDisc.outer[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // -----------------------------------------------------------------
      // CAD CALLOUTS & DIMENSION OVERLAYS (Controlled by showAnnotations)
      // -----------------------------------------------------------------
      if (showAnnotations) {
        ctx.font = '10px JetBrains Mono, monospace';

        // Callout 1: Outer Diameter (OD)
        const isODActive = activeDimension === 'od';
        const odPoint = frontDisc.outer[Math.floor(numPointsPerDisc * 0.75)];
        const lOffX1 = isMobile ? 22 : 42;
        const lOffY1 = isMobile ? -18 : -32;
        const lineEndX1 = odPoint.x + lOffX1 + (isMobile ? 32 : 55);

        ctx.strokeStyle = isODActive ? '#38bdf8' : 'rgba(56, 189, 248, 0.85)';
        ctx.fillStyle = isODActive ? '#38bdf8' : 'rgba(56, 189, 248, 0.95)';
        ctx.lineWidth = isODActive ? 2 : 1;

        ctx.beginPath(); ctx.arc(odPoint.x, odPoint.y, isODActive ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(odPoint.x, odPoint.y); ctx.lineTo(odPoint.x + lOffX1, odPoint.y + lOffY1); ctx.lineTo(lineEndX1, odPoint.y + lOffY1); ctx.stroke();
        
        if (isODActive) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.15)';
          ctx.fillRect(odPoint.x + lOffX1 + 2, odPoint.y + lOffY1 - 14, 75, 16);
          ctx.fillStyle = '#38bdf8';
        }
        ctx.fillText(`OD: ${curOD.toFixed(0)}mm`, odPoint.x + lOffX1 + 4, odPoint.y + lOffY1 - 4);

        // Callout 2: Wall Thickness (e) & SDR
        const isThickActive = activeDimension === 'thickness';
        const thickPoint = frontDisc.inner[Math.floor(numPointsPerDisc * 0.75)];
        const lOffX2 = isMobile ? -22 : -42;
        const lOffY2 = isMobile ? -18 : -32;
        const lineEndX2 = thickPoint.x + lOffX2 - (isMobile ? 38 : 65);

        ctx.strokeStyle = isThickActive ? '#ff7a1a' : 'rgba(255, 122, 26, 0.85)';
        ctx.fillStyle = isThickActive ? '#ff7a1a' : 'rgba(255, 122, 26, 0.95)';
        ctx.lineWidth = isThickActive ? 2 : 1;

        ctx.beginPath(); ctx.arc(thickPoint.x, thickPoint.y, isThickActive ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(thickPoint.x, thickPoint.y); ctx.lineTo(thickPoint.x + lOffX2, thickPoint.y + lOffY2); ctx.lineTo(lineEndX2, thickPoint.y + lOffY2); ctx.stroke();
        
        if (isThickActive) {
          ctx.fillStyle = 'rgba(255, 122, 26, 0.15)';
          ctx.fillRect(lineEndX2, thickPoint.y + lOffY2 - 14, 90, 16);
          ctx.fillStyle = '#ff7a1a';
        }
        ctx.fillText(`e: ${curThick.toFixed(1)}mm (SDR${sdrRatioVal})`, lineEndX2 + 4, thickPoint.y + lOffY2 - 4);

        // Callout 3: Inner Diameter (ID)
        if (viewMode === 'cross-section' || viewMode === 'internal' || activeDimension === 'id') {
          const isIDActive = activeDimension === 'id';
          const idPoint = frontDisc.inner[Math.floor(numPointsPerDisc * 0.25)];
          const lOffX3 = isMobile ? 20 : 35;
          const lOffY3 = isMobile ? 18 : 30;
          const lineEndX3 = idPoint.x + lOffX3 + (isMobile ? 25 : 48);

          ctx.strokeStyle = isIDActive ? '#10b981' : 'rgba(16, 185, 129, 0.85)';
          ctx.fillStyle = isIDActive ? '#10b981' : 'rgba(16, 185, 129, 0.95)';
          ctx.lineWidth = isIDActive ? 2 : 1;

          ctx.beginPath(); ctx.arc(idPoint.x, idPoint.y, isIDActive ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(idPoint.x, idPoint.y); ctx.lineTo(idPoint.x + lOffX3, idPoint.y + lOffY3); ctx.lineTo(lineEndX3, idPoint.y + lOffY3); ctx.stroke();
          
          if (isIDActive) {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
            ctx.fillRect(idPoint.x + lOffX3 + 2, idPoint.y + lOffY3 - 14, 70, 16);
            ctx.fillStyle = '#10b981';
          }
          ctx.fillText(`ID: ${innerDiam.toFixed(1)}mm`, idPoint.x + lOffX3 + 4, idPoint.y + lOffY3 - 4);
        }

        // Callout 4: Pipe Length (L)
        const isLenActive = activeDimension === 'length';
        const lenStart = discs[0].center;
        const lenEnd = discs[numDiscs].center;
        const dimYOff = isMobile ? 24 : 38;

        ctx.strokeStyle = isLenActive ? '#38bdf8' : 'rgba(148, 163, 184, 0.6)';
        ctx.fillStyle = isLenActive ? '#38bdf8' : 'rgba(148, 163, 184, 0.85)';
        ctx.lineWidth = isLenActive ? 2 : 1;

        ctx.beginPath();
        ctx.moveTo(lenStart.x, lenStart.y + dimYOff);
        ctx.lineTo(lenEnd.x, lenEnd.y + dimYOff);
        ctx.moveTo(lenStart.x, lenStart.y + dimYOff - 4); ctx.lineTo(lenStart.x, lenStart.y + dimYOff + 4);
        ctx.moveTo(lenEnd.x, lenEnd.y + dimYOff - 4); ctx.lineTo(lenEnd.x, lenEnd.y + dimYOff + 4);
        ctx.stroke();

        const midLenX = (lenStart.x + lenEnd.x) / 2;
        ctx.fillText(`L = ${curLen.toFixed(0)}.00m`, midLenX - 22, (lenStart.y + lenEnd.y) / 2 + dimYOff + 13);
      }

      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => cancelAnimationFrame(animId);
  }, [config, zoom, pan, viewMode, autoRotate, isDragging, lightingEnv, lang, isEmptyState, showAnnotations, activeDimension]);

  // Handle Container Resizing
  useEffect(() => {
    let animFrame: number;
    const handleResize = () => {
      animFrame = requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const w = container.clientWidth;
        const h = container.clientHeight || 420;

        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      });
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(animFrame);
      observer.disconnect();
    };
  }, [isFullscreen]);

  const isFa = lang === 'fa';
  const isHot = (config.temperature || 20) > 40;
  const curOD = config.diameter || 110;
  const curPN = config.pressureRating || 10;
  const curMat = (config.material || 'pe100').toUpperCase();
  const curSDR = displayMetrics.sdr.toFixed(1);
  const curThick = config.thickness || (curOD / (displayMetrics.sdr || 11));
  const innerDiam = Math.max(1, curOD - 2 * curThick);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full bg-[#080E18] border border-[#1E293B] shadow-2xl rounded-2xl overflow-hidden select-none font-sans ${
        isFullscreen 
          ? 'fixed inset-0 z-50 rounded-none h-screen w-screen max-w-none max-h-none' 
          : 'h-full flex flex-col'
      } ${className}`}
    >
      {/* ------------------------------------------------------------------ */}
      {/* 1. TOP TECHNICAL CAD TOOLBAR STRIP                                 */}
      {/* ------------------------------------------------------------------ */}
      {!hideHeaderBar && (
        <div className="relative z-30 h-[46px] px-3 sm:px-4 border-b border-[#1E293B]/90 backdrop-blur-md bg-[#0A1220]/90 flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar">
          
          {/* Left: View Mode Tabs */}
          <div className="flex items-center gap-2">
            <div className="bg-[#0f172a] p-0.5 rounded-xl border border-slate-800 flex items-center gap-0.5 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => handleSetViewMode('3d')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === '3d'
                    ? 'bg-[#123F8A] text-white shadow-xs border border-[#38BDF8]/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={isFa ? 'نمای سه‌بعدی کامل' : '3D CAD Model View'}
              >
                <Box className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{isFa ? 'مدل ۳D' : '3D Model'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('cross-section')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'cross-section'
                    ? 'bg-[#123F8A] text-white shadow-xs border border-[#38BDF8]/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={isFa ? 'برش مقطع طولی و عرضی دیواره' : 'Section Cut View'}
              >
                <Scissors className="w-3.5 h-3.5 text-[#FF7A1A]" />
                <span>{isFa ? 'مقطع' : 'Section'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('stress')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'stress'
                    ? 'bg-[#123F8A] text-white shadow-xs border border-[#38BDF8]/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={isFa ? 'تحلیل المان محدود تنش هیدرواستاتیک' : 'FEA Stress Analysis'}
              >
                <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isFa ? 'تنش FEA' : 'FEA Stress'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('flow')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'flow'
                    ? 'bg-[#123F8A] text-white shadow-xs border border-[#38BDF8]/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={isFa ? 'دینامیک محاسباتی جریان سیال' : 'CFD Hydro Flow'}
              >
                <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>{isFa ? 'جریان CFD' : 'CFD Flow'}</span>
              </button>
            </div>

            {/* Camera Presets Selector */}
            <div className="hidden md:flex items-center bg-[#0f172a] p-0.5 rounded-xl border border-slate-800 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => applyPreset('iso')}
                className={`px-2 py-0.5 rounded-md transition font-semibold cursor-pointer ${
                  activePreset === 'iso' ? 'bg-slate-800 text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ISO
              </button>
              <button
                type="button"
                onClick={() => applyPreset('side')}
                className={`px-2 py-0.5 rounded-md transition font-semibold cursor-pointer ${
                  activePreset === 'side' ? 'bg-slate-800 text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isFa ? 'جانبی' : 'Side'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('front')}
                className={`px-2 py-0.5 rounded-md transition font-semibold cursor-pointer ${
                  activePreset === 'front' ? 'bg-slate-800 text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isFa ? 'روبرو' : 'Front'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('top')}
                className={`px-2 py-0.5 rounded-md transition font-semibold cursor-pointer ${
                  activePreset === 'top' ? 'bg-slate-800 text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isFa ? 'بالا' : 'Top'}
              </button>
            </div>
          </div>

          {/* Right: Technical Dimension Toggle & Verified Badge */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Dimension Toggle */}
            <button
              type="button"
              onClick={() => setShowAnnotations(!showAnnotations)}
              className={`h-7 px-2.5 rounded-lg border text-[10px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer ${
                showAnnotations
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={isFa ? 'نمایش / عدم نمایش ابعاد مهندسی' : 'Toggle Dimension Overlays'}
            >
              <Ruler className="w-3 h-3 text-sky-400" />
              <span className="hidden sm:inline">{showAnnotations ? (isFa ? 'ابعاد: روشن' : 'Dimensions: ON') : (isFa ? 'ابعاد: خاموش' : 'Dimensions: OFF')}</span>
            </button>

            {/* Validation Tag */}
            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-lg">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>DIN 8074 / ISO 4427</span>
            </div>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 2. SYNCHRONIZED LIVE ENGINEERING METRICS GAUGES                     */}
      {/* ------------------------------------------------------------------ */}
      {!hideGaugesBar && !isEmptyState && (
        <div className="relative z-20 bg-[#0c1626] border-b border-[#1E293B]/80 px-3 py-2 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
          {/* Gauge 1: Linear Weight */}
          <div className="bg-[#0f172a]/90 border border-slate-800/80 p-2 rounded-xl flex items-center gap-2 text-slate-200">
            <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
              <Scale className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-mono text-slate-400 block leading-none">{isFa ? 'وزن واحد طول' : 'Linear Weight'}</span>
              <span className="text-xs font-mono font-black text-sky-400 leading-tight block truncate mt-0.5">
                {displayMetrics.weight.toFixed(2)} <span className="text-[9px] font-normal text-slate-400">kg/m</span>
              </span>
            </div>
          </div>

          {/* Gauge 2: Safety Factor */}
          <div className="bg-[#0f172a]/90 border border-slate-800/80 p-2 rounded-xl flex items-center gap-2 text-slate-200">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-mono text-slate-400 block leading-none">{isFa ? 'ضریب ایمنی' : 'Safety Factor'}</span>
              <span className="text-xs font-mono font-black text-emerald-400 leading-tight block truncate mt-0.5">
                {displayMetrics.sf.toFixed(2)}x
              </span>
            </div>
          </div>

          {/* Gauge 3: Flow Capacity */}
          <div className="bg-[#0f172a]/90 border border-slate-800/80 p-2 rounded-xl flex items-center gap-2 text-slate-200">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
              <Droplets className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-mono text-slate-400 block leading-none">{isFa ? 'دبی هیدرولیکی' : 'Flow Capacity'}</span>
              <span className="text-xs font-mono font-black text-amber-400 leading-tight block truncate mt-0.5">
                {displayMetrics.flow.toFixed(1)} <span className="text-[9px] font-normal text-slate-400">L/s</span>
              </span>
            </div>
          </div>

          {/* Gauge 4: Min Bend Radius */}
          <div className="bg-[#0f172a]/90 border border-slate-800/80 p-2 rounded-xl flex items-center gap-2 text-slate-200">
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-mono text-slate-400 block leading-none">{isFa ? 'شعاع خم مجاز' : 'Min Bend Radius'}</span>
              <span className="text-xs font-mono font-black text-purple-400 leading-tight block truncate mt-0.5">
                {displayMetrics.bendRadius.toFixed(2)} <span className="text-[9px] font-normal text-slate-400">m</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 3. MAIN INTERACTIVE 3D CANVAS VIEWPORT                             */}
      {/* ------------------------------------------------------------------ */}
      <div className={`relative flex-1 w-full min-h-[300px] overflow-hidden bg-[#080E18] ${
        isCinematicScanning ? 'cursor-progress' : isPanMode ? 'cursor-move' : 'cursor-grab active:cursor-grabbing'
      }`}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="block w-full h-full"
          id="caspian-digital-twin-canvas"
        />

        {/* Floating Top-Left Model Information Badge */}
        <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 z-20 bg-[#09111E]/85 border border-slate-800/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[11px] font-mono font-black text-slate-200 uppercase tracking-wide">
              {curMat} OD {curOD}mm PN {curPN} Bar (SDR {curSDR})
            </span>
          </div>
        </div>

        {/* Interactive Dimension Selector Chips (Top Center / Secondary) */}
        {showAnnotations && !isEmptyState && (
          <div className="absolute top-12 left-3 rtl:left-auto rtl:right-3 z-20 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveDimension(activeDimension === 'od' ? null : 'od')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition border cursor-pointer ${
                activeDimension === 'od'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400 shadow-xs'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
              title={isFa ? 'تمرکز بر قطر خارجی' : 'Highlight Outer Diameter'}
            >
              OD: {curOD}mm
            </button>

            <button
              type="button"
              onClick={() => setActiveDimension(activeDimension === 'thickness' ? null : 'thickness')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition border cursor-pointer ${
                activeDimension === 'thickness'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-xs'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
              title={isFa ? 'تمرکز بر ضخامت دیواره و نسبت SDR' : 'Highlight Wall Thickness & SDR'}
            >
              e: {curThick.toFixed(1)}mm
            </button>

            <button
              type="button"
              onClick={() => setActiveDimension(activeDimension === 'id' ? null : 'id')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition border cursor-pointer ${
                activeDimension === 'id'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-xs'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
              title={isFa ? 'تمرکز بر قطر داخلی و گذر هیدرولیکی' : 'Highlight Inner Diameter'}
            >
              ID: {innerDiam.toFixed(1)}mm
            </button>

            <button
              type="button"
              onClick={() => setActiveDimension(activeDimension === 'length' ? null : 'length')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition border cursor-pointer ${
                activeDimension === 'length'
                  ? 'bg-purple-500/20 text-purple-300 border-purple-400 shadow-xs'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
              title={isFa ? 'تمرکز بر طول شاخه' : 'Highlight Length'}
            >
              L: {config.length || 6}m
            </button>
          </div>
        )}

        {/* FEA Stress Spectrum Bar Legend (Top-Right) */}
        {viewMode === 'stress' && !isEmptyState && (
          <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3 z-20 bg-[#0A1220]/90 border border-slate-800 backdrop-blur-md p-2.5 rounded-xl shadow-xl text-[9px] font-mono text-slate-300 space-y-1.5 w-48 pointer-events-none">
            <div className="flex justify-between text-slate-400 font-bold">
              <span>0 MPa (Safe)</span>
              <span className="text-red-400">16 MPa (Max)</span>
            </div>
            <div className="h-2 w-full rounded bg-gradient-to-r from-blue-600 via-emerald-400 via-amber-400 to-red-600 shadow-inner" />
            <div className="text-[8px] text-slate-400 text-center uppercase tracking-wider">
              {isFa ? 'توزیع تنش هیدرواستاتیک (ISO 4427)' : 'Hydrostatic Stress Distribution'}
            </div>
          </div>
        )}

        {/* CFD Flow Velocity & Regime Legend (Top-Right) */}
        {viewMode === 'flow' && !isEmptyState && (
          <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3 z-20 bg-[#0A1220]/90 border border-slate-800 backdrop-blur-md p-2.5 rounded-xl shadow-xl text-[9px] font-mono text-slate-300 space-y-1 w-48 pointer-events-none">
            <div className="flex items-center justify-between text-sky-400 font-bold">
              <span>Velocity (v):</span>
              <span>1.50 m/s</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Flow (Q):</span>
              <span className="text-white font-bold">{displayMetrics.flow.toFixed(1)} L/s</span>
            </div>
            <div className="text-[8px] text-emerald-400 pt-0.5 text-center font-bold">
              {isFa ? 'جریان آرام غیرآشفته (Sub-Critical)' : 'Sub-Critical Laminar / Core Flow'}
            </div>
          </div>
        )}

        {/* Dynamic Rotation & Zoom Readout (Bottom-Left) */}
        <div className="absolute bottom-3 left-3 rtl:left-auto rtl:right-3 z-20 bg-[#0A1220]/80 border border-slate-800/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] font-mono text-slate-400 pointer-events-none flex items-center gap-2">
          <span>RotX: {(rotX * 57.3).toFixed(0)}°</span>
          <span>RotY: {(rotY * 57.3).toFixed(0)}°</span>
          <span className="text-[#38BDF8]">Zoom: {(zoom * 100).toFixed(0)}%</span>
        </div>

        {/* COMPACT FLOATING CAMERA CONTROLS CLUSTER (Bottom-Right) */}
        <div className="absolute bottom-3 right-3 rtl:right-auto rtl:left-3 z-20 flex items-center gap-1 bg-[#0A1220]/90 backdrop-blur-md p-1 rounded-xl border border-slate-800 shadow-xl text-slate-300">
          
          {/* Rotate Preset Quick Buttons */}
          <button
            type="button"
            onClick={rotateLeft}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 text-xs font-bold cursor-pointer"
            title={isFa ? 'چرخش به چپ' : 'Rotate Left'}
          >
            ←
          </button>
          <button
            type="button"
            onClick={rotateRight}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 text-xs font-bold cursor-pointer"
            title={isFa ? 'چرخش به راست' : 'Rotate Right'}
          >
            →
          </button>

          {/* Idle Auto-Orbit Toggle */}
          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`w-7 h-7 flex items-center justify-center rounded-lg transition active:scale-95 cursor-pointer ${
              autoRotate ? 'bg-[#123F8A] text-[#38BDF8] border border-[#38BDF8]/40' : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
            title={isFa ? 'چرخش خودکار ملایم' : 'Toggle Auto-Orbit'}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '16s' }} />
          </button>

          {/* Pan Toggle */}
          <button
            type="button"
            onClick={() => setIsPanMode(!isPanMode)}
            className={`w-7 h-7 flex items-center justify-center rounded-lg transition active:scale-95 cursor-pointer ${
              isPanMode ? 'bg-[#123F8A] text-[#38BDF8] border border-[#38BDF8]/40' : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
            title={isFa ? 'حالت جابجایی (Pan)' : 'Toggle Pan Mode (or Shift+Drag)'}
          >
            <Move className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Out */}
          <button
            type="button"
            onClick={zoomOut}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 cursor-pointer"
            title={isFa ? 'کوچک‌نمایی' : 'Zoom Out'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={zoomIn}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 cursor-pointer"
            title={isFa ? 'بزرگ‌نمایی' : 'Zoom In'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          {/* Reset Camera View */}
          <button
            type="button"
            onClick={resetCamera}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 cursor-pointer"
            title={isFa ? 'بازنشانی زاویه پیش‌فرض' : 'Reset View (Isometric)'}
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
          </button>

          {/* Capture Screenshot */}
          <button
            type="button"
            onClick={handleTakeScreenshot}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-[#FF7A1A] rounded-lg transition active:scale-95 cursor-pointer"
            title={isFa ? 'ذخیره تصویر PNG مدل' : 'Export PNG Snapshot'}
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-7 h-7 flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded-lg transition active:scale-95 cursor-pointer"
            title={isFa ? 'حالت تمام صفحه' : 'Toggle Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-sky-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

        </div>

      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 4. LIVE ENGINEERING EQUATIONS BAR                                  */}
      {/* ------------------------------------------------------------------ */}
      {!hideEquationsBar && !isEmptyState && (
        <div className="relative z-20 bg-[#0A1220]/95 border-t border-[#1E293B] px-3.5 py-1.5 flex items-center justify-between gap-2 overflow-x-auto text-[10px] font-mono text-slate-300 no-scrollbar shrink-0">
          
          {/* Equation 1: SDR Formula */}
          <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/70 px-2 py-0.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 font-bold">SDR =</span>
            <span className="text-sky-400 font-extrabold">OD / e</span>
            <span className="text-slate-500">=</span>
            <span className="text-amber-400 font-bold">{displayMetrics.sdr.toFixed(1)}</span>
          </div>

          {/* Equation 2: Hoop Stress Formula */}
          <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/70 px-2 py-0.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 font-bold">σ =</span>
            <span className="text-sky-400 font-extrabold">P·(OD-e) / 2e</span>
            <span className="text-slate-500">=</span>
            <span className="text-emerald-400 font-bold">{displayMetrics.hoopStress.toFixed(1)} MPa</span>
          </div>

          {/* Equation 3: Hydraulic Flow Formula */}
          <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/70 px-2 py-0.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 font-bold">Q =</span>
            <span className="text-sky-400 font-extrabold">v · A</span>
            <span className="text-slate-500">=</span>
            <span className="text-amber-400 font-bold">{displayMetrics.flow.toFixed(1)} L/s</span>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 5. LIVE SENIOR PIPELINE ENGINEER REVIEW INSIGHT                    */}
      {/* ------------------------------------------------------------------ */}
      {!isEmptyState && (() => {
        const exp = getSeniorEngineerExplanation(config, displayMetrics, lastChanged, lang);
        return (
          <div className="relative z-20 bg-[#060B14] border-t border-[#1E293B] px-3.5 py-2 flex items-start gap-2.5 shrink-0">
            <div className="p-1 rounded bg-[#FF7A1A]/10 text-[#FF7A1A] shrink-0 mt-0.5 border border-[#FF7A1A]/30">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#FF7A1A]" />
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[#38BDF8]">{isFa ? 'تحلیل مهندس ارشد خط لوله' : 'Senior Pipeline Engineer Review'}</span>
                  <RecommendationConfidenceTag level="high" lang={isFa ? 'fa' : 'en'} />
                </div>
                <span className="text-[9px] text-[#16B26A] bg-[#16B26A]/10 border border-[#16B26A]/30 px-1.5 py-0.2 rounded font-mono font-bold">
                  DIN 8074 / ISO 4427
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={exp.key}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="space-y-0.5"
                >
                  {exp.lines.map((line, idx) => (
                    <div key={`pipe-exp-line-${idx}`} className="flex items-start gap-1.5 text-[11px] sm:text-xs font-medium leading-tight text-slate-200">
                      <span className="text-[#FF7A1A] font-mono font-black text-[10px] shrink-0 mt-0.5">•</span>
                      <span>{line}</span>
                    </div>
                  ))}
                  <EngineeringSourceRef 
                    source={isFa ? 'بر اساس فرضیات هیدرواستاتیک درازمدت ISO 4427' : 'According to ISO 4427 long-term hydrostatic design assumptions.'} 
                    lang={isFa ? 'fa' : 'en'} 
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
