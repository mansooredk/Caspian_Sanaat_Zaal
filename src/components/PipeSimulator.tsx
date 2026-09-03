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
  onFullscreenChange?: (isFullscreen: boolean) => void;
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
  onViewModeChange,
  onFullscreenChange
}: PipeSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Camera angles and viewport state
  const [displayRotY, setDisplayRotY] = useState<number>(0.62);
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
  const touchDistStartRef = useRef<number>(0);
  const zoomStartRef = useRef<number>(1.0);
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
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      isTransitioningCamera.current = false;
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchDistStartRef.current = dist;
      zoomStartRef.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (isCinematicScanning) return;
    if (e.touches.length === 1 && isDragging) {
      const dx = e.touches[0].clientX - dragStart.current.x;
      const dy = e.touches[0].clientY - dragStart.current.y;

      if (isPanMode) {
        setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
      } else {
        rotYRef.current += dx * 0.007;
        rotXRef.current = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, rotXRef.current + dy * 0.007));
        targetRotXRef.current = rotXRef.current;
        targetRotYRef.current = rotYRef.current;
      }
      dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2 && touchDistStartRef.current > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / touchDistStartRef.current;
      const newZoom = Math.min(2.4, Math.max(0.4, zoomStartRef.current * ratio));
      setZoom(newZoom);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchDistStartRef.current = 0;
  };

  // Camera Controls
  const rotateLeft = () => { 
    isTransitioningCamera.current = false;
    rotYRef.current -= 0.2; 
    setDisplayRotY(rotYRef.current);
  };
  const rotateRight = () => { 
    isTransitioningCamera.current = false;
    rotYRef.current += 0.2; 
    setDisplayRotY(rotYRef.current);
  };
  const rotateUp = () => { 
    isTransitioningCamera.current = false;
    rotXRef.current = Math.min(Math.PI / 2.1, rotXRef.current + 0.15); 
  };
  const rotateDown = () => { 
    isTransitioningCamera.current = false;
    rotXRef.current = Math.max(-Math.PI / 2.1, rotXRef.current - 0.15); 
  };
  const zoomIn = () => setZoom((z) => Math.min(2.4, z + 0.15));
  const zoomOut = () => setZoom((z) => Math.max(0.4, z - 0.15));

  const resetCamera = () => {
    applyPreset('iso');
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;

    if (!isFullscreen) {
      // 1. Attempt native browser Fullscreen API first (gold standard)
      try {
        if (container) {
          if (container.requestFullscreen) {
            await container.requestFullscreen();
          } else if ((container as any).webkitRequestFullscreen) {
            await (container as any).webkitRequestFullscreen();
          } else if ((container as any).mozRequestFullScreen) {
            await (container as any).mozRequestFullScreen();
          } else if ((container as any).msRequestFullscreen) {
            await (container as any).msRequestFullscreen();
          }
        }
      } catch (err) {
        // Fullscreen API blocked (e.g. sandbox iframe without allow-fullscreen)
        // Graceful fallback to fixed modal mode
        console.warn('Native Fullscreen API unavailable or blocked, activating viewport fallback:', err);
      }
      setIsFullscreen(true);
      onFullscreenChange?.(true);
    } else {
      // Exit fullscreen
      try {
        const fsDoc = document as any;
        const fsElement = fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement || fsDoc.mozFullScreenElement || fsDoc.msFullscreenElement;
        if (fsElement) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if (fsDoc.webkitExitFullscreen) {
            await fsDoc.webkitExitFullscreen();
          } else if (fsDoc.mozCancelFullScreen) {
            await fsDoc.mozCancelFullScreen();
          } else if (fsDoc.msExitFullscreen) {
            await fsDoc.msExitFullscreen();
          }
        }
      } catch (err) {
        console.warn('Native exitFullscreen error:', err);
      }
      setIsFullscreen(false);
      onFullscreenChange?.(false);
    }
  }, [isFullscreen, onFullscreenChange]);

  // Synchronize with native browser fullscreen changes (ESC, browser controls, F11)
  useEffect(() => {
    const handleFsChange = () => {
      const fsDoc = document as any;
      const fsElement = fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement || fsDoc.mozFullScreenElement || fsDoc.msFullscreenElement;
      const isCurrentElementFs = fsElement === containerRef.current;
      if (isCurrentElementFs) {
        setIsFullscreen(true);
        onFullscreenChange?.(true);
      } else if (!fsElement && isFullscreen) {
        setIsFullscreen(false);
        onFullscreenChange?.(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    document.addEventListener('mozfullscreenchange', handleFsChange);
    document.addEventListener('MSFullscreenChange', handleFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
      document.removeEventListener('mozfullscreenchange', handleFsChange);
      document.removeEventListener('MSFullscreenChange', handleFsChange);
    };
  }, [isFullscreen, onFullscreenChange]);

  // Listen for ESC key to cleanly exit both native and fallback fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, toggleFullscreen]);

  // Prevent background body scrolling while in fullscreen mode
  useEffect(() => {
    if (isFullscreen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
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

        if (Math.abs(dZ) > 0.01) {
          setZoom((z) => z + dZ * 0.12);
        }

        if (Math.abs(dX) < 0.002 && Math.abs(dY) < 0.002 && Math.abs(dZ) > 0.01) {
          rotXRef.current = targetRotXRef.current;
          rotYRef.current = targetRotYRef.current;
          isTransitioningCamera.current = false;
        }
      }

      // Idle camera orbit (~3° over 16s) if enabled
      if (autoRotate && !isDragging && !isTransitioningCamera.current) {
        rotYRef.current += 0.0004;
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
        setDisplayRotY(rotYRef.current);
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
      const axisLen = 18;
      const origX = pad + 14;
      const origY = canvas.height - pad - 24;

      ctx.strokeStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX + axisLen, origY); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.font = '8px JetBrains Mono, monospace'; ctx.fillText('X', origX + axisLen + 3, origY + 3);

      ctx.strokeStyle = '#10b981';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX, origY - axisLen); ctx.stroke();
      ctx.fillStyle = '#10b981'; ctx.fillText('Y', origX - 2, origY - axisLen - 3);

      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(origX, origY); ctx.lineTo(origX - 9, origY + 9); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillText('Z', origX - 15, origY + 15);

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

      // Model Scale Factor (Intelligently framed for 65–75% safe canvas coverage across all resolutions)
      const minDim = Math.min(canvas.width, canvas.height);
      const isMobile = minDim < 420 || canvas.width < 640;
      const isTablet = (minDim >= 420 && minDim < 680) || (canvas.width >= 640 && canvas.width < 1024);
      const viewportAspectFactor = Math.max(0.85, Math.min(2.1, minDim / 380));
      const baseScale = (isMobile ? 1.08 : isTablet ? 1.36 : 1.62) * viewportAspectFactor;
      const effectiveZoom = zoom * baseScale;

      const normDiameter = Math.max(0.15, Math.min(1.0, curOD / 1200));
      const baseRadiusOut = (26 + normDiameter * 42) * effectiveZoom;
      const normThickness = Math.max(0.08, Math.min(0.42, curThick / curOD));
      const vizThickness = Math.max(3.5, baseRadiusOut * normThickness * 1.8);
      const baseRadiusIn = Math.max(6, baseRadiusOut - vizThickness);
      
      const normLength = Math.max(0.2, Math.min(1.0, curLen / 12));
      const cPipeLength = (112 + normLength * 96) * effectiveZoom;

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
          y: cy + rXy + (isMobile ? -6 : 0),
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
        ctx.font = isMobile ? '9px JetBrains Mono, monospace' : '10px JetBrains Mono, monospace';

        const frontCenter = frontDisc.center;

        // Callout 1: Outer Diameter (OD) - CAD Leader Line projecting outward
        const isODActive = activeDimension === 'od';
        const odIdx = Math.floor(numPointsPerDisc * 0.82);
        const odPoint = frontDisc.outer[odIdx];
        const odDx = odPoint.x - frontCenter.x;
        const odDy = odPoint.y - frontCenter.y;
        const odDist = Math.hypot(odDx, odDy) || 1;
        const odNx = odDx / odDist;
        const odNy = odDy / odDist;
        
        const odElbowX = odPoint.x + odNx * (isMobile ? 22 : 36);
        const odElbowY = odPoint.y + odNy * (isMobile ? 22 : 36);
        const odArmLen = isMobile ? 42 : 56;
        const odEndX = odElbowX + (odNx >= 0 ? odArmLen : -odArmLen);

        ctx.strokeStyle = isODActive ? '#38bdf8' : 'rgba(56, 189, 248, 0.75)';
        ctx.fillStyle = isODActive ? '#38bdf8' : 'rgba(56, 189, 248, 0.9)';
        ctx.lineWidth = isODActive ? 2 : 1;

        ctx.beginPath(); ctx.arc(odPoint.x, odPoint.y, isODActive ? 4 : 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(odPoint.x, odPoint.y); ctx.lineTo(odElbowX, odElbowY); ctx.lineTo(odEndX, odElbowY); ctx.stroke();
        
        const odTextX = odNx >= 0 ? odElbowX + 4 : odEndX + 4;
        ctx.fillText(`OD: ${curOD.toFixed(0)}mm`, odTextX, odElbowY - 4);

        // Callout 2: Wall Thickness (e) & SDR - Opposite Angle Leader Line
        const isThickActive = activeDimension === 'thickness';
        const thickIdx = Math.floor(numPointsPerDisc * 0.32);
        const thickPoint = frontDisc.inner[thickIdx];
        const thDx = thickPoint.x - frontCenter.x;
        const thDy = thickPoint.y - frontCenter.y;
        const thDist = Math.hypot(thDx, thDy) || 1;
        const thNx = thDx / thDist;
        const thNy = thDy / thDist;

        const thElbowX = thickPoint.x + thNx * (isMobile ? 22 : 36);
        const thElbowY = thickPoint.y + thNy * (isMobile ? 22 : 36);
        const thArmLen = isMobile ? 54 : 70;
        const thEndX = thElbowX + (thNx >= 0 ? thArmLen : -thArmLen);

        ctx.strokeStyle = isThickActive ? '#ff7a1a' : 'rgba(255, 122, 26, 0.75)';
        ctx.fillStyle = isThickActive ? '#ff7a1a' : 'rgba(255, 122, 26, 0.9)';
        ctx.lineWidth = isThickActive ? 2 : 1;

        ctx.beginPath(); ctx.arc(thickPoint.x, thickPoint.y, isThickActive ? 4 : 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(thickPoint.x, thickPoint.y); ctx.lineTo(thElbowX, thElbowY); ctx.lineTo(thEndX, thElbowY); ctx.stroke();
        
        const thTextX = thNx >= 0 ? thElbowX + 4 : thEndX + 4;
        ctx.fillText(`e: ${curThick.toFixed(1)}mm (SDR${sdrRatioVal})`, thTextX, thElbowY - 4);

        // Callout 3: Inner Diameter (ID) - In section/internal modes or when active
        if (viewMode === 'cross-section' || viewMode === 'internal' || activeDimension === 'id') {
          const isIDActive = activeDimension === 'id';
          const idIdx = Math.floor(numPointsPerDisc * 0.08);
          const idPoint = frontDisc.inner[idIdx];
          const idDx = idPoint.x - frontCenter.x;
          const idDy = idPoint.y - frontCenter.y;
          const idDist = Math.hypot(idDx, idDy) || 1;
          const idNx = idDx / idDist;
          const idNy = idDy / idDist;

          const idElbowX = idPoint.x + idNx * (isMobile ? 18 : 28);
          const idElbowY = idPoint.y + idNy * (isMobile ? 18 : 28);
          const idArmLen = isMobile ? 42 : 54;
          const idEndX = idElbowX + (idNx >= 0 ? idArmLen : -idArmLen);

          ctx.strokeStyle = isIDActive ? '#10b981' : 'rgba(16, 185, 129, 0.75)';
          ctx.fillStyle = isIDActive ? '#10b981' : 'rgba(16, 185, 129, 0.9)';
          ctx.lineWidth = isIDActive ? 2 : 1;

          ctx.beginPath(); ctx.arc(idPoint.x, idPoint.y, isIDActive ? 4 : 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(idPoint.x, idPoint.y); ctx.lineTo(idElbowX, idElbowY); ctx.lineTo(idEndX, idElbowY); ctx.stroke();
          
          const idTextX = idNx >= 0 ? idElbowX + 4 : idEndX + 4;
          ctx.fillText(`ID: ${innerDiam.toFixed(1)}mm`, idTextX, idElbowY - 4);
        }

        // Callout 4: Pipe Length (L) - Clean offset below the pipe axis
        const isLenActive = activeDimension === 'length';
        const lenStart = discs[0].center;
        const lenEnd = discs[numDiscs].center;
        const maxDiscRadius = baseRadiusOut;
        const dimYOff = maxDiscRadius + (isMobile ? 22 : 32);

        ctx.strokeStyle = isLenActive ? '#38bdf8' : 'rgba(148, 163, 184, 0.5)';
        ctx.fillStyle = isLenActive ? '#38bdf8' : 'rgba(148, 163, 184, 0.8)';
        ctx.lineWidth = isLenActive ? 2 : 1;

        ctx.beginPath();
        ctx.moveTo(lenStart.x, lenStart.y + dimYOff);
        ctx.lineTo(lenEnd.x, lenEnd.y + dimYOff);
        ctx.moveTo(lenStart.x, lenStart.y + dimYOff - 3); ctx.lineTo(lenStart.x, lenStart.y + dimYOff + 3);
        ctx.moveTo(lenEnd.x, lenEnd.y + dimYOff - 3); ctx.lineTo(lenEnd.x, lenEnd.y + dimYOff + 3);
        ctx.stroke();

        const midLenX = (lenStart.x + lenEnd.x) / 2;
        ctx.fillText(`L = ${curLen.toFixed(0)}.00m`, midLenX - 20, (lenStart.y + lenEnd.y) / 2 + dimYOff + 11);
      }

      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => cancelAnimationFrame(animId);
  }, [config, zoom, pan, viewMode, autoRotate, isDragging, lightingEnv, lang, isEmptyState, showAnnotations, activeDimension]);

  // Handle Container Resizing (Measure exact viewport div with multi-pass settlement)
  useEffect(() => {
    let animFrame: number;
    const handleResize = () => {
      cancelAnimationFrame(animFrame);
      animFrame = requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const parent = canvas.parentElement;
        if (!parent) return;

        const w = Math.round(parent.clientWidth);
        const h = Math.round(parent.clientHeight);

        // Guard against transient 0 measurements during reflow/fullscreen transitions
        if (w > 0 && h > 0) {
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
        }
      });
    };

    handleResize();
    const parent = canvasRef.current?.parentElement;
    const container = containerRef.current;
    const observer = new ResizeObserver(handleResize);
    if (parent) observer.observe(parent);
    if (container) observer.observe(container);

    // Also listen to window resize and orientation changes
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Multi-pass settlement timers to cleanly catch all browser layout transitions
    const t1 = setTimeout(handleResize, 50);
    const t2 = setTimeout(handleResize, 150);
    const t3 = setTimeout(handleResize, 300);
    const t4 = setTimeout(handleResize, 500);

    return () => {
      cancelAnimationFrame(animFrame);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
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
      className={`relative w-full bg-[#080E18] border border-[#1E293B] shadow-2xl select-none font-sans flex flex-col ${
        isFullscreen 
          ? 'fixed inset-0 z-[9999] rounded-none h-screen w-screen h-[100dvh] w-[100dvw] max-w-none max-h-none border-none' 
          : 'h-full rounded-2xl overflow-hidden'
      } ${className}`}
    >
      {/* ------------------------------------------------------------------ */}
      {/* 1. TOP TECHNICAL CAD TOOLBAR STRIP                                 */}
      {/* ------------------------------------------------------------------ */}
      {!hideHeaderBar && (
        <div className="relative z-30 h-10 px-2.5 sm:px-3.5 border-b border-[#1E293B]/80 backdrop-blur-md bg-[#0A1220]/95 flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar">
          
          {/* Left: View Mode Segmented Selector + Presets */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <div className="bg-[#070D17] p-0.5 rounded-lg border border-slate-800/80 flex items-center gap-0.5 shrink-0 text-xs shadow-xs">
              <button
                type="button"
                onClick={() => handleSetViewMode('3d')}
                className={`h-7 px-2.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === '3d'
                    ? 'bg-[#123F8A] text-white shadow-2xs border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
                title={isFa ? 'نمای سه‌بعدی کامل' : '3D CAD Model View'}
              >
                <Box className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                <span>{isFa ? '۳D' : '3D'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('cross-section')}
                className={`h-7 px-2.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'cross-section'
                    ? 'bg-[#123F8A] text-white shadow-2xs border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
                title={isFa ? 'برش مقطع طولی و عرضی دیواره' : 'Section Cut View'}
              >
                <Scissors className="w-3.5 h-3.5 text-[#FF7A1A] shrink-0" />
                <span>{isFa ? 'مقطع' : 'Section'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('stress')}
                className={`h-7 px-2.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'stress'
                    ? 'bg-[#123F8A] text-white shadow-2xs border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
                title={isFa ? 'تحلیل المان محدود تنش هیدرواستاتیک' : 'FEA Stress Analysis'}
              >
                <Gauge className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{isFa ? 'تنش' : 'FEA'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSetViewMode('flow')}
                className={`h-7 px-2.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold transition-all duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  viewMode === 'flow'
                    ? 'bg-[#123F8A] text-white shadow-2xs border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
                title={isFa ? 'دینامیک محاسباتی جریان سیال' : 'CFD Hydro Flow'}
              >
                <Droplets className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                <span>{isFa ? 'جریان' : 'Flow'}</span>
              </button>
            </div>

            {/* Camera Presets Selector (Desktop / Tablet CAD Controls) */}
            <div className="hidden md:flex items-center bg-[#070D17] p-0.5 rounded-lg border border-slate-800/80 text-[10px] font-mono shadow-xs">
              <button
                type="button"
                onClick={() => applyPreset('iso')}
                className={`h-7 px-2.5 rounded transition font-semibold cursor-pointer ${
                  activePreset === 'iso' ? 'bg-[#1E293B] text-sky-400 font-bold border border-sky-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={isFa ? 'زاویه ایزومتریک' : 'Isometric View'}
              >
                ISO
              </button>
              <button
                type="button"
                onClick={() => applyPreset('side')}
                className={`h-7 px-2.5 rounded transition font-semibold cursor-pointer ${
                  activePreset === 'side' ? 'bg-[#1E293B] text-sky-400 font-bold border border-sky-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={isFa ? 'نمای جانبی' : 'Side View'}
              >
                {isFa ? 'جانبی' : 'Side'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('front')}
                className={`h-7 px-2.5 rounded transition font-semibold cursor-pointer ${
                  activePreset === 'front' ? 'bg-[#1E293B] text-sky-400 font-bold border border-sky-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={isFa ? 'نمای روبرو / مقطع دهانه' : 'Front View'}
              >
                {isFa ? 'روبرو' : 'Front'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('top')}
                className={`h-7 px-2.5 rounded transition font-semibold cursor-pointer ${
                  activePreset === 'top' ? 'bg-[#1E293B] text-sky-400 font-bold border border-sky-500/20' : 'text-slate-400 hover:text-slate-200'
                }`}
                title={isFa ? 'نمای از بالا' : 'Top View'}
              >
                {isFa ? 'بالا' : 'Top'}
              </button>
            </div>
          </div>

          {/* Right: Technical Dimension Toggle, Fullscreen Toggle & Verified Standard Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Dimension Toggle */}
            <button
              type="button"
              onClick={() => setShowAnnotations(!showAnnotations)}
              className={`h-7 px-2.5 rounded-lg border text-[10px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                showAnnotations
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={isFa ? 'نمایش / عدم نمایش خطوط ابعاد مهندسی' : 'Toggle Dimension Overlays'}
              aria-label={isFa ? 'ابعاد مهندسی' : 'Dimensions'}
            >
              <Ruler className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="hidden sm:inline">{showAnnotations ? (isFa ? 'ابعاد: روشن' : 'Dimensions: ON') : (isFa ? 'ابعاد: خاموش' : 'Dimensions: OFF')}</span>
            </button>

            {/* Fullscreen Toggle Button in Top Toolbar */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`h-7 px-2 sm:px-2.5 rounded-lg border text-[10px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                isFullscreen
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30'
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title={isFullscreen ? (isFa ? 'خروج از حالت تمام‌صفحه (Esc)' : 'Exit Fullscreen (Esc)') : (isFa ? 'حالت تمام‌صفحه' : 'Enter Fullscreen')}
              aria-label={isFullscreen ? (isFa ? 'خروج از تمام‌صفحه' : 'Exit Fullscreen') : (isFa ? 'تمام‌صفحه' : 'Fullscreen')}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="font-bold">{isFa ? 'خروج' : 'Exit'}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="hidden sm:inline">{isFa ? 'تمام‌صفحه' : 'Fullscreen'}</span>
                </>
              )}
            </button>

            {/* Standard Compliance Tag */}
            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg shadow-xs">
              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>DIN 8074 / ISO 4427</span>
            </div>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 2. MAIN INTERACTIVE 3D CANVAS VIEWPORT (80%+ Visual Priority)      */}
      {/* ------------------------------------------------------------------ */}
      <div className={`relative flex-1 w-full min-h-0 overflow-hidden bg-[#080E18] ${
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

        {/* Model Identification Tag (Top-Start Safe-Zone Badge, Unobstructive) */}
        {!isEmptyState && viewMode !== 'stress' && viewMode !== 'flow' && (
          <div className="absolute top-2.5 start-3 z-20 flex items-center gap-1.5 pointer-events-none">
            <div className="inline-flex items-center gap-2 bg-[#09111E]/85 border border-slate-800/80 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-sm pointer-events-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse shrink-0" />
              <span className="text-[9px] sm:text-[10px] font-mono font-bold text-slate-200 tracking-wider">
                {curMat} · OD {curOD} mm · PN {curPN} bar · SDR {curSDR}
              </span>
            </div>
          </div>
        )}

        {/* FEA Stress Spectrum Bar Legend (Top-End Safe Dock) */}
        {viewMode === 'stress' && !isEmptyState && (
          <div className="absolute top-2.5 end-3 z-20 bg-[#0A1220]/90 border border-slate-800/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg shadow-md text-[8.5px] font-mono text-slate-300 space-y-1 w-28 sm:w-36 pointer-events-none">
            <div className="flex justify-between text-slate-400 font-bold text-[7.5px] sm:text-[8.5px]">
              <span>0 MPa</span>
              <span className="text-red-400">16 MPa</span>
            </div>
            <div className="h-1.5 w-full rounded-xs bg-gradient-to-r from-blue-600 via-emerald-400 via-amber-400 to-red-600" />
            <div className="text-[7px] sm:text-[8px] text-slate-400 text-center uppercase tracking-wider truncate font-semibold">
              {isFa ? 'توزیع تنش هیدرواستاتیک' : 'FEA Hydrostatic Stress'}
            </div>
          </div>
        )}

        {/* CFD Flow Velocity & Regime Legend (Top-End Safe Dock) */}
        {viewMode === 'flow' && !isEmptyState && (
          <div className="absolute top-2.5 end-3 z-20 bg-[#0A1220]/90 border border-slate-800/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg shadow-md text-[8.5px] font-mono text-slate-300 space-y-1 w-28 sm:w-36 pointer-events-none">
            <div className="flex items-center justify-between text-sky-400 font-bold text-[8px] sm:text-[9px]">
              <span>v:</span>
              <span>1.5 m/s</span>
            </div>
            <div className="flex items-center justify-between text-slate-400 text-[7.5px] sm:text-[8.5px]">
              <span>Q:</span>
              <span className="text-white font-bold">{displayMetrics.flow.toFixed(1)} L/s</span>
            </div>
            <div className="text-[7px] sm:text-[8px] text-emerald-400 text-center font-bold truncate">
              {isFa ? 'جریان آرام (Laminar)' : 'Laminar Flow'}
            </div>
          </div>
        )}

        {/* Dynamic Rotation & Zoom Readout (Desktop & Tablet Bottom-Start CAD Telemetry Safe Dock) */}
        <div className="hidden sm:flex absolute bottom-2.5 start-3 z-20 bg-[#0A1220]/80 border border-slate-800/70 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[8.5px] sm:text-[9.5px] font-mono text-slate-400 pointer-events-none items-center gap-2 shadow-xs">
          <span>Rot: {(displayRotY * 57.3).toFixed(0)}°</span>
          <span className="text-slate-600">|</span>
          <span className="text-sky-400">{(zoom * 100).toFixed(0)}%</span>
        </div>

        {/* FLOATING CAD CAMERA CONTROLS DOCK (Desktop & Tablet Bottom-End Safe Dock) */}
        <div className="hidden sm:flex absolute bottom-2.5 end-3 z-20 items-center gap-1.5 bg-[#0A1220]/90 backdrop-blur-md p-1.5 rounded-lg border border-slate-800/80 shadow-lg text-slate-300 pointer-events-auto">
          
          {/* Rotate Preset Quick Buttons (Desktop / Tablet) */}
          <button
            type="button"
            onClick={rotateLeft}
            className="flex w-6.5 h-6.5 items-center justify-center bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded transition active:scale-95 text-xs font-bold cursor-pointer"
            title={isFa ? 'چرخش به چپ' : 'Rotate Left'}
            aria-label={isFa ? 'چرخش مدل به چپ' : 'Rotate Left'}
          >
            ←
          </button>
          <button
            type="button"
            onClick={rotateRight}
            className="flex w-6.5 h-6.5 items-center justify-center bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded transition active:scale-95 text-xs font-bold cursor-pointer"
            title={isFa ? 'چرخش به راست' : 'Rotate Right'}
            aria-label={isFa ? 'چرخش مدل به راست' : 'Rotate Right'}
          >
            →
          </button>

          {/* Idle Auto-Orbit Toggle */}
          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`w-6.5 h-6.5 flex items-center justify-center rounded transition active:scale-95 cursor-pointer ${
              autoRotate ? 'bg-[#123F8A] text-sky-400 border border-sky-400/40' : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
            title={isFa ? 'چرخش خودکار ملایم' : 'Toggle Auto-Orbit'}
            aria-label={isFa ? 'چرخش خودکار ملایم' : 'Toggle Auto-Orbit'}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '16s' }} />
          </button>

          {/* Pan Toggle (Desktop / Tablet) */}
          <button
            type="button"
            onClick={() => setIsPanMode(!isPanMode)}
            className={`flex w-6.5 h-6.5 items-center justify-center rounded transition active:scale-95 cursor-pointer ${
              isPanMode ? 'bg-[#123F8A] text-sky-400 border border-sky-400/40' : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
            title={isFa ? 'حالت جابجایی (Pan)' : 'Toggle Pan Mode (or Shift+Drag)'}
            aria-label={isFa ? 'حالت جابجایی مدل' : 'Toggle Pan Mode'}
          >
            <Move className="w-3.5 h-3.5" />
          </button>

          {/* Zoom Out */}
          <button
            type="button"
            onClick={zoomOut}
            className="w-6.5 h-6.5 flex items-center justify-center bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded transition active:scale-95 cursor-pointer"
            title={isFa ? 'کوچک‌نمایی' : 'Zoom Out'}
            aria-label={isFa ? 'کوچک‌نمایی مدل' : 'Zoom Out'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={zoomIn}
            className="w-6.5 h-6.5 flex items-center justify-center bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded transition active:scale-95 cursor-pointer"
            title={isFa ? 'بزرگ‌نمایی' : 'Zoom In'}
            aria-label={isFa ? 'بزرگ‌نمایی مدل' : 'Zoom In'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          {/* Reset Camera View */}
          <button
            type="button"
            onClick={resetCamera}
            className="w-6.5 h-6.5 flex items-center justify-center bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white rounded transition active:scale-95 cursor-pointer"
            title={isFa ? 'بازنشانی زاویه پیش‌فرض' : 'Reset View (Isometric)'}
            aria-label={isFa ? 'بازنشانی زاویه دوربین به حالت پیش‌فرض' : 'Reset View to Default'}
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className={`w-6.5 h-6.5 flex items-center justify-center rounded transition active:scale-95 cursor-pointer ${
              isFullscreen 
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30' 
                : 'bg-slate-800/60 hover:bg-[#123F8A] text-slate-300 hover:text-white'
            }`}
            title={isFullscreen ? (isFa ? 'خروج از حالت تمام‌صفحه (Esc)' : 'Exit Fullscreen (Esc)') : (isFa ? 'حالت تمام صفحه' : 'Toggle Fullscreen')}
            aria-label={isFullscreen ? (isFa ? 'خروج از تمام‌صفحه' : 'Exit Fullscreen') : (isFa ? 'تغییر به حالت تمام‌صفحه' : 'Toggle Fullscreen')}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-300" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

        </div>

      </div>

      {/* ------------------------------------------------------------------ */}
      {/* ZONE C: DEDICATED MOBILE VIEWER TOOLBAR (Mobile < 640px)          */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex sm:hidden h-11 px-2.5 bg-[#070D17] border-t border-[#1E293B] items-center justify-between gap-2 shrink-0 z-30">
        
        {/* Left: Quick CAD Telemetry Readout */}
        <div className="flex items-center gap-1.5 text-[9.5px] font-mono text-slate-400">
          <span className="bg-slate-900/90 border border-slate-800 px-1.5 py-0.5 rounded text-sky-400 font-bold">
            {(zoom * 100).toFixed(0)}%
          </span>
          <span className="text-slate-500 font-normal">
            Rot: {(displayRotY * 57.3).toFixed(0)}°
          </span>
        </div>

        {/* Right: Dedicated Mobile Camera Action Buttons (Touch-friendly 32px targets) */}
        <div className="flex items-center gap-1.5">
          {/* Auto-Orbit */}
          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition active:scale-95 cursor-pointer ${
              autoRotate ? 'bg-[#123F8A] text-sky-400 border border-sky-400/40' : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/50'
            }`}
            title={isFa ? 'چرخش خودکار' : 'Auto-Orbit'}
            aria-label={isFa ? 'چرخش خودکار' : 'Auto-Orbit'}
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '16s' }} />
          </button>

          {/* Zoom Out */}
          <button
            type="button"
            onClick={zoomOut}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white border border-slate-700/50 transition active:scale-95 cursor-pointer"
            title={isFa ? 'کوچک‌نمایی' : 'Zoom Out'}
            aria-label={isFa ? 'کوچک‌نمایی' : 'Zoom Out'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          {/* Zoom In */}
          <button
            type="button"
            onClick={zoomIn}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white border border-slate-700/50 transition active:scale-95 cursor-pointer"
            title={isFa ? 'بزرگ‌نمایی' : 'Zoom In'}
            aria-label={isFa ? 'بزرگ‌نمایی' : 'Zoom In'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          {/* Reset View */}
          <button
            type="button"
            onClick={resetCamera}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white border border-slate-700/50 transition active:scale-95 cursor-pointer"
            title={isFa ? 'بازنشانی زاویه' : 'Reset View'}
            aria-label={isFa ? 'بازنشانی زاویه' : 'Reset View'}
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
          </button>

          {/* Fullscreen */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className={`w-8 h-8 rounded-lg flex items-center justify-center border transition active:scale-95 cursor-pointer ${
              isFullscreen
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-slate-800/80 hover:bg-[#123F8A] text-slate-300 hover:text-white border-slate-700/50'
            }`}
            title={isFullscreen ? (isFa ? 'خروج از تمام‌صفحه (Esc)' : 'Exit Fullscreen (Esc)') : (isFa ? 'تمام صفحه' : 'Toggle Fullscreen')}
            aria-label={isFullscreen ? (isFa ? 'خروج از تمام‌صفحه' : 'Exit Fullscreen') : (isFa ? 'تمام صفحه' : 'Toggle Fullscreen')}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-300" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>

      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. UNIFIED HIGH-DENSITY ENGINEERING TELEMETRY & INSIGHT STRIP       */}
      {/* ------------------------------------------------------------------ */}
      {!isEmptyState && (
        <div className="relative z-20 bg-[#070D17] border-t border-[#1E293B] px-3 sm:px-4 py-2 hidden sm:flex items-center justify-between gap-3 text-xs font-mono text-slate-300 shrink-0">
          
          {/* Key Calculated Metrics in Clean Inline Badges */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 overflow-x-auto no-scrollbar">
            {/* Weight */}
            <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800 text-[10.5px]">
              <Scale className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="text-slate-400">{isFa ? 'وزن:' : 'Weight:'}</span>
              <span className="text-sky-400 font-bold font-mono">{displayMetrics.weight.toFixed(2)} kg/m</span>
            </div>

            {/* Safety Factor */}
            <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800 text-[10.5px]">
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="text-slate-400">{isFa ? 'ضریب ایمنی:' : 'SF:'}</span>
              <span className="text-emerald-400 font-bold font-mono">{displayMetrics.sf.toFixed(2)}x</span>
            </div>

            {/* Flow Capacity */}
            <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800 text-[10.5px]">
              <Droplets className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="text-slate-400">{isFa ? 'دبی:' : 'Flow:'}</span>
              <span className="text-amber-400 font-bold font-mono">{displayMetrics.flow.toFixed(1)} L/s</span>
            </div>

            {/* Hoop Stress */}
            <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800 text-[10.5px]">
              <Gauge className="w-3 h-3 text-purple-400 shrink-0" />
              <span className="text-slate-400">{isFa ? 'تنش حلقوی:' : 'σ:'}</span>
              <span className="text-purple-400 font-bold font-mono">{displayMetrics.hoopStress.toFixed(1)} MPa</span>
            </div>
          </div>

          {/* Senior Engineer Status & ISO Standard Reference */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-300 bg-slate-900/90 border border-slate-800 px-2 py-0.5 rounded-md">
              <Sparkles className="w-3 h-3 text-[#FF7A1A] shrink-0" />
              <span className="text-slate-400 hidden lg:inline">{isFa ? 'تحلیل مهندسی:' : 'Review:'}</span>
              <span className="text-emerald-400 font-bold">{isFa ? 'انطباق کامل با استاندارد' : 'Standard Compliant'}</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
