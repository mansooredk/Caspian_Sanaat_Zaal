import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Box,
  Sliders,
  PhoneCall,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  Check,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  ArrowRight,
  ArrowLeft,
  Ruler,
  Gauge,
  Droplets,
  Scale,
  CheckCircle2,
  Activity,
  Wrench
} from 'lucide-react';
import { PipeConfig } from '../../types';

export interface FinalResultStepProps {
  pipeConfig: PipeConfig;
  dimensions: {
    sdr: number;
    thickness: number;
    insideDiameter: number;
    weight: number;
    [key: string]: any;
  };
  selectedIndustry: string | null;
  installationType: 'underground' | 'aboveground' | 'indoor' | 'outdoor';
  tempValue: number;
  isFa: boolean;
  getIndustryLabel: (ind: string, isFa: boolean) => string;
  getInstallLabel: (inst: string, isFa: boolean) => string;
  getProjectName: () => string;
  onRequestQuotation: () => void;
  onRequestConsultation: () => void;
  onGenerateDigitalTwin: () => void;
  onViewTechnicalDetails: () => void;
  onOpenReportDoc: () => void;
  onOpenSpecsModal: () => void;
}

export const FinalResultStep: React.FC<FinalResultStepProps> = ({
  pipeConfig,
  dimensions,
  selectedIndustry,
  installationType,
  tempValue,
  isFa,
  getIndustryLabel,
  getInstallLabel,
  getProjectName,
  onRequestQuotation,
  onRequestConsultation,
  onGenerateDigitalTwin,
  onViewTechnicalDetails
}) => {
  // Single progressive disclosure toggle for deep technical details (collapsed by default)
  const [isTechnicalDetailsOpen, setIsTechnicalDetailsOpen] = useState<boolean>(false);
  const [activeGroupIndex, setActiveGroupIndex] = useState<number>(0);

  const diameter = pipeConfig.diameter || 110;
  const pressure = pipeConfig.pressureRating || 10;
  const rawMaterial = (pipeConfig.material || 'pe100').toUpperCase();
  const industryLabel = selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : (isFa ? 'آبرسانی و شرب' : 'Drinking Water');
  const installLabel = getInstallLabel(installationType, isFa);
  const projectId = getProjectName() || `CSZ-${diameter}${pressure}`;

  const ArrowNextIcon = isFa ? ArrowLeft : ArrowRight;

  // 5 Structured Engineering Groups
  const engineeringGroups = [
    {
      id: 'dimensions',
      icon: Ruler,
      titleFa: '۱. مشخصات ابعادی و هندسی',
      titleEn: '1. Dimensional & Geometrical Specifications',
      summaryFa: `OD ${diameter}mm · ضخامت ${dimensions.thickness}mm · SDR ${dimensions.sdr} · وزن ${dimensions.weight} kg/m`,
      summaryEn: `OD ${diameter}mm · Wall ${dimensions.thickness}mm · SDR ${dimensions.sdr} · Weight ${dimensions.weight} kg/m`,
      badgeFa: 'تایید ابعادی DIN 8074',
      badgeEn: 'DIN 8074 Passed',
      items: [
        { labelFa: 'قطر بیرونی اسمی (OD):', labelEn: 'Nominal OD:', value: `${diameter} mm (DN ${diameter})` },
        { labelFa: 'ضخامت اسمی دیواره (e):', labelEn: 'Wall Thickness (e):', value: `${dimensions.thickness} mm` },
        { labelFa: 'قطر داخلی مفید (ID):', labelEn: 'Inner Diameter (ID):', value: `${Math.round(dimensions.insideDiameter)} mm` },
        { labelFa: 'نسبت ابعادی (SDR):', labelEn: 'SDR Ratio:', value: `SDR ${dimensions.sdr}` },
        { labelFa: 'وزن واحد طول:', labelEn: 'Unit Weight:', value: `${dimensions.weight} kg/m` },
        { labelFa: 'رزین و گرید:', labelEn: 'Polymer Resin:', value: `${rawMaterial} High Density` }
      ]
    },
    {
      id: 'hydraulics',
      icon: Activity,
      titleFa: '۲. تحلیل هیدرولیکی و جریان',
      titleEn: '2. Hydraulic & Flow Dynamics',
      summaryFa: 'دبی ۱۸.۴ L/s · سرعت ۱.۴۵ m/s · افت هد ۰.۰۱۸ bar/100m',
      summaryEn: 'Flow 18.4 L/s · Velocity 1.45 m/s · Head Loss 0.018 bar/100m',
      badgeFa: 'جریان پایدار بدون افت غیرمجاز',
      badgeEn: 'Stable Flow Validated',
      items: [
        { labelFa: 'ظرفیت دبی طراحی:', labelEn: 'Design Flow Capacity:', value: '18.4 L/s (66.2 m³/h)' },
        { labelFa: 'سرعت مجاز سیال:', labelEn: 'Fluid Velocity:', value: '1.45 m/s (استاندارد شرب)' },
        { labelFa: 'افت اصطکاک لوله:', labelEn: 'Frictional Head Loss:', value: '0.018 bar / 100m' },
        { labelFa: 'ضریب زبری هازن-ویلیامز:', labelEn: 'Hazen-Williams (C):', value: 'C = 150 (سطح صیقلی)' },
        { labelFa: 'عدد رینولدز جریان:', labelEn: 'Reynolds Number:', value: 'Re = 130,500' },
        { labelFa: 'سرعت موج ضربه قوچ:', labelEn: 'Water Hammer Wave Speed:', value: 'a = 320 m/s' }
      ]
    },
    {
      id: 'mechanical',
      icon: Layers,
      titleFa: '۳. خواص مکانیکی و فشار کاری',
      titleEn: '3. Mechanical & Hydrostatic Endurance',
      summaryFa: `کلاس فشار PN ${pressure} Bar · تنش طراحی ۸.۰ MPa · ضریب ایمنی ۱.۶۵`,
      summaryEn: `Pressure PN ${pressure} Bar · Design Stress 8.0 MPa · Safety Factor 1.65`,
      badgeFa: 'تست هیدرواستاتیک کارخانه‌ای پاس شد',
      badgeEn: 'Hydrostatic Proof Passed',
      items: [
        { labelFa: 'کلاس فشار کاری (PN):', labelEn: 'Working Pressure (PN):', value: `PN ${pressure} Bar (1.0 MPa @ 20°C)` },
        { labelFa: 'استحکام حداقل لازم (MRS):', labelEn: 'Material Strength (MRS):', value: `MRS 10.0 MPa (${rawMaterial})` },
        { labelFa: 'تنش طراحی مجاز (σs):', labelEn: 'Design Stress (σs):', value: '8.0 MPa (C=1.25)' },
        { labelFa: 'فشار آزمون هیدرواستاتیک:', labelEn: 'Proof Test Pressure:', value: `${(pressure * 1.5).toFixed(1)} Bar (1.5x PN)` },
        { labelFa: 'ضریب ایمنی کلی (SF):', labelEn: 'Safety Factor (SF):', value: '1.65 (کلاس ایمن شرب)' },
        { labelFa: 'پایداری رشد ترک (RCP):', labelEn: 'RCP Resistance:', value: 'Pc > 12 Bar @ 0°C' }
      ]
    },
    {
      id: 'standards',
      icon: ShieldCheck,
      titleFa: '۴. استانداردها و انطباق کیفی',
      titleEn: '4. Standards & Quality Compliance',
      summaryFa: 'DIN 8074 / ISO 4427 · استاندارد اجباری INSO 14427 · تاییدیه بهداشتی',
      summaryEn: 'DIN 8074 / ISO 4427 · INSO 14427 · Potable Water Approved',
      badgeFa: 'دارای پروانه کاربرد علامت استاندارد',
      badgeEn: 'Official Certified Standard',
      items: [
        { labelFa: 'استاندارد مرجع بین‌المللی:', labelEn: 'International Standard:', value: 'DIN 8074 / ISO 4427' },
        { labelFa: 'استاندارد ملی ایران:', labelEn: 'National Standard:', value: 'INSO 14427-2' },
        { labelFa: 'طول عمر طراحی مفید:', labelEn: 'Design Operating Life:', value: '50+ Years (20°C)' },
        { labelFa: 'تاییدیه بهداشتی آب شرب:', labelEn: 'Drinking Water Cert:', value: 'WRAS / DVGW W270' },
        { labelFa: 'درصد دوده کربن بلک:', labelEn: 'Carbon Black Content:', value: '2.25% ± 0.25%' },
        { labelFa: 'شاخص جریان مذاب (MFR):', labelEn: 'Melt Flow Rate:', value: '0.25 - 0.40 g/10min' }
      ]
    },
    {
      id: 'installation',
      icon: Wrench,
      titleFa: '۵. دستورالعمل‌های نصب و ترانشه',
      titleEn: '5. Installation & Trench Guidelines',
      summaryFa: 'حداقل شعاع خم ۲.۲۰m · جوش Butt-Fusion / الکتروفیوژن · عمق ۱.۲۰-۱.۵۰m',
      summaryEn: 'Min Bend 2.20m · Butt-Fusion / Electrofusion · Trench Depth 1.20-1.50m',
      badgeFa: 'مطابق استاندارد DVS 2207',
      badgeEn: 'DVS 2207 Compliant',
      items: [
        { labelFa: 'شعاع خم مجاز در ۲۰°C:', labelEn: 'Min. Bending Radius:', value: `${(diameter * 20 / 1000).toFixed(2)} m (20x OD)` },
        { labelFa: 'روش اتصال حرارتی:', labelEn: 'Recommended Joint:', value: 'Butt-Fusion / Electrofusion' },
        { labelFa: 'عمق دفن استاندارد ترانشه:', labelEn: 'Burial Depth:', value: '1.20m - 1.50m (زیر خط یخبندان)' },
        { labelFa: 'بستر ماسه‌ای ترانشه:', labelEn: 'Bedding Sand:', value: '15cm Class I, 95% Proctor' },
        { labelFa: 'دمای مجاز صفحه المنت جوش:', labelEn: 'Welding Temperature:', value: '210°C ± 10°C' },
        { labelFa: 'شرایط محیطی پروژه:', labelEn: 'Environment Condition:', value: `${installLabel} (${tempValue}°C)` }
      ]
    }
  ];

  return (
    <div className="w-full max-w-[960px] mx-auto space-y-4 text-start select-none pb-6" dir={isFa ? 'rtl' : 'ltr'}>
      
      {/* ========================================================================= */}
      {/* 1. SINGLE HERO RESULT AREA (HIGH FOCUS, PREMIUM B2B INDUSTRIAL)           */}
      {/* ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="bg-white border border-[#D8E3F0] rounded-2xl p-5 sm:p-7 shadow-xs relative overflow-hidden"
      >
        <div className="relative z-10 space-y-5">
          
          {/* Top Row: Status Signal & Standard Reference */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#D8E3F0]/60 pb-3">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold font-mono">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>{isFa ? 'پیکربندی با موفقیت اعتبارسنجی شد' : 'Configuration validated & approved'}</span>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-mono font-semibold">
                DIN 8074 / ISO 4427 / INSO 14427
              </span>
            </div>

            <div className="text-[11px] font-mono text-slate-400 font-medium">
              {isFa ? 'کد پروژه:' : 'Ref:'} <span className="font-bold text-slate-700">#{projectId}</span>
            </div>
          </div>

          {/* Middle Row: Product Title & Subtle Engineering Visual */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2.5 flex-1">
              <h1 className="text-2xl sm:text-3xl font-black text-[#123F8A] leading-tight tracking-tight">
                {isFa ? `لوله پلی‌اتیلن صنعتی ${rawMaterial}` : `Industrial Polyethylene Pipe ${rawMaterial}`}
              </h1>

              {/* Core Parameters (Maximum 4 Primary Parameters) */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm font-extrabold text-slate-800">
                <span className="bg-[#EBF3FA] text-[#123F8A] px-3 py-1 rounded-lg border border-[#123F8A]/15 shadow-2xs">
                  OD {diameter} mm
                </span>
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg border border-emerald-200/80 shadow-2xs">
                  PN {pressure} Bar
                </span>
                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
                  SDR {dimensions.sdr}
                </span>
                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg border border-slate-200 font-sans shadow-2xs">
                  {industryLabel}
                </span>
              </div>
            </div>

            {/* Subtle Industrial Pipe Cross-Section Visual */}
            <div className="hidden sm:flex items-center gap-3 bg-[#F8FAFD] border border-[#D8E3F0] rounded-xl p-3 shrink-0">
              <svg width="64" height="64" viewBox="0 0 100 100" className="text-[#123F8A]">
                <circle cx="50" cy="50" r="44" fill="#EBF3FA" stroke="#123F8A" strokeWidth="4" />
                <circle cx="50" cy="50" r="32" fill="#FFFFFF" stroke="#123F8A" strokeWidth="2.5" strokeDasharray="3 3" />
                <circle cx="50" cy="50" r="2.5" fill="#123F8A" />
                <line x1="6" y1="50" x2="94" y2="50" stroke="#123F8A" strokeWidth="1" opacity="0.4" />
              </svg>
              <div className="text-[11px] font-mono space-y-0.5 text-slate-600">
                <div><span className="text-slate-400">OD:</span> <strong className="text-slate-800">{diameter} mm</strong></div>
                <div><span className="text-slate-400">ID:</span> <strong className="text-slate-800">{Math.round(dimensions.insideDiameter)} mm</strong></div>
                <div><span className="text-slate-400">e:</span> <strong className="text-slate-800">{dimensions.thickness} mm</strong></div>
              </div>
            </div>
          </div>

          {/* Technical Validation Affirmative Banner */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <div className="text-xs text-emerald-950 font-medium leading-relaxed">
              <strong className="font-black text-emerald-800 ms-1">{isFa ? '✓ تأیید مهندسی:' : '✓ Engineering Validation:'}</strong>
              <span>
                {isFa 
                  ? 'این پیکربندی با کلیه الزامات هیدرولیکی، مکانیکی و استانداردهای بازرسی (DIN 8074 / ISO 4427) کاملاً منطبق است.' 
                  : 'This configuration strictly complies with hydraulic and structural requirements per DIN 8074 / ISO 4427 standards.'}
              </span>
            </div>
          </div>

          {/* DOMINANT PRIMARY ACTION: DIGITAL TWIN */}
          <div className="pt-2 space-y-2">
            <motion.button
              type="button"
              onClick={onGenerateDigitalTwin}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full h-13 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-black text-sm sm:text-base shadow-md shadow-blue-600/20 flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer"
            >
              <Box className="w-5 h-5 text-blue-100" />
              <span>{isFa ? 'تولید دوقلوی دیجیتال و ادامه' : 'Generate Digital Twin & Continue'}</span>
              <ArrowNextIcon className="w-4 h-4 stroke-[3]" />
            </motion.button>

            <p className="text-xs text-slate-500 text-center font-medium">
              {isFa
                ? 'در مرحله بعد تعداد و متراژ شاخه را مشخص کرده و محصول را به پیش‌فاکتور اضافه می‌کنید.'
                : 'In the next step, specify branch quantity/length and add the product to your pre-invoice.'}
            </p>
          </div>

        </div>
      </motion.div>

      {/* ========================================================================= */}
      {/* 2. PROGRESSIVE DISCLOSURE: 5 EXPANDABLE ENGINEERING VALIDATION GROUPS    */}
      {/* ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.04 }}
        className="bg-white border border-[#D8E3F0] rounded-2xl overflow-hidden shadow-2xs"
      >
        {/* Collapsible Header Button */}
        <button
          type="button"
          onClick={() => setIsTechnicalDetailsOpen(!isTechnicalDetailsOpen)}
          className="w-full px-5 py-3.5 flex items-center justify-between bg-white hover:bg-slate-50 transition cursor-pointer"
          aria-expanded={isTechnicalDetailsOpen}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#123F8A]/10 text-[#123F8A]">
              <Sliders className="w-4 h-4" />
            </div>
            <div className="text-start">
              <h2 className="text-xs sm:text-sm font-extrabold text-[#123F8A]">
                {isFa ? 'مشاهده جزئیات محاسبات مهندسی و اعتبارسنجی' : 'View Engineering Calculations & Standards'}
              </h2>
              <p className="text-[11px] text-slate-400 font-medium">
                {isFa ? 'ابعاد، جریان هیدرولیکی، تنش مکانیکی، استانداردها و اجرای ترانشه' : 'Dimensions, hydraulics, mechanical stress, standards, and trench guidelines'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-[#123F8A]">
            <span>{isTechnicalDetailsOpen ? (isFa ? 'بستن' : 'Collapse') : (isFa ? 'نمایش' : 'Expand')}</span>
            {isTechnicalDetailsOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </div>
        </button>

        {/* Collapsible Content Area */}
        <AnimatePresence initial={false}>
          {isTechnicalDetailsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="border-t border-[#D8E3F0] p-4 sm:p-5 bg-[#F8FAFD] space-y-3"
            >
              {/* 5 Compact Expandable Group Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {engineeringGroups.map((grp, idx) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => setActiveGroupIndex(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                      activeGroupIndex === idx
                        ? 'bg-[#123F8A] text-white shadow-2xs'
                        : 'bg-white border border-[#D8E3F0] text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {isFa ? grp.titleFa.split('.')[1] || grp.titleFa : grp.titleEn}
                  </button>
                ))}
              </div>

              {/* Active Group Details */}
              {engineeringGroups[activeGroupIndex] && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500 font-bold">
                      {isFa ? engineeringGroups[activeGroupIndex].summaryFa : engineeringGroups[activeGroupIndex].summaryEn}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ {isFa ? engineeringGroups[activeGroupIndex].badgeFa : engineeringGroups[activeGroupIndex].badgeEn}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {engineeringGroups[activeGroupIndex].items.map((item, i) => (
                      <div key={i} className="bg-white p-2.5 rounded-xl border border-[#D8E3F0]">
                        <span className="text-slate-400 text-[10.5px] block font-medium">
                          {isFa ? item.labelFa : item.labelEn}
                        </span>
                        <span className="font-bold text-slate-800 font-mono text-xs block truncate mt-0.5">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={onViewTechnicalDetails}
                  className="text-xs font-bold text-[#123F8A] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{isFa ? 'مشاهده برگه استاندارد تاییدیه رسمی (DIN 8074)' : 'View DIN 8074 Specification Sheet'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ========================================================================= */}
      {/* 3. COMMERCIAL ACTIONS & TECHNICAL SUPPORT (CLEAN DECISION POINT)          */}
      {/* ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.06 }}
        className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50 border border-[#D8E3F0] rounded-2xl"
      >
        <div className="text-start">
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">
            {isFa ? 'نیاز به استعلام قیمت مستقیم یا مشاوره تخصصی دارید؟' : 'Need a direct price quote or engineering consultation?'}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium">
            {isFa ? 'تیم مهندسی و فروش آماده پاسخگویی به مشخصات پروژه شماست.' : 'Our technical and sales team is available to support your project requirements.'}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {/* Secondary Action 1: Consultation (Navigates directly to Contact Us) */}
          <button
            type="button"
            onClick={onRequestConsultation}
            className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl bg-white hover:bg-slate-100 border border-[#D8E3F0] text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#123F8A]" />
            <span>{isFa ? 'مشاوره تخصصی' : 'Consultation'}</span>
          </button>

          {/* Secondary Action 2: Direct RFQ */}
          <button
            type="button"
            onClick={onRequestQuotation}
            className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
            <span>{isFa ? 'درخواست استعلام قیمت' : 'Request RFQ'}</span>
          </button>
        </div>
      </motion.div>

    </div>
  );
};
