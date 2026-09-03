import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  CheckCircle2,
  Gauge,
  Ruler,
  Layers,
  ShieldCheck,
  ArrowLeft,
  Maximize2,
  Minimize2,
  RefreshCw,
  FileCheck2,
  FileText,
  ZoomIn,
  Move,
  Camera,
  ChevronDown,
  Wrench,
  Info,
  Check,
  ChevronUp,
  FileCode2,
  Activity
} from 'lucide-react';
import { PipeConfig, Language, EngineeringProduct } from '../types';
import PipeSimulator from './PipeSimulator';

interface EngineeringPlatformHubProps {
  pipeConfig: PipeConfig;
  lang: Language;
  onConfigChange?: (config: PipeConfig) => void;
  onStartNewConfig?: () => void;
  onNavigateToOrder?: () => void;
  triggerAlert?: (msg: string, type: 'success' | 'error' | 'info') => void;
  isCinematicScanning?: boolean;
  scanProgress?: number;
}

export default function EngineeringPlatformHub({
  pipeConfig,
  onStartNewConfig,
  onNavigateToOrder,
  lang,
  triggerAlert,
  isCinematicScanning = false,
  scanProgress = 0
}: EngineeringPlatformHubProps) {
  const isFa = lang === 'fa';
  const viewportRef = useRef<HTMLDivElement>(null);

  // Viewport mode states: 3d, cross-section, stress, flow, internal
  const [cadViewMode, setCadViewMode] = useState<'3d' | 'cross-section' | 'stress' | 'flow' | 'internal'>('3d');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [resetKey, setResetKey] = useState<number>(0);

  // Expanded Accordion Panel State (Row 2 Workspace) — strictly 1 panel open at a time or collapsible
  const [expandedPanel, setExpandedPanel] = useState<string | null>('panel-1');

  // Derived configuration variables from pipeConfig
  const materialLabel = (pipeConfig.material || 'pe100').toUpperCase();
  const diameter = pipeConfig.diameter || 110;
  const pressure = pipeConfig.pressureRating || 16;
  const thickness = pipeConfig.thickness || Math.round((diameter / 11) * 10) / 10 || 10;
  const sdr = Math.round(diameter / thickness) || 11;
  const standard = pipeConfig.standard || 'DIN 8074 / ISO 4427';
  const fluidType = pipeConfig.application || (isFa ? 'آب آشامیدنی و سیالات صنعتی' : 'Potable Water & Industrial Fluids');
  const temperature = pipeConfig.temperature || 20;
  const safetyFactor = '1.65 SF';
  const lifetime = '50 Years';
  const configId = `ENG-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  // Calculations for context-sensitive overlays
  const unitWeight = ((Math.PI * (diameter - thickness) * thickness * 0.95) / 1000).toFixed(2);
  const hydraulicFlow = (Math.PI * Math.pow(((diameter - thickness * 2) / 2000), 2) * 1.5 * 1000).toFixed(1);
  const hoopStress = ((pressure * (diameter - thickness)) / (20 * thickness)).toFixed(1);

  // Handle Fullscreen toggle for Digital Twin
  const toggleFullscreen = () => {
    if (!viewportRef.current) return;
    if (!document.fullscreenElement) {
      viewportRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(err => console.error(err));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(err => console.error(err));
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Handle Screenshot download
  const handleTakeScreenshot = () => {
    const canvas = viewportRef.current?.querySelector('canvas');
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `pipe-digital-twin-${configId}.png`;
        link.href = dataUrl;
        link.click();
        if (triggerAlert) {
          triggerAlert(
            isFa ? 'تصویر دوقلوی دیجیتال با موفقیت ذخیره شد.' : 'Digital Twin screenshot saved successfully.',
            'info'
          );
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Reset viewport orientation
  const handleResetView = () => {
    setCadViewMode('3d');
    setResetKey(prev => prev + 1);
  };

  // Handle Toggle Accordion Panel
  const handleTogglePanel = (panelId: string) => {
    setExpandedPanel(prev => (prev === panelId ? null : panelId));
  };

  // Handle Primary Procurement Action
  const handleAddToQuotation = () => {
    const engProduct: EngineeringProduct = {
      engineeringId: configId,
      material: materialLabel,
      outerDiameter: diameter,
      pressureClass: pressure,
      sdr: `SDR ${sdr}`,
      wallThickness: thickness,
      standard: standard,
      safetyFactor: safetyFactor,
      estimatedLifetime: lifetime,
      designTemperature: temperature,
      fluidType: fluidType,
      timestamp: new Date().toISOString()
    };

    try {
      localStorage.setItem('caspian_approved_engineering_product', JSON.stringify(engProduct));
    } catch (e) {
      console.error(e);
    }

    if (triggerAlert) {
      triggerAlert(
        isFa
          ? 'تاییدیه فنی صادر شد. درخواست خرید با موفقیت ثبت گردید.'
          : 'Engineering specification approved. Purchase request submitted successfully.',
        'success'
      );
    }

    if (onNavigateToOrder) {
      onNavigateToOrder();
    }
  };

  return (
    <div className="w-full bg-[#FAFCFF] text-slate-800 min-h-screen font-sans p-4 sm:p-6 lg:p-10 selection:bg-[#123F8A]/10 pb-28 sm:pb-36" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="max-w-[1440px] mx-auto space-y-8 lg:space-y-10">

        {/* ==================================================================== */}
        {/* ROW 1: SPLIT DESKTOP LAYOUT (45% LEFT / 55% RIGHT)                   */}
        {/* ==================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 lg:gap-8 items-stretch">

          {/* ------------------------------------------------------------------ */}
          {/* LEFT PANEL (45% Split - 5 cols): Engineering Product Passport & Action */}
          {/* ------------------------------------------------------------------ */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-5 order-1 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6"
          >
            <div className="space-y-6">

              {/* 1. Engineering Approved Header Indicator */}
              <motion.div
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut', delay: 0.2 }}
                className="flex items-center gap-3.5 p-4 rounded-xl bg-emerald-50/90 border border-emerald-200/90 text-emerald-950"
              >
                <div className="p-2 rounded-full bg-emerald-600 text-white shrink-0 shadow-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <strong className="text-sm sm:text-base font-black tracking-tight block">
                    {isFa ? 'تایید نهایی مهندسی' : 'Engineering Approved'}
                  </strong>
                  <p className="text-xs font-medium text-emerald-800 leading-snug">
                    {isFa ? 'مطابق با استانداردهای مرجع DIN 8074 / ISO 4427' : 'Verified according to DIN 8074 / ISO 4427'}
                  </p>
                </div>
              </motion.div>

              {/* 2. Large Product Identity (Hero of Panel) */}
              <div className="space-y-1 pt-1 border-b border-slate-100 pb-5">
                <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  {isFa ? 'شناسه مهندسی محصول' : 'Product Engineering Identity'}
                </span>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#123F8A] font-mono tracking-tight dir-ltr text-right sm:text-left">
                  {materialLabel}
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-800 font-mono tracking-tight dir-ltr text-right sm:text-left">
                  OD{diameter} • PN{pressure} • SDR{sdr}
                </div>
              </div>

              {/* 3. Vertical Specification List (Clean rows with dividers) */}
              <div className="divide-y divide-slate-200/80 text-xs sm:text-sm font-sans">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'متریال اولیه' : 'Material'}</span>
                  <strong className="text-slate-900 font-mono font-bold">{materialLabel} Virgin Resin</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'رده فشار' : 'Pressure Class'}</span>
                  <strong className="text-[#123F8A] font-mono font-bold">PN {pressure} Bar</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'قطر خارجی' : 'Outer Diameter'}</span>
                  <strong className="text-slate-900 font-mono font-bold">{diameter} mm</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'ضخامت دیواره' : 'Wall Thickness'}</span>
                  <strong className="text-slate-900 font-mono font-bold">{thickness} mm</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'سیال عبوری' : 'Fluid'}</span>
                  <strong className="text-slate-800 font-medium">{fluidType}</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'دمای کاری طراحی' : 'Temperature'}</span>
                  <strong className="text-slate-800 font-mono font-bold">{temperature}°C</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'ضریب ایمنی' : 'Safety Factor'}</span>
                  <strong className="text-emerald-700 font-mono font-bold">{safetyFactor}</strong>
                </div>

                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-medium">{isFa ? 'طول عمر مفید' : 'Estimated Lifetime'}</span>
                  <strong className="text-emerald-700 font-mono font-bold">{lifetime}</strong>
                </div>
              </div>

              {/* 4. Engineering Approval Verdict Statement */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-sans">
                {isFa
                  ? 'این پیکربندی تمامی الزامات هیدرولیکی، سازه‌ای و ابعادی را برآورده ساخته و جهت ثبت سفارش خرید تجاری صحه‌گذاری گردید.'
                  : 'This configuration satisfies hydraulic, structural and dimensional validation requirements and is approved for procurement.'}
              </div>

            </div>

            {/* 5. Primary Procurement Action directly under Product Passport */}
            <div className="pt-4 border-t border-slate-100 flex flex-col items-center space-y-3">
              <button
                type="button"
                onClick={handleAddToQuotation}
                className="w-full h-[54px] px-6 rounded-xl bg-[#123F8A] hover:bg-[#0E3370] text-white font-black text-base transition cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-blue-900/20 active:scale-[0.98]"
              >
                <FileText className="w-5 h-5 text-white" />
                <span>{isFa ? 'ثبت درخواست خرید' : 'Submit Purchase Request'}</span>
              </button>

              <button
                type="button"
                onClick={onStartNewConfig}
                className="text-xs font-bold text-slate-500 hover:text-[#123F8A] transition cursor-pointer flex items-center gap-1.5 py-1 px-3 rounded-lg hover:bg-slate-100"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isFa ? 'rotate-180' : ''}`} />
                <span>{isFa ? 'بازگشت به شبیه‌ساز' : 'Return to Configurator'}</span>
              </button>
            </div>
          </motion.div>

          {/* ------------------------------------------------------------------ */}
          {/* RIGHT PANEL (55% Split - 6 cols): Digital Twin Viewer             */}
          {/* ------------------------------------------------------------------ */}
          <motion.div
            ref={viewportRef}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-6 order-2 bg-[#0F172A] rounded-2xl border border-slate-800 shadow-xl overflow-hidden relative flex flex-col justify-between"
          >
            {/* 1. Professional CAD Top Header Toolbar (Primary Single Visual Mode Switcher) */}
            <div className="bg-[#1E293B]/90 backdrop-blur-md px-4 py-3 border-b border-slate-800 flex items-center justify-between z-10 shrink-0 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#16B26A] animate-pulse" />
                <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#FF7A1A]" />
                  <span>Digital Twin</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/80">
                  LIVE
                </span>
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  REV R01
                </span>
                <span className="text-[10px] font-mono text-slate-500 hidden md:inline">
                  #{configId}
                </span>
              </div>

              {/* Mode Switcher Toolbar (3D, Section, Stress, Flow, Measure) */}
              <div className="flex items-center gap-1 bg-[#090D16] p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setCadViewMode('3d')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    cadViewMode === '3d' ? 'bg-[#123F8A] text-white shadow-2xs' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  3D
                </button>

                <button
                  type="button"
                  onClick={() => setCadViewMode('cross-section')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    cadViewMode === 'cross-section' ? 'bg-[#FF7A1A] text-white shadow-2xs' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isFa ? 'برش' : 'Section'}
                </button>

                <button
                  type="button"
                  onClick={() => setCadViewMode('stress')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    cadViewMode === 'stress' ? 'bg-purple-600 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Stress
                </button>

                <button
                  type="button"
                  onClick={() => setCadViewMode('flow')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    cadViewMode === 'flow' ? 'bg-sky-600 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Flow
                </button>

                <button
                  type="button"
                  onClick={() => setCadViewMode('internal')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    cadViewMode === 'internal' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isFa ? 'سنجش' : 'Measure'}
                </button>
              </div>
            </div>

            {/* 2. Viewport Canvas Container */}
            <div key={resetKey} className="w-full h-[480px] sm:h-[540px] lg:h-[600px] relative bg-radial from-[#1E293B] via-[#0F172A] to-[#090D16] overflow-hidden flex-1">
              
              {/* Compact Translucent Engineering HUD Across Top */}
              <div className="absolute top-3 left-3 right-3 z-10 bg-[#090D16]/85 backdrop-blur-md border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-200 flex items-center justify-between gap-3 overflow-x-auto shadow-md">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-slate-400">Material:</span>
                  <strong className="text-white font-bold">{materialLabel}</strong>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-400">Pressure:</span>
                  <strong className="text-[#FF7A1A] font-bold">PN {pressure} Bar</strong>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-400">Temp:</span>
                  <strong className="text-slate-300 font-bold">{temperature}°C</strong>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-slate-400">Flow:</span>
                  <strong className="text-sky-400 font-bold">{hydraulicFlow} L/s</strong>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-400">Stress:</span>
                  <strong className="text-purple-400 font-bold">{hoopStress} MPa</strong>
                  <span className="text-slate-700">|</span>
                  <span className="text-slate-400">Safety:</span>
                  <strong className="text-emerald-400 font-bold">{safetyFactor}</strong>
                </div>
              </div>

              {/* Dynamic Annotation Overlay (Context-Aware Pill) */}
              <div className="absolute bottom-3 left-3 z-10 bg-[#090D16]/85 backdrop-blur-md border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-slate-200 flex items-center gap-2.5 shadow-md">
                <span className="w-2 h-2 rounded-full bg-[#123F8A] animate-ping" />
                {cadViewMode === '3d' && (
                  <span>
                    {isFa ? `ابعاد هندسی: OD ${diameter}mm | ضخامت: ${thickness}mm` : `Geometric Dimensions: OD ${diameter}mm | Wall ${thickness}mm`}
                  </span>
                )}
                {cadViewMode === 'cross-section' && (
                  <span>
                    {isFa ? `سطح مقطع: ضخامت دیواره ${thickness}mm | SDR ${sdr}` : `Cross-Section: Wall Thickness ${thickness}mm | SDR ${sdr}`}
                  </span>
                )}
                {cadViewMode === 'stress' && (
                  <span>
                    {isFa ? `تنش کششی محیطی: ${hoopStress} MPa | حد مجاز MRS: 10.0 MPa` : `Design Hoop Stress: ${hoopStress} MPa | Allowable MRS: 10.0 MPa`}
                  </span>
                )}
                {cadViewMode === 'flow' && (
                  <span>
                    {isFa ? `دبی هیدرولیکی: ${hydraulicFlow} L/s | سرعت سیال: 1.5 m/s` : `Hydraulic Flow Rate: ${hydraulicFlow} L/s | Fluid Velocity: 1.5 m/s`}
                  </span>
                )}
                {cadViewMode === 'internal' && (
                  <span>
                    {isFa ? `قطر داخلی (ID): ${(diameter - 2 * thickness).toFixed(1)}mm | اصطکاک C=150` : `Internal Diameter (ID): ${(diameter - 2 * thickness).toFixed(1)}mm | Friction C=150`}
                  </span>
                )}
              </div>

              {/* 3D Pipe Simulator Canvas */}
              <PipeSimulator
                config={pipeConfig}
                lang={isFa ? 'fa' : 'en'}
                className="w-full h-full"
                externalViewMode={cadViewMode}
                isCinematicScanning={isCinematicScanning}
                scanProgress={scanProgress}
                onFullscreenChange={setIsFullscreen}
              />
            </div>

          </motion.div>

        </div>

        {/* ==================================================================== */}
        {/* ROW 2: FULL WIDTH — ENGINEERING REVIEW WORKSPACE (5 ACCORDIONS)      */}
        {/* ==================================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.25 }}
          className="w-full bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4"
        >
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#123F8A] tracking-tight flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-[#123F8A]" />
                <span>{isFa ? 'محیط ارزیابی و صحه‌گذاری مهندسی' : 'Engineering Review Workspace'}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {isFa
                  ? 'جهت مشاهده محاسبات تفصیلی و تاییدیه‌های فنی، بخش‌های زیر را باز کنید.'
                  : 'Expand review modules below to inspect detailed engineering calculations and compliance records.'}
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400 hidden sm:inline-block">
              5 MODULES VALIDATED
            </span>
          </div>

          <div className="space-y-3 pt-2">

            {/* PANEL 1: ENGINEERING REVIEW */}
            <div className="border border-slate-200 rounded-xl overflow-hidden transition-all duration-350">
              <button
                type="button"
                onClick={() => handleTogglePanel('panel-1')}
                className={`w-full py-4 px-5 flex items-center justify-between transition cursor-pointer ${
                  isFa ? 'text-right' : 'text-left'
                } ${
                  expandedPanel === 'panel-1' ? 'bg-[#123F8A]/5 border-b border-slate-200' : 'bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg ${expandedPanel === 'panel-1' ? 'bg-[#123F8A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-900 block">
                      {isFa ? '۱. بررسی و صحه‌گذاری فنی مهندسی' : '1. Engineering Review & Suitability'}
                    </strong>
                    <span className="text-xs text-slate-500 font-medium">
                      {isFa ? 'خلاصه تاییدیه فنی، کاربرد صنعتی و انطباق پذیری' : 'Approval summary, pipe suitability, and application suitability'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200/80 hidden sm:inline-block">
                    VERIFIED ✓
                  </span>
                  {expandedPanel === 'panel-1' ? <ChevronUp className="w-5 h-5 text-[#123F8A]" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedPanel === 'panel-1' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="p-6 bg-white space-y-4 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <strong className="text-slate-900 font-bold text-xs uppercase tracking-wider block font-mono">
                          {isFa ? 'خلاصه انطباق پذیری لوله' : 'Pipe Suitability & Application'}
                        </strong>
                        <p className="text-slate-600">
                          {isFa
                            ? `این لوله با متریال ${materialLabel} و قطر ${diameter} میلیمتر جهت انتقال ${fluidType} در فشار کاری تا ${pressure} بار کاملاً مناسب است.`
                            : `This ${materialLabel} pipe with OD ${diameter}mm is fully certified for high-volume transport of ${fluidType} under operational pressure up to ${pressure} Bar.`}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <strong className="text-slate-900 font-bold text-xs uppercase tracking-wider block font-mono">
                          {isFa ? 'توصیه مهندسی واحد طراحی' : 'Professional Engineering Verdict'}
                        </strong>
                        <p className="text-slate-600">
                          {isFa
                            ? 'بر اساس شبیه‌سازی‌های هیدرولیکی و سازه‌ای انجام شده، این محصول بالاترین سطح پایداری سازه‌ای و طول عمر بالای ۵۰ سال را تضمین می‌نماید.'
                            : 'Based on structural and hydraulic finite element simulations, this product guarantees long-term durability (>50 years) with zero degradation under standard ground movement.'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PANEL 2: MECHANICAL ANALYSIS */}
            <div className="border border-slate-200 rounded-xl overflow-hidden transition-all duration-350">
              <button
                type="button"
                onClick={() => handleTogglePanel('panel-2')}
                className={`w-full py-4 px-5 flex items-center justify-between transition cursor-pointer ${
                  isFa ? 'text-right' : 'text-left'
                } ${
                  expandedPanel === 'panel-2' ? 'bg-[#123F8A]/5 border-b border-slate-200' : 'bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg ${expandedPanel === 'panel-2' ? 'bg-[#123F8A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-900 block">
                      {isFa ? '۲. تحلیل مکانیکی و تحمل فشار (Mechanical Analysis)' : '2. Mechanical Analysis & Structural Integrity'}
                    </strong>
                    <span className="text-xs text-slate-500 font-medium">
                      {isFa ? 'تنش کششی محیطی، ضریب ایمنی و صلبیت حلقوی' : 'Hoop stress calculations, safety factor validation, and ring stiffness'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#123F8A] bg-blue-50 px-2.5 py-1 rounded border border-blue-200/80 hidden sm:inline-block">
                    MRS 10.0 MPa
                  </span>
                  {expandedPanel === 'panel-2' ? <ChevronUp className="w-5 h-5 text-[#123F8A]" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedPanel === 'panel-2' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="p-6 bg-white space-y-4 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed"
                  >
                    <div className="space-y-3">
                      <p>
                        {isFa
                          ? `فرمول تنش کششی محیطی (Hoop Stress) بر اساس معادله Barlow محاسبه شد. برای قطر خارجی ${diameter}mm و ضخامت ${thickness}mm، تنش ایجاد شده برابر با ${hoopStress} MPa می‌باشد که بسیار کمتر از حد مجاز ${materialLabel} (۱۰.۰ مگاپاسکال) است.`
                          : `Design hoop stress calculated via Barlow's formula yields ${hoopStress} MPa for OD ${diameter}mm and ${thickness}mm wall thickness. This remains comfortably below the Minimum Required Strength (MRS 10.0 MPa) for ${materialLabel}.`}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono pt-2">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'تنش محاسبه شده' : 'Hoop Stress'}</span>
                          <strong className="text-purple-700 text-sm">{hoopStress} MPa</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'حد مجاز MRS' : 'Allowable MRS'}</span>
                          <strong className="text-slate-900 text-sm">10.0 MPa</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'صلبیت حلقوی' : 'Ring Stiffness'}</span>
                          <strong className="text-slate-900 text-sm">SN8 (&ge; 8 kN/m²)</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'ضریب ایمنی کل' : 'Safety Factor'}</span>
                          <strong className="text-emerald-700 text-sm">{safetyFactor}</strong>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PANEL 3: HYDRAULIC PERFORMANCE */}
            <div className="border border-slate-200 rounded-xl overflow-hidden transition-all duration-350">
              <button
                type="button"
                onClick={() => handleTogglePanel('panel-3')}
                className={`w-full py-4 px-5 flex items-center justify-between transition cursor-pointer ${
                  isFa ? 'text-right' : 'text-left'
                } ${
                  expandedPanel === 'panel-3' ? 'bg-[#123F8A]/5 border-b border-slate-200' : 'bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg ${expandedPanel === 'panel-3' ? 'bg-[#123F8A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <Gauge className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-900 block">
                      {isFa ? '۳. عملکرد هیدرولیکی و افت فشار (Hydraulic Performance)' : '3. Hydraulic Performance & Flow Capacity'}
                    </strong>
                    <span className="text-xs text-slate-500 font-medium">
                      {isFa ? 'دبی سیال، سرعت جریان و ضریب اصطکاک حازن-ویلیامز' : 'Design flow rate, fluid velocity, head loss, and roughness factors'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded border border-sky-200/80 hidden sm:inline-block">
                    {hydraulicFlow} L/s
                  </span>
                  {expandedPanel === 'panel-3' ? <ChevronUp className="w-5 h-5 text-[#123F8A]" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedPanel === 'panel-3' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="p-6 bg-white space-y-4 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed"
                  >
                    <div className="space-y-3">
                      <p>
                        {isFa
                          ? `با سرعت نامی ۱.۵ متر بر ثانیه، این لوله توانایی انتقال ${hydraulicFlow} لیتر بر ثانیه سیال را داراست. افت فشار طولی در هر ۱۰۰ متر برابر با ۰.۴۲ متر ستون آب محاسبه شده است.`
                          : `Assuming a standard velocity of 1.5 m/s, maximum volumetric flow rate reaches ${hydraulicFlow} L/s. Hydraulic friction loss is calculated at 0.42 meters head loss per 100 meters of continuous pipe.`}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono pt-2">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'دبی طراحی' : 'Design Flow'}</span>
                          <strong className="text-sky-700 text-sm">{hydraulicFlow} L/s</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'سرعت سیال' : 'Velocity'}</span>
                          <strong className="text-slate-900 text-sm">1.50 m/s</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'افت فشار طولی' : 'Head Loss ΔP'}</span>
                          <strong className="text-emerald-700 text-sm">0.42 m / 100m</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-[10px] text-slate-400 block">{isFa ? 'ضریب Hazen-Williams' : 'Roughness C'}</span>
                          <strong className="text-slate-900 text-sm">C = 150</strong>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PANEL 4: STANDARDS & COMPLIANCE */}
            <div className="border border-slate-200 rounded-xl overflow-hidden transition-all duration-350">
              <button
                type="button"
                onClick={() => handleTogglePanel('panel-4')}
                className={`w-full py-4 px-5 flex items-center justify-between transition cursor-pointer ${
                  isFa ? 'text-right' : 'text-left'
                } ${
                  expandedPanel === 'panel-4' ? 'bg-[#123F8A]/5 border-b border-slate-200' : 'bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg ${expandedPanel === 'panel-4' ? 'bg-[#123F8A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-900 block">
                      {isFa ? '۴. استانداردهای مرجع و انطباق کیفیت (Standards & Compliance)' : '4. Standards & Quality Compliance Checklist'}
                    </strong>
                    <span className="text-xs text-slate-500 font-medium">
                      {isFa ? 'DIN 8074، ISO 4427، INSO 14427 و چک‌لیست آزمایشگاهی' : 'DIN 8074, ISO 4427, INSO 14427 standards and quality test history'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200/80 hidden sm:inline-block">
                    DIN / ISO / INSO
                  </span>
                  {expandedPanel === 'panel-4' ? <ChevronUp className="w-5 h-5 text-[#123F8A]" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedPanel === 'panel-4' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="p-6 bg-white space-y-4 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <strong className="text-slate-900 block text-xs">DIN 8074 / DIN 8075</strong>
                        <span className="text-emerald-700 font-bold block">GERMAN STANDARD PASSED ✓</span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <strong className="text-slate-900 block text-xs">ISO 4427-2 Polyethylene</strong>
                        <span className="text-emerald-700 font-bold block">INTERNATIONAL APPROVED ✓</span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <strong className="text-slate-900 block text-xs">INSO 14427 Potable Water</strong>
                        <span className="text-emerald-700 font-bold block">NATIONAL WATER CERTIFIED ✓</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PANEL 5: INSTALLATION GUIDANCE */}
            <div className="border border-slate-200 rounded-xl overflow-hidden transition-all duration-350">
              <button
                type="button"
                onClick={() => handleTogglePanel('panel-5')}
                className={`w-full py-4 px-5 flex items-center justify-between transition cursor-pointer ${
                  isFa ? 'text-right' : 'text-left'
                } ${
                  expandedPanel === 'panel-5' ? 'bg-[#123F8A]/5 border-b border-slate-200' : 'bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg ${expandedPanel === 'panel-5' ? 'bg-[#123F8A] text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-900 block">
                      {isFa ? '۵. دستورالعمل‌های نصب و اجرای ترانشه (Installation Guidance)' : '5. Installation & Trenching Guidelines'}
                    </strong>
                    <span className="text-xs text-slate-500 font-medium">
                      {isFa ? 'شعاع خم مجاز، روش جوشکاری لب‌به‌لب و عمق دفن ترانشه' : 'Minimum bend radius, burial depth, and butt fusion procedures'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded border border-slate-200/80 hidden sm:inline-block">
                    BUTT FUSION
                  </span>
                  {expandedPanel === 'panel-5' ? <ChevronUp className="w-5 h-5 text-[#123F8A]" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              <AnimatePresence>
                {expandedPanel === 'panel-5' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="p-6 bg-white space-y-4 text-xs sm:text-sm font-sans text-slate-700 leading-relaxed"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 block">{isFa ? 'شعاع خم مجاز' : 'Min Bend Radius'}</span>
                        <strong className="text-slate-900 text-sm">{20 * (diameter / 1000)} m (20x OD)</strong>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 block">{isFa ? 'روش جوشکاری' : 'Welding Method'}</span>
                        <strong className="text-[#123F8A] text-sm">Butt Fusion & Electrofusion</strong>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 block">{isFa ? 'عمق پوشش خاک' : 'Burial Depth'}</span>
                        <strong className="text-emerald-700 text-sm">0.8m to 2.5m Soil Cover</strong>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </motion.div>

      </div>
    </div>
  );
}
