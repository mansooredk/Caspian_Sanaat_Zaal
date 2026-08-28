import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Lock, 
  Plus, 
  Minus, 
  Check, 
  Loader2,
  Box,
  Truck,
  Clock,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Layers
} from 'lucide-react';
import { PipeConfig, EngineeringOrderObject, EngineeringProduct, Page } from '../types';

interface EngineeringOrderBuilderProps {
  lang: 'en' | 'fa';
  pipeConfig: PipeConfig;
  onReturnToConfigurator?: () => void;
  onAddToQuotation?: (orderObj: EngineeringOrderObject) => void;
  customerInfo?: any;
  setCustomerInfo?: any;
  addProductToCart?: any;
  triggerAlert: (msg: string, type: 'success' | 'error' | 'info') => void;
  setCurrentPage: (page: Page) => void;
}

export const EngineeringOrderBuilder: React.FC<EngineeringOrderBuilderProps> = ({
  lang,
  pipeConfig,
  onReturnToConfigurator,
  onAddToQuotation,
  addProductToCart,
  triggerAlert,
  setCurrentPage
}) => {
  const isFa = lang === 'fa';

  // --------------------------------------------------------------------------
  // 1. APPROVED ENGINEERING SPECIFICATION (LOCKED DATA)
  // --------------------------------------------------------------------------
  const approvedEngineeringProduct = useMemo<EngineeringProduct>(() => {
    try {
      const saved = localStorage.getItem('caspian_approved_engineering_product');
      if (saved) {
        return JSON.parse(saved) as EngineeringProduct;
      }
    } catch (e) {
      console.error(e);
    }
    const defaultOd = pipeConfig?.diameter || 110;
    const defaultThickness = pipeConfig?.thickness || 10;
    const defaultPn = pipeConfig?.pressureRating || 16;
    const defaultMat = (pipeConfig?.material || 'pe100').toUpperCase();
    return {
      engineeringId: `ENG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      material: defaultMat,
      outerDiameter: defaultOd,
      pressureClass: defaultPn,
      sdr: `SDR ${(2 * defaultOd / (defaultThickness || 1)).toFixed(1)}`,
      wallThickness: defaultThickness,
      standard: pipeConfig?.standard || 'DIN 8074 / ISO 4427',
      safetyFactor: '1.65 SF',
      estimatedLifetime: '50+ Years',
      designTemperature: pipeConfig?.temperature || 20,
      fluidType: pipeConfig?.application || (isFa ? 'آب آشامیدنی / سیالات صنعتی' : 'Drinking / Industrial Water'),
      timestamp: new Date().toISOString()
    };
  }, [pipeConfig, isFa]);

  const od = approvedEngineeringProduct.outerDiameter;
  const thickness = approvedEngineeringProduct.wallThickness;
  const pn = approvedEngineeringProduct.pressureClass;
  const mat = String(approvedEngineeringProduct.material).toUpperCase();
  const sdr = String(approvedEngineeringProduct.sdr);
  const standard = approvedEngineeringProduct.standard;
  const projectCode = 'PRJ-2026-88';
  const productName = `${mat} Pipe OD ${od}mm PN ${pn}`;

  // --------------------------------------------------------------------------
  // 2. COMMERCIAL CONFIGURATION STATE (EDITABLE - PRODUCTION ONLY)
  // --------------------------------------------------------------------------
  const [orderingMethod, setOrderingMethod] = useState<'by_pipes' | 'by_length'>('by_pipes');
  const [pipeQuantity, setPipeQuantity] = useState<number>(pipeConfig?.quantity || 50);
  const [totalRequiredMeters, setTotalRequiredMeters] = useState<number>(600);

  const [lengthType, setLengthType] = useState<'6m' | '12m' | 'custom'>('12m');
  const [customLength, setCustomLength] = useState<number>(6);

  const [projectReserve, setProjectReserve] = useState<number>(5); // 0, 5, 10, -1 for custom
  const [customReserve, setCustomReserve] = useState<number>(5);

  const [packaging, setPackaging] = useState<'loose' | 'bundles' | 'pallets' | 'container'>('bundles');
  const [deliveryPriority, setDeliveryPriority] = useState<'standard' | 'express' | 'scheduled'>('standard');

  // Mobile Accordion Toggle State
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState<boolean>(false);

  // Transition Animation Sequence State
  const [animationStep, setAnimationStep] = useState<'idle' | 'ripple' | 'check' | 'locked' | 'flying'>('idle');

  // Effective Pipe Length Calculation
  const effectivePipeLength = useMemo(() => {
    if (lengthType === '6m') return 6;
    if (lengthType === '12m') return 12;
    return Math.max(1, Math.min(18, customLength || 6));
  }, [lengthType, customLength]);

  const activeReservePercent = projectReserve === -1 ? customReserve : projectReserve;

  // Real-time Production Calculations
  const calculations = useMemo(() => {
    let basePipeCount = 0;
    let baseTotalMeters = 0;

    if (orderingMethod === 'by_pipes') {
      basePipeCount = Math.max(1, pipeQuantity);
      baseTotalMeters = basePipeCount * effectivePipeLength;
    } else {
      const required = Math.max(1, totalRequiredMeters);
      basePipeCount = Math.ceil(required / effectivePipeLength);
      baseTotalMeters = required;
    }

    const reserveMeters = Math.round((baseTotalMeters * activeReservePercent) / 100);
    const finalTotalMeters = baseTotalMeters + reserveMeters;
    const finalPipeCount = Math.ceil(finalTotalMeters / effectivePipeLength);
    const roundedTotalLength = finalPipeCount * effectivePipeLength;
    const remainingCutLength = roundedTotalLength - baseTotalMeters;

    // Weight estimate (kg & tons)
    const density = mat.includes('STEEL') ? 7.85 : mat.includes('PVC') ? 1.4 : 0.95;
    const unitWeightKgPerM = (Math.PI * (od - thickness) * thickness * density) / 1000;
    const totalWeightKg = Math.round(roundedTotalLength * unitWeightKgPerM);
    const totalWeightTons = (totalWeightKg / 1000).toFixed(2);

    // Volume & Bundles
    const pipesPerBundle = od <= 110 ? 30 : od <= 225 ? 12 : od <= 400 ? 4 : 1;
    const bundleCount = Math.ceil(finalPipeCount / pipesPerBundle);
    const volumeM3 = ((Math.PI * Math.pow(od / 1000, 2) / 4) * roundedTotalLength * 1.35).toFixed(1);

    // Manufacturing Estimated Time
    const mfgTime = deliveryPriority === 'express'
      ? (isFa ? '۱ الی ۲ روز کاری (فوری)' : '1 - 2 Days (Express)')
      : deliveryPriority === 'scheduled'
      ? (isFa ? 'طبق زمان‌بندی پروژه' : 'As per Project Schedule')
      : (isFa ? '۳ الی ۵ روز کاری' : '3 - 5 Working Days');

    return {
      basePipeCount,
      baseTotalMeters,
      reserveMeters,
      finalPipeCount,
      roundedTotalLength,
      remainingCutLength,
      totalWeightKg,
      totalWeightTons,
      bundleCount,
      volumeM3,
      mfgTime
    };
  }, [orderingMethod, pipeQuantity, totalRequiredMeters, effectivePipeLength, activeReservePercent, od, thickness, mat, deliveryPriority, isFa]);

  // --------------------------------------------------------------------------
  // 3. ADD TO QUOTATION ANIMATION & DATA TRANSFER
  // --------------------------------------------------------------------------
  const handleAddToQuotation = () => {
    if (animationStep !== 'idle') return;

    // Start Animation Sequence
    setAnimationStep('ripple');

    setTimeout(() => {
      setAnimationStep('check');
    }, 350);

    setTimeout(() => {
      setAnimationStep('locked');
    }, 700);

    setTimeout(() => {
      setAnimationStep('flying');
    }, 1050);

    setTimeout(() => {
      // Complete Data Transfer Object
      const quotationItem: EngineeringOrderObject = {
        id: `RFQ-${Math.floor(100000 + Math.random() * 900000)}`,
        sessionId: `SESSION-${Date.now()}`,
        timestamp: new Date().toISOString(),
        status: 'submitted_for_quotation',
        engineeringConfig: pipeConfig,
        engineeringSpecs: {
          sdr,
          wallThickness: thickness,
          outerDiameter: od,
          pressureClassPN: pn,
          material: mat,
          fluidType: approvedEngineeringProduct.fluidType,
          installationMethod: 'Underground / Trenching',
          operatingTemperature: approvedEngineeringProduct.designTemperature,
          standards: [standard],
          safetyFactor: 1.65,
          estimatedLifetimeYears: 50,
          engineeringApproved: true
        },
        commercialConfig: {
          manufacturingLengthType: lengthType,
          customLengthMeters: customLength,
          orderingMethod,
          pipeQuantity,
          totalRequiredLengthMeters: totalRequiredMeters,
          calculatedPipeCount: calculations.finalPipeCount,
          roundedTotalLengthMeters: calculations.roundedTotalLength,
          remainingCutLengthMeters: calculations.remainingCutLength,
          packaging,
          additionalProcessing: {
            factoryCutting: false,
            endCapsInstalled: true,
            identificationLabels: true,
            customBatchNumber: false,
            pressureTestCertificate: true,
            qualityInspectionReport: true,
            materialCertificate: true
          },
          accessories: [],
          projectReservePercent: activeReservePercent,
          customReservePercent: customReserve,
          deliveryPriority,
          scheduledDeliveryDate: '',
          projectMetadata: {
            projectName: projectCode,
            internalReference: 'ENG-CONFIRMED',
            poReference: '',
            siteName: '',
            notes: ''
          }
        },
        physicalEstimates: {
          approximateWeightKg: calculations.totalWeightKg,
          approximateBundleCount: calculations.bundleCount,
          approximateShipmentVolumeM3: Number(calculations.volumeM3)
        }
      };

      if (onAddToQuotation) {
        onAddToQuotation(quotationItem);
      }

      if (addProductToCart) {
        const cartProduct = {
          id: `engineering-pipe-${Date.now()}`,
          titleFa: `لوله ${mat} قطر ${od}mm PN${pn} (${sdr})`,
          titleEn: `${mat} Pipe OD${od}mm PN${pn} (${sdr})`,
          descFa: `پروژه: ${projectCode} - متراژ کل: ${calculations.roundedTotalLength}m - ${calculations.finalPipeCount} شاخه`,
          descEn: `Project: ${projectCode} - Total: ${calculations.roundedTotalLength}m - ${calculations.finalPipeCount} Joints`,
          category: pipeConfig?.category || 'industrial',
          image: '/src/assets/images/hdpe_pipe_1.jpg',
          price: 0,
          unitFa: 'شاخه',
          unitEn: 'joint',
          featuresFa: ['تاییدیه کامل مهندسی', `مطابق ${standard}`, `رزرو تولید ${activeReservePercent}%`],
          featuresEn: ['Engineering Approved', `Certified ${standard}`, `Reserve ${activeReservePercent}%`]
        };

        addProductToCart(cartProduct, calculations.finalPipeCount, {
          diameter: od,
          thickness,
          length: effectivePipeLength,
          pressureRating: pn,
          material: mat,
          sdr,
          application: approvedEngineeringProduct.fluidType,
          totalLength: calculations.roundedTotalLength,
          packaging,
          deliveryPriority
        });
      }

      setAnimationStep('idle');
      triggerAlert(
        isFa ? 'محصول با موفقیت به پیش‌فاکتور اضافه شد.' : 'Product added to quotation successfully.',
        'success'
      );

      // Automatic Navigation to Quotation / Cart Page
      setCurrentPage('cart');
    }, 1500);
  };

  const handleBack = () => {
    if (onReturnToConfigurator) {
      onReturnToConfigurator();
    } else {
      setCurrentPage('configurator');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFCFF] text-slate-800 font-sans p-5 md:p-8 lg:p-12 selection:bg-[#123F8A]/10 pb-16" dir={isFa ? 'rtl' : 'ltr'}>
      
      {/* ===================================================================== */}
      {/* MINIMAL NAVIGATION HEADER                                            */}
      {/* ===================================================================== */}
      <nav className="max-w-[1440px] mx-auto bg-white rounded-[16px] border border-slate-200 px-5 sm:px-6 py-4 shadow-xs mb-7 lg:mb-12 flex items-center justify-between gap-4">
        
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer border border-slate-200"
        >
          <ArrowLeft className={`w-4 h-4 ${isFa ? 'rotate-180' : ''}`} />
          <span>{isFa ? 'بازگشت به گزارش مهندسی' : 'Back to Engineering'}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono font-bold text-slate-700">
            {isFa ? 'تاییدیه نهایی سفارش مهندسی' : 'Engineering Purchase Confirmation'}
          </span>
        </div>

      </nav>

      {/* ===================================================================== */}
      {/* MAIN CONTAINER (4 SECTIONS ONLY)                                     */}
      {/* ===================================================================== */}
      <main className="max-w-[1440px] mx-auto space-y-7 lg:space-y-12">

        {/* =================================================================== */}
        {/* SECTION 1: ENGINEERING PRODUCT SUMMARY (COMPACT & LOCKED ~20%)       */}
        {/* =================================================================== */}
        <section className="bg-white rounded-[16px] border border-slate-200 p-6 shadow-xs relative overflow-hidden space-y-5">
          
          {/* Locked Badge & Verification Notice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    ✓ {isFa ? 'تایید شده توسط مهندسی' : 'ENGINEERING APPROVED'}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {approvedEngineeringProduct.engineeringId}
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-black text-[#123F8A] mt-0.5">
                  {productName} ({sdr})
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs font-mono shrink-0">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>{isFa ? 'مشخصات فنی قفل شده' : 'Specification Locked'}</span>
            </div>
          </div>

          {/* Locked Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
            
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'کد پروژه' : 'Project'}</span>
              <strong className="text-slate-900 font-bold text-xs">{projectCode}</strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'آلیاژ / متریال' : 'Material'}</span>
              <strong className="text-[#123F8A] font-bold text-xs">{mat} Virgin</strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'قطر / ضخامت' : 'OD / Wall'}</span>
              <strong className="text-slate-900 font-bold text-xs">{od}mm / {thickness}mm</strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'رده فشار' : 'Pressure (PN)'}</span>
              <strong className="text-[#FF7A1A] font-bold text-xs">PN {pn} Bar</strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'استاندارد مرجع' : 'Compliance'}</span>
              <strong className="text-slate-800 font-bold text-[11px] truncate block">{standard}</strong>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <span className="text-[10px] text-emerald-700 block font-sans">{isFa ? 'ایمنی / عمر مفید' : 'Safety / Life'}</span>
              <strong className="text-emerald-800 font-bold text-xs block">{approvedEngineeringProduct.safetyFactor} ({approvedEngineeringProduct.estimatedLifetime})</strong>
            </div>

          </div>

          {/* Locked Verification Banner */}
          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs text-blue-900 font-medium">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#123F8A] shrink-0" />
              <span>
                {isFa
                  ? 'این پیکربندی مهندسی تایید شده و آماده سفارش تجاری می‌باشد.'
                  : 'This engineering configuration has been verified and is ready for commercial ordering.'}
              </span>
            </span>
          </div>

        </section>

        {/* =================================================================== */}
        {/* TWO-COLUMN LAYOUT FOR SECTION 2 & SECTION 3                        */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ----------------------------------------------------------------- */}
          {/* SECTION 2: COMMERCIAL CONFIGURATION (THE ONLY EDITABLE SECTION)  */}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-7 space-y-6">
            
            <section className="bg-white rounded-[24px] border border-slate-200 p-6 sm:p-8 shadow-xs space-y-7">
              
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base font-black text-[#123F8A]">
                  {isFa ? 'تنظیمات تولید و سفارش تجاری' : 'Commercial Production Configuration'}
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  {isFa ? 'تنها مقادیر تاثیرگذار بر فرایند تولید و بسته‌بندی را وارد نمایید.' : 'Configure parameters affecting factory production and shipping.'}
                </p>
              </div>

              {/* 1. ORDERING METHOD */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  {isFa ? 'روش تعیین مقدار سفارش' : 'Ordering Method'}
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderingMethod('by_pipes')}
                    className={`p-4 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      orderingMethod === 'by_pipes'
                        ? 'bg-[#123F8A]/5 border-[#123F8A] text-[#123F8A] shadow-2xs ring-2 ring-[#123F8A]/20'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-black text-sm">{isFa ? 'تعداد شاخه' : 'Number of Pipes'}</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {isFa ? 'ورود تعداد شاخه' : 'Specify joint count'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderingMethod('by_length')}
                    className={`p-4 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      orderingMethod === 'by_length'
                        ? 'bg-[#123F8A]/5 border-[#123F8A] text-[#123F8A] shadow-2xs ring-2 ring-[#123F8A]/20'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-black text-sm">{isFa ? 'متراژ کل' : 'Total Length'}</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {isFa ? 'ورود متراژ پروژه' : 'Specify total meters'}
                    </span>
                  </button>
                </div>

                {/* Input Stepper / Length Input */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  {orderingMethod === 'by_pipes' ? (
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{isFa ? 'تعداد شاخه درخواستی' : 'Joint Quantity'}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{effectivePipeLength}m {isFa ? 'به ازای هر شاخه' : 'per joint'}</span>
                      </div>

                      <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => setPipeQuantity(prev => Math.max(1, prev - 10))}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <input
                          type="number"
                          min={1}
                          value={pipeQuantity}
                          onChange={(e) => setPipeQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-20 text-center font-mono font-black text-sm text-slate-900 border-0 focus:outline-none focus:ring-0"
                        />

                        <button
                          type="button"
                          onClick={() => setPipeQuantity(prev => prev + 10)}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">{isFa ? 'متراژ کل مورد نیاز' : 'Total Required Meters'}</span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ≈ {calculations.basePipeCount} {isFa ? 'شاخه' : 'joints'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min={1}
                          value={totalRequiredMeters}
                          onChange={(e) => setTotalRequiredMeters(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 font-mono font-bold text-slate-900 text-sm focus:border-[#123F8A] focus:outline-none"
                        />
                        <span className="text-xs font-mono font-bold text-slate-500 shrink-0">{isFa ? 'متر' : 'Meters'}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>{isFa ? 'تعداد شاخه محاسباتی:' : 'Calculated joints:'} <strong className="text-[#123F8A]">{calculations.basePipeCount}</strong></span>
                    <span>{isFa ? 'برش باقی‌مانده:' : 'Remaining cut:'} <strong className="text-slate-800">{calculations.remainingCutLength}m</strong></span>
                  </div>
                </div>
              </div>

              {/* 2. PIPE LENGTH */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  {isFa ? 'طول شاخه (Pipe Length)' : 'Pipe Length'}
                </label>

                <div className="grid grid-cols-3 gap-3 font-mono text-xs">
                  {(['6m', '12m', 'custom'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setLengthType(type)}
                      className={`py-3 px-2 rounded-xl border text-center font-bold transition cursor-pointer ${
                        lengthType === type
                          ? 'bg-[#123F8A] text-white border-[#123F8A] shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {type === '6m' ? (isFa ? '۶ متری' : '6 Meters') : type === '12m' ? (isFa ? '۱۲ متری (استاندارد)' : '12 Meters') : (isFa ? 'سفارشی کارخانه' : 'Custom Factory')}
                    </button>
                  ))}
                </div>

                {lengthType === 'custom' && (
                  <div className="flex items-center gap-3 pt-1">
                    <input
                      type="number"
                      min={1}
                      max={18}
                      value={customLength}
                      onChange={(e) => setCustomLength(Number(e.target.value))}
                      className="w-28 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 text-xs focus:bg-white focus:border-[#123F8A] focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 font-mono">{isFa ? 'متر به ازای هر شاخه' : 'meters per joint (1-18m)'}</span>
                  </div>
                )}
              </div>

              {/* 3. PRODUCTION RESERVE */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  {isFa ? 'رزرو ضایعات و ترانشه (Production Reserve)' : 'Production Reserve'}
                </label>

                <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                  {[0, 5, 10, -1].map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setProjectReserve(res)}
                      className={`py-2.5 px-2 rounded-xl border text-center font-bold transition cursor-pointer ${
                        projectReserve === res
                          ? 'bg-[#123F8A] text-white border-[#123F8A]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {res === -1 ? (isFa ? 'سفارشی' : 'Custom') : `${res}%`}
                    </button>
                  ))}
                </div>

                {projectReserve === -1 && (
                  <div className="flex items-center gap-3 pt-1">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={customReserve}
                      onChange={(e) => setCustomReserve(Number(e.target.value))}
                      className="w-24 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 text-xs focus:bg-white focus:border-[#123F8A] focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 font-mono">% {isFa ? 'درصد رزرو ضایعات' : 'custom margin'}</span>
                  </div>
                )}
              </div>

              {/* 4. PACKAGING */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  {isFa ? 'نوع بسته‌بندی (Packaging)' : 'Packaging'}
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                  {[
                    { id: 'loose', labelFa: 'فله (Loose)', labelEn: 'Loose' },
                    { id: 'bundles', labelFa: 'بندیل (Bundle)', labelEn: 'Bundle' },
                    { id: 'pallets', labelFa: 'پالت (Pallet)', labelEn: 'Pallet' },
                    { id: 'container', labelFa: 'کانتینر (Container)', labelEn: 'Container' }
                  ].map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setPackaging(pack.id as any)}
                      className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                        packaging === pack.id
                          ? 'bg-[#123F8A]/10 text-[#123F8A] border-[#123F8A] ring-1 ring-[#123F8A]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {isFa ? pack.labelFa : pack.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. DELIVERY PRIORITY */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  {isFa ? 'اولیت ارسال و تحویل (Delivery Priority)' : 'Delivery Priority'}
                </label>

                <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                  {[
                    { id: 'standard', labelFa: 'استاندارد', labelEn: 'Standard' },
                    { id: 'express', labelFa: 'فوریت بالا', labelEn: 'Express' },
                    { id: 'scheduled', labelFa: 'زمان‌بندی پروژه‌ای', labelEn: 'Scheduled' }
                  ].map((del) => (
                    <button
                      key={del.id}
                      type="button"
                      onClick={() => setDeliveryPriority(del.id as any)}
                      className={`p-3 rounded-xl border text-center font-bold transition cursor-pointer ${
                        deliveryPriority === del.id
                          ? 'bg-[#FF7A1A]/10 text-[#FF7A1A] border-[#FF7A1A] ring-1 ring-[#FF7A1A]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {isFa ? del.labelFa : del.labelEn}
                    </button>
                  ))}
                </div>
              </div>

            </section>

          </div>

          {/* ----------------------------------------------------------------- */}
          {/* SECTION 3: LIVE PURCHASE SUMMARY (STICKY DESKTOP / MOBILE ACCORDION)*/}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            
            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-xs space-y-5">
              
              {/* Header Badge */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-mono font-bold text-[#123F8A] uppercase tracking-wider flex items-center gap-2">
                  <Box className="w-4 h-4 text-[#123F8A]" />
                  <span>{isFa ? 'خلاصه نهایی محاسبات' : 'Live Purchase Summary'}</span>
                </span>
                
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[10px] font-black border border-emerald-300">
                  READY FOR QUOTATION
                </span>
              </div>

              {/* Product Title Card */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 block">{isFa ? 'محصول انتخاب شده:' : 'Selected Pipe:'}</span>
                <strong className="text-sm font-black text-slate-900 block">
                  {mat} OD{od}mm PN{pn} ({sdr})
                </strong>
                <span className="text-[11px] text-slate-500 font-mono block">
                  {standard}
                </span>
              </div>

              {/* Mobile Accordion Toggle */}
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setIsMobileSummaryOpen(!isMobileSummaryOpen)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span>{isFa ? 'مشاهده تمام جزئیات محاسباتی' : 'View Full Metric Breakdown'}</span>
                  {isMobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Metrics Breakdown (Always visible on desktop, toggle on mobile) */}
              <div className={`space-y-3 text-xs font-mono ${isMobileSummaryOpen ? 'block' : 'hidden lg:block'}`}>
                
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'طول شاخه:' : 'Pipe Length:'}</span>
                  <strong className="text-slate-800">{effectivePipeLength} {isFa ? 'متر' : 'm'}</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'تعداد شاخه‌ها:' : 'Number of Pipes:'}</span>
                  <strong className="text-slate-900 text-sm font-black">{calculations.finalPipeCount} {isFa ? 'شاخه' : 'joints'}</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'متراژ کل نهایی:' : 'Total Length:'}</span>
                  <strong className="text-[#123F8A] text-sm font-black">{calculations.roundedTotalLength} {isFa ? 'متر' : 'meters'}</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'رزرو ضایعات:' : 'Reserve Margin:'}</span>
                  <strong className="text-slate-800">+{activeReservePercent}% ({calculations.reserveMeters}m)</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'بسته‌بندی:' : 'Packaging:'}</span>
                  <strong className="text-slate-800 capitalize">{packaging}</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'تخمین وزن کل:' : 'Estimated Weight:'}</span>
                  <strong className="text-slate-900 font-bold">{calculations.totalWeightTons} {isFa ? 'تن' : 'Tons'}</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'تخمین حجم حمل:' : 'Estimated Volume:'}</span>
                  <strong className="text-slate-800">~{calculations.volumeM3} m³</strong>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-slate-500">{isFa ? 'زمان‌بندی ساخت:' : 'Estimated Time:'}</span>
                  <strong className="text-slate-800 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF7A1A]" />
                    <span>{calculations.mfgTime}</span>
                  </strong>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-500">{isFa ? 'وضعیت مهندسی:' : 'Engineering Status:'}</span>
                  <strong className="text-emerald-700 flex items-center gap-1 font-bold">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>APPROVED</span>
                  </strong>
                </div>

              </div>

              {/* Large Ready Badge */}
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-widest block">STATUS</span>
                <strong className="text-xs sm:text-sm font-black text-emerald-800 block">
                  {isFa ? 'آماده صدور پیش‌فاکتور' : 'READY FOR QUOTATION'}
                </strong>
              </div>

              {/* ============================================================= */}
              {/* SECTION 4: PRIMARY ACTION AREA (DIRECTLY BELOW SUMMARY)       */}
              {/* Rules: Side-by-side on desktop (260px each), stacked vertical  */}
              {/* on mobile (100%), height 52px (h-[52px]), Primary + Secondary  */}
              {/* ============================================================= */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  
                  {/* Secondary Button: Back */}
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-full sm:w-[260px] h-[52px] px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-2xs shrink-0"
                  >
                    <ArrowLeft className={`w-4 h-4 text-slate-600 ${isFa ? 'rotate-180' : ''}`} />
                    <span>{isFa ? 'بازگشت به مهندسی' : 'Back to Engineering'}</span>
                  </button>

                  {/* Primary Button: Add To Quotation */}
                  <button
                    type="button"
                    disabled={animationStep !== 'idle'}
                    onClick={handleAddToQuotation}
                    className="w-full sm:w-[260px] h-[52px] px-4 rounded-xl bg-[#123F8A] hover:bg-[#0e3370] text-white font-black text-xs sm:text-sm transition cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-900/20 active:scale-95 disabled:opacity-75 relative overflow-hidden shrink-0"
                  >
                    {animationStep === 'ripple' && (
                      <motion.div 
                        initial={{ scale: 0, opacity: 0.8 }}
                        animate={{ scale: 2.5, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-blue-400 rounded-full"
                      />
                    )}

                    {animationStep === 'check' && (
                      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
                        <Check className="w-5 h-5 text-emerald-400" />
                        <span>{isFa ? 'بررسی تایید شد...' : 'Verified...'}</span>
                      </motion.div>
                    )}

                    {animationStep === 'locked' && (
                      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-amber-300" />
                        <span>{isFa ? 'قفل گردید...' : 'Locked...'}</span>
                      </motion.div>
                    )}

                    {animationStep === 'flying' && (
                      <motion.div initial={{ y: 0, opacity: 1 }} animate={{ y: -20, opacity: 0 }} className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-white animate-bounce" />
                        <span>{isFa ? 'انتقال...' : 'Transferring...'}</span>
                      </motion.div>
                    )}

                    {animationStep === 'idle' && (
                      <>
                        <Plus className="w-4 h-4 text-white" />
                        <span>{isFa ? 'افزودن به سبد خرید' : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>

                </div>
              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
};

export default EngineeringOrderBuilder;
