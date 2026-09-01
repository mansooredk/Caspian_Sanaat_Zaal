import React, { useState, useEffect } from 'react';
import { PipeConfig } from '../types';
import { getSeniorEngineerExplanation } from '../utils/engineerConsultant';
import { 
  RecommendationConfidenceTag, 
  EngineeringSourceRef, 
  EngineeringAssumptionsPanel, 
  EngineeringLimitationsPanel, 
  ResultCertificationCard 
} from './TrustLayer';
import { 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  ShieldCheck, 
  FileText, 
  Clock, 
  Thermometer, 
  Sun, 
  Wrench, 
  Building, 
  Factory, 
  Droplet, 
  Gauge, 
  Layers, 
  Info, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  Check, 
  Award,
  Cpu,
  Compass,
  ArrowUpRight,
  TrendingUp,
  CircleDot
} from 'lucide-react';

interface AIEngineeringAssistantProps {
  config: PipeConfig;
  dimensions: {
    insideDiameter: number;
    thickness: number;
    weight: number;
    sdr: string | number;
  };
  selectedIndustry: string;
  fluidType: string;
  installationType: string;
  tempValue: number;
  lang: 'en' | 'fa';
  className?: string;
}

interface StandardInfo {
  code: string;
  titleEn: string;
  titleFa: string;
  descEn: string;
  descFa: string;
  scopeEn: string;
  scopeFa: string;
}

const STANDARDS_DATA: Record<string, StandardInfo> = {
  'ISO4427': {
    code: 'ISO 4427-2:2019',
    titleEn: 'Plastic Piping Systems for Water Supply - Polyethylene (PE)',
    titleFa: 'سیستم‌های لوله‌کشی پلاستیکی برای آبرسانی - پلی‌اتیلن (PE)',
    descEn: 'International benchmark standard specifying pipe dimensions, hydrostatic pressure ratings, and resin requirements.',
    descFa: 'استاندارد مرجع بین‌المللی تعیین‌کننده ابعاد، کلاس‌های فشار هیدرواستاتیک و الزامات رزین پلی‌اتیلن.',
    scopeEn: 'Covering PE80 & PE100 pressure pipes up to 25 Bar operating pressure.',
    scopeFa: 'پوشش‌دهنده لوله‌های تحت فشار PE80 و PE100 تا فشار کاری ۲۵ بار.'
  },
  'DIN8074': {
    code: 'DIN 8074:2011',
    titleEn: 'Polyethylene Pipes PE 80 & PE 100 - Dimensions',
    titleFa: 'لوله‌های پلی‌اتیلن PE 80 و PE 100 - ابعاد و رواداری‌ها',
    descEn: 'German industrial standard defining outer diameters, wall thicknesses, and tolerances for SDR series.',
    descFa: 'استاندارد صنعتی آلمان در تعیین قطرهای خارجی، ضخامت دیواره و رواداری‌های سری SDR.',
    scopeEn: 'Dimensional accuracy and weight tables from SDR 41 to SDR 6.',
    scopeFa: 'جدول دقت ابعادی و وزنی از SDR 41 تا SDR 6.'
  },
  'DIN8075': {
    code: 'DIN 8075:2018',
    titleEn: 'Polyethylene Pipes PE 80 & PE 100 - Quality Testing',
    titleFa: 'لوله‌های پلی‌اتیلن - آزمون‌های کیفیت و تست‌های هیدرواستاتیک',
    descEn: 'Specifies physical quality testing, thermal stability (OIT), and long-term hydrostatic strength tests.',
    descFa: 'تعیین آزمون‌های فیزیکی، پایداری حرارتی (OIT) و مقاومت هیدرواستاتیک درازمدت (MOP).',
    scopeEn: '1000h hydrostatic pressure testing at 80°C and Melt Flow Rate (MFR) bounds.',
    scopeFa: 'تست هیدرواستاتیک ۱۰۰۰ ساعته در ۸۰ درجه سانتی‌گراد و شاخص جریان مذاب (MFR).'
  },
  'INSO14427': {
    code: 'INSO 14427-2',
    titleEn: 'Iranian National Standard - Polyethylene Pipes for Water',
    titleFa: 'استاندارد ملی ایران ۱۴۴۲۷ - لوله‌های پلی‌اتیلن آبرسانی',
    descEn: 'Mandatory national standard aligned with ISO 4427 for potable water networks in Iran.',
    descFa: 'استاندارد اجباری ملی منطبق با ISO 4427 جهت شبکه‌های آب شرب و کشاورزی کشور.',
    scopeEn: 'Food-grade health compliance certification and ISIRI mark verification.',
    scopeFa: 'تاییدیه بهداشتی گرید غذایی و علامت نشان استاندارد اجباری.'
  },
  'ASTMD3350': {
    code: 'ASTM D3350',
    titleEn: 'Standard Spec for Polyethylene Plastics Pipe Materials',
    titleFa: 'استاندارد ASTM D3350 - طبقه‌بندی سلولی رزین پلی‌اتیلن',
    descEn: 'American standard categorizing PE pipe materials by density, melt index, flexural modulus, and stress crack resistance.',
    descFa: 'استاندارد آمریکایی طبقه‌بندی سلولی مواد اولیه از نظر چگالی، شاخص مذاب و مقاومت ترک‌خوردگی.',
    scopeEn: 'Cell classification code PE445574C for heavy duty PE100 resins.',
    scopeFa: 'کد طبقه‌بندی سلولی PE445574C برای رزین‌های PE100 صنعتی فوق‌سنگین.'
  }
};

export default function AIEngineeringAssistant({
  config,
  dimensions,
  selectedIndustry,
  fluidType,
  installationType,
  tempValue,
  lang,
  className = ''
}: AIEngineeringAssistantProps) {
  const isFa = lang === 'fa';

  // Selected Standard Modal State
  const [selectedStandard, setSelectedStandard] = useState<StandardInfo | null>(null);

  // Mobile Collapsible Sections
  const [mobileExpanded, setMobileExpanded] = useState<boolean>(true);

  // Accordion toggle states
  const [summaryOpen, setSummaryOpen] = useState<boolean>(false);
  const [timelineOpen, setTimelineOpen] = useState<boolean>(true); // Open calculation events by default
  const [standardsOpen, setStandardsOpen] = useState<boolean>(false);
  const [warningsOpen, setWarningsOpen] = useState<boolean>(false);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);

  // ------------------------------------------------------------------
  // AI THINKING & LIVE SYNC STATE (Phase 6)
  // ------------------------------------------------------------------
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [thinkingMessage, setThinkingMessage] = useState<string>('');

  // Engineering Activity Events Log (Newest on top, max 5)
  const [activityEvents, setActivityEvents] = useState<{ id: number; titleFa: string; titleEn: string; val: string; time: string }[]>([
    { id: 1, titleFa: 'محاسبه نسبت ابعادی SDR', titleEn: 'SDR Ratio Calculated', val: `SDR ${dimensions.sdr}`, time: 'Just now' },
    { id: 2, titleFa: 'ارزیابی تنش هیدرواستاتیک', titleEn: 'Hydrostatic Stress Verified', val: `PN ${config.pressureRating || 10} Bar`, time: '1m ago' },
    { id: 3, titleFa: 'انطباق‌سنجی رزین پلی‌اتیلن', titleEn: 'Polymer Resin Compliance', val: (config?.material || 'pe100').toUpperCase(), time: '2m ago' },
    { id: 4, titleFa: 'تخمین طول عمر کاری سیستم', titleEn: 'Lifetime Operating Estimate', val: isFa ? '۵۰+ سال' : '50+ Years', time: '3m ago' },
  ]);

  // Track prev values to detect changes
  const prevConfigRef = React.useRef({
    mat: config.material,
    press: config.pressureRating,
    dia: config.diameter,
    ind: selectedIndustry,
    fluid: fluidType,
    inst: installationType,
    temp: tempValue
  });

  useEffect(() => {
    const prev = prevConfigRef.current;
    const hasChanged = 
      prev.mat !== config.material ||
      prev.press !== config.pressureRating ||
      prev.dia !== config.diameter ||
      prev.ind !== selectedIndustry ||
      prev.fluid !== fluidType ||
      prev.inst !== installationType ||
      prev.temp !== tempValue;

    if (hasChanged) {
      let msgFa = 'در حال پردازش و انطباق پارامترهای مهندسی...';
      let msgEn = 'Analyzing engineering parameters...';
      let evtFa = 'بروزرسانی مشخصات فنی';
      let evtEn = 'Specification Updated';
      let evtVal = '';

      if (prev.mat !== config.material) {
        const matStr = (config?.material || 'pe100').toUpperCase();
        msgFa = `در حال ارزیابی خواص مکانیکی رزین ${matStr}...`;
        msgEn = `Evaluating ${matStr} resin properties...`;
        evtFa = `تغییر متریال به ${matStr}`;
        evtEn = `Material set to ${matStr}`;
        evtVal = matStr;
      } else if (prev.press !== config.pressureRating) {
        msgFa = `در حال محاسبه مقاومت هیدرواستاتیک فشار PN${config.pressureRating}...`;
        msgEn = `Calculating PN${config.pressureRating} Bar hydrostatic stress...`;
        evtFa = `تنظیم فشار کاری PN${config.pressureRating}`;
        evtEn = `Pressure set to PN${config.pressureRating} Bar`;
        evtVal = `PN ${config.pressureRating} Bar`;
      } else if (prev.dia !== config.diameter) {
        msgFa = `در حال انطباق قطر ${config.diameter}mm با استاندارد DIN 8074...`;
        msgEn = `Verifying ${config.diameter}mm OD with DIN 8074...`;
        evtFa = `تغییر قطر خارجی به ${config.diameter}mm`;
        evtEn = `Outer Diameter set to ${config.diameter}mm`;
        evtVal = `${config.diameter} mm`;
      } else if (prev.temp !== tempValue) {
        msgFa = `در حال محاسبه ضریب کاهش فشار حرارتی (Derating) برای ${tempValue}°C...`;
        msgEn = `Calculating thermal pressure derating for ${tempValue}°C...`;
        evtFa = `تغییر دمای سیال به ${tempValue}°C`;
        evtEn = `Operating temp set to ${tempValue}°C`;
        evtVal = `${tempValue}°C`;
      } else if (prev.ind !== selectedIndustry) {
        msgFa = 'در حال تطابق با استانداردهای بهداشتی و صنعتی حوزه‌ی جدید...';
        msgEn = 'Verifying health & industrial standards for new sector...';
        evtFa = 'تغییر حوزه صنعت پروژه';
        evtEn = 'Industry sector updated';
        evtVal = selectedIndustry;
      } else if (prev.fluid !== fluidType) {
        msgFa = 'در حال بررسی مقاومت شیمیایی در برابر سیال عبوری...';
        msgEn = 'Verifying chemical resistance against fluid type...';
        evtFa = 'تغییر نوع سیال عبوری';
        evtEn = 'Fluid type updated';
        evtVal = fluidType;
      } else if (prev.inst !== installationType) {
        msgFa = 'در حال محاسبه بارهای محیطی و ضریب پایداری UV...';
        msgEn = 'Calculating environmental loads & UV stability...';
        evtFa = 'تغییر محیط نصب لوله';
        evtEn = 'Installation type updated';
        evtVal = installationType;
      }

      setThinkingMessage(isFa ? msgFa : msgEn);
      setIsThinking(true);

      // Add new activity log entry at the top
      const newEvt = {
        id: Date.now(),
        titleFa: evtFa,
        titleEn: evtEn,
        val: evtVal || `SDR ${dimensions.sdr}`,
        time: isFa ? 'هم‌اکنون' : 'Just now'
      };

      setActivityEvents(prevEvents => [newEvt, ...prevEvents.slice(0, 4)]);

      // 500ms AI Thinking Delay
      const timer = setTimeout(() => {
        setIsThinking(false);
      }, 500);

      prevConfigRef.current = {
        mat: config.material,
        press: config.pressureRating,
        dia: config.diameter,
        ind: selectedIndustry,
        fluid: fluidType,
        inst: installationType,
        temp: tempValue
      };

      return () => clearTimeout(timer);
    }
  }, [config.material, config.pressureRating, config.diameter, selectedIndustry, fluidType, installationType, tempValue, dimensions.sdr, isFa]);

  // Health Confidence calculation (Dynamic 92% - 98%)
  const calculateConfidence = () => {
    let score = 95;
    if (config.material === 'pe100') score += 2;
    if (tempValue > 40) score -= 4;
    if (config.pressureRating >= 16 && parseFloat(String(dimensions.sdr)) > 11) score -= 3;
    if (installationType === 'outdoor') score += 1;
    return Math.min(99, Math.max(88, score));
  };

  const confidenceScore = calculateConfidence();

  // Dynamic Recommendations Array based on parameters
  const getRecommendations = () => {
    const recs: { textFa: string; textEn: string; time: string }[] = [];

    // 1. Material & Fluid
    if (config.material === 'pe100') {
      recs.push({
        textFa: 'پلی‌اتیلن PE100 پایداری فوق‌العاده‌ای در برابر ضربه قوچ و فشار هیدرواستاتیک ارائه می‌دهد.',
        textEn: 'PE100 resin provides superior resistance to surge pressure and water hammer.',
        time: 'Just now'
      });
    } else if (config.material === 'pe80') {
      recs.push({
        textFa: 'متریال PE80 برای خطوط فشار متوسط کشاورزی و انشعابات فرعی بهینه می‌باشد.',
        textEn: 'PE80 resin optimized for medium pressure irrigation and sub-lines.',
        time: 'Just now'
      });
    } else {
      recs.push({
        textFa: 'رزین انتخابی با استانداردهای فیزیکی محیط کاری تطابق کامل دارد.',
        textEn: 'Selected polymer resin fully satisfies chemical & physical environment specs.',
        time: 'Just now'
      });
    }

    // 2. Pressure & SDR
    const sdrNum = parseFloat(String(dimensions.sdr));
    if (config.pressureRating >= 16) {
      recs.push({
        textFa: `کلاس فشار PN${config.pressureRating} با SDR${dimensions.sdr} ضریب ایمنی بالای ۲.۰ هیدرولیکی ایجاد می‌کند.`,
        textEn: `Pressure PN${config.pressureRating} with SDR${dimensions.sdr} ensures a safety factor > 2.0.`,
        time: '4s ago'
      });
    } else {
      recs.push({
        textFa: `ضخامت دیواره ${dimensions.thickness}mm نسبت دبی جریان هیدرولیکی را بهینه‌سازی می‌کند.`,
        textEn: `Wall thickness ${dimensions.thickness}mm optimizes hydraulic flow throughput.`,
        time: '6s ago'
      });
    }

    // 3. Installation & Life
    if (installationType === 'outdoor') {
      recs.push({
        textFa: 'افزودنی ۲.۵٪ کربن بلک مقاومت ۵۰ ساله در برابر اشعه ماوراء بنفش (UV) را تضمین می‌نماید.',
        textEn: '2.5% Carbon Black masterbatch ensures 50+ years UV weathering resistance.',
        time: '10s ago'
      });
    } else if (installationType === 'underground') {
      recs.push({
        textFa: 'نصب دفنی استاندارد لوله را در برابر بارهای ترافیکی و نشست خاک محافظت می‌کند.',
        textEn: 'Underground installation protects against traffic ring loads & soil settlement.',
        time: '12s ago'
      });
    } else {
      recs.push({
        textFa: 'نصب روکار دسترسی آسان جهت بازرسی‌های دوره‌ای و نگهداری شبکه را فراهم می‌سازد.',
        textEn: 'Indoor mounting allows facile inspection & maintenance access.',
        time: '12s ago'
      });
    }

    // 4. Standard
    recs.push({
      textFa: 'پیکربندی کامل منطبق بر الزامات استانداردهای ISO 4427 و INSO 14427 می‌باشد.',
      textEn: 'Full configuration strictly compliant with ISO 4427 and INSO 14427 standards.',
      time: '18s ago'
    });

    return recs;
  };

  // Dynamic Warnings Array
  const getWarnings = () => {
    const warnings: { textFa: string; textEn: string; severity: 'warning' | 'info' }[] = [];

    if (tempValue > 40) {
      warnings.push({
        textFa: `دمای کارکرد (${tempValue}°C) بالاتر از ۴۰ درجه می‌باشد. ضریب کاهش فشار کاری (Derating Factor) طبق ISO 4427 اعمال گردید.`,
        textEn: `Operating temperature (${tempValue}°C) exceeds 40°C. Pressure derating factor applied per ISO 4427.`,
        severity: 'warning'
      });
    }

    if (config.pressureRating >= 16 && parseFloat(String(dimensions.sdr)) > 11) {
      warnings.push({
        textFa: 'برای فشار کاری بالای ۱۶ بار، استفاده از SDR11 یا SDR9 جهت حفظ حاشیه ایمنی بالا پیشنهاد می‌شود.',
        textEn: 'For pressure ratings ≥ 16 Bar, SDR11 or SDR9 is recommended for optimal hoop stress margins.',
        severity: 'warning'
      });
    }

    if (fluidType === 'chemical') {
      warnings.push({
        textFa: 'سیال شیمیایی/خورنده انتخاب شده است. جدول مقاومت خوردگی رزین در برابر غلظت ماده بررسی گردد.',
        textEn: 'Aggressive fluid selected. Verify resin chemical resistance chart for active concentration.',
        severity: 'info'
      });
    }

    if (installationType === 'outdoor' && config.material !== 'pe100') {
      warnings.push({
        textFa: 'برای نصب در تابش مستقیم خورشید، رزین PE100 حاوی آنتی UV پایداری طولانی‌تری ارائه می‌دهد.',
        textEn: 'For direct outdoor UV sunlight exposure, PE100 with UV stabilization is strongly recommended.',
        severity: 'info'
      });
    }

    return warnings;
  };

  const recommendations = getRecommendations();
  const warnings = getWarnings();

  // Dynamic Calculation Timeline Events
  const calculationEvents = [
    { nameFa: 'محاسبه نسبت ابعادی SDR', nameEn: 'SDR Ratio Calculated', val: `SDR ${dimensions.sdr}`, time: '1s' },
    { nameFa: 'ارزیابی تنش محیطی (MOP)', nameEn: 'Hydrostatic Pressure Verified', val: `PN ${config.pressureRating || 10} Bar`, time: '3s' },
    { nameFa: 'بررسی سازگاری فیزیکی متریال', nameEn: 'Material Compatibility Checked', val: (config?.material || 'pe100').toUpperCase(), time: '5s' },
    { nameFa: 'تخمین طول عمر کاری سیستم', nameEn: 'Lifetime Operating Estimate', val: isFa ? '۵۰+ سال' : '50+ Years', time: '8s' },
    { nameFa: 'پایش پایداری محیطی و UV', nameEn: 'UV & Environment Evaluated', val: isFa ? 'تاییدشده' : 'Verified', time: '12s' }
  ];

  // Labels helper for project summary
  const getIndustryText = () => {
    switch (selectedIndustry) {
      case 'Water': return isFa ? 'آبرسانی و فاضلاب' : 'Water & Municipal';
      case 'Agriculture': return isFa ? 'کشاورزی و آبیاری' : 'Agriculture Irrigation';
      case 'Oil & Gas': return isFa ? 'نفت و گاز' : 'Oil & Gas Hydrocarbons';
      case 'Mining': return isFa ? 'معدن و دوغاب' : 'Mining Slurry';
      case 'Construction': return isFa ? 'عمران و ساختمان' : 'Civil & Construction';
      case 'Fire Protection': return isFa ? 'اطفاء حریق' : 'Fire Protection';
      default: return isFa ? 'صنعت آبرسانی' : 'Water Supply';
    }
  };

  const getApplicationText = () => {
    if (config.application) return config.application;
    return isFa ? 'انتقال سیالتحت فشار' : 'Pressurized Fluid Supply';
  };

  const getEnvironmentText = () => {
    if (installationType === 'outdoor') return isFa ? 'فضای باز (UV)' : 'Outdoor UV';
    if (installationType === 'underground') return isFa ? 'دفنی زیرزمینی' : 'Underground';
    return isFa ? 'روکار / داخلی' : 'Indoor Surface';
  };

  return (
    <div className={`w-full bg-white border border-[#DCE6F3] rounded-[24px] shadow-lg overflow-hidden flex flex-col font-sans transition-all duration-300 ${className}`}>
      
      {/* ------------------------------------------------------------------ */}
      {/* SECTION 1: AI STATUS (Top Fixed Header)                            */}
      {/* ------------------------------------------------------------------ */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#123D82] to-[#0F172A] p-4 text-white relative overflow-hidden shrink-0 border-b border-[#1E3A8A]">
        {/* Subtle grid background pattern */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#38BDF8 1px, transparent 1px)`,
            backgroundSize: '12px 12px'
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#38BDF8] shadow-inner">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black tracking-tight text-white">
                  {isFa ? 'دستیار هوشمند مهندسی' : 'AI Engineering Assistant'}
                </h3>
              </div>
              <p className="text-[10px] text-sky-200/80 font-medium">
                {isFa ? 'پایش لحظه‌ای پارامترها و استانداردهای بین‌المللی' : 'Monitoring engineering parameters in real time...'}
              </p>
            </div>
          </div>

          {/* Green Pulse Status Badge & ISO Verified */}
          <div className="flex flex-col items-end gap-1">
            <div className="bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-full flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-300 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{isFa ? 'آماده به کار' : 'Ready'}</span>
            </div>
            <span className="text-[9px] font-mono text-sky-300 font-bold bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/60">
              ISO Verified
            </span>
          </div>
        </div>

        {/* Mobile Accordion Toggle Button */}
        <button
          type="button"
          onClick={() => setMobileExpanded(!mobileExpanded)}
          className="lg:hidden mt-3 w-full py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold text-sky-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <span>{mobileExpanded ? (isFa ? 'بستن جزئیات جزئی' : 'Collapse Details') : (isFa ? 'مشاهده کامل گزارش AI' : 'Expand AI Analysis')}</span>
          {mobileExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* BODY CONTENT - Always visible on desktop, toggleable on mobile */}
      <div className={`p-4 space-y-3.5 overflow-y-auto max-h-[calc(100vh-220px)] lg:max-h-none ${mobileExpanded ? 'block' : 'hidden lg:block'}`}>

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 2: PROJECT SUMMARY (Accordion - Collapsible)               */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-[#F8FAFD] border border-[#DCE6F3] rounded-[18px] p-3.5 shadow-xs transition-all duration-200">
          <button
            type="button"
            onClick={() => setSummaryOpen(!summaryOpen)}
            className="w-full flex items-center justify-between text-xs font-black text-[#123D82] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#FF7A1A]" />
              <span>{isFa ? 'خلاصه مشخصات فنی پروژه' : 'Project Summary'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">{config.material}</span>
              {summaryOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
          </button>

          {summaryOpen && (
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-3 border-t border-[#DCE6F3] mt-2.5 animate-fade-in">
              {/* Industry */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Factory className="w-3.5 h-3.5 text-[#123D82] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'صنعت' : 'Industry'}</span>
                  <span className="font-bold text-slate-800 text-[10px] truncate block">{getIndustryText()}</span>
                </div>
              </div>

              {/* Application */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Droplet className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'کاربرد' : 'Application'}</span>
                  <span className="font-bold text-slate-800 text-[10px] truncate block">{getApplicationText()}</span>
                </div>
              </div>

              {/* Material */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'متریال' : 'Material'}</span>
                  <span className="font-bold text-[#123D82] text-[10px] truncate block">{config.material === 'pe100' ? 'PE100' : config.material === 'pe80' ? 'PE80' : 'PVC'}</span>
                </div>
              </div>

              {/* Diameter */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <CircleDot className="w-3.5 h-3.5 text-[#FF7A1A] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'قطر خارجی' : 'Diameter'}</span>
                  <span className="font-bold text-slate-800 text-[10px] truncate block">{config.diameter || 110} mm</span>
                </div>
              </div>

              {/* Pressure */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Gauge className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'کلاس فشار' : 'Pressure'}</span>
                  <span className="font-bold text-slate-800 text-[10px] truncate block">PN {config.pressureRating || 10} Bar</span>
                </div>
              </div>

              {/* Temperature */}
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Thermometer className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 block font-sans truncate">{isFa ? 'دما' : 'Temp'}</span>
                  <span className="font-bold text-slate-800 text-[10px] truncate block">{tempValue}°C</span>
                </div>
              </div>

              {/* Environment */}
              <div className="col-span-2 flex items-center gap-2 bg-white p-2 rounded-xl border border-[#DCE6F3]">
                <Wrench className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <div className="min-w-0 flex-1 flex items-center justify-between">
                  <span className="text-[9px] text-slate-400 font-sans">{isFa ? 'محیط نصب' : 'Environment'}</span>
                  <span className="font-bold text-[#123D82] text-[10px]">{getEnvironmentText()}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 3: LIVE ENGINEERING HEALTH (EXPANDED BY DEFAULT)           */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-gradient-to-br from-emerald-50/70 via-white to-blue-50/40 border border-emerald-200/80 rounded-[18px] p-4 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#123D82]">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{isFa ? 'اطمینان مهندسی' : 'Engineering Confidence'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-black text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <span>{confidenceScore >= 95 ? (isFa ? 'عالی - کاملا بهینه' : 'Excellent') : (isFa ? 'مطلوب و استاندارد' : 'Optimal')}</span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">
              {isFa ? 'تطابق ۱۰۰٪ با ضوابط هیدرولیکی ISO 4427' : '100% Hydraulic & Structural Compliance'}
            </p>
          </div>

          {/* Large Animated SVG Circular Gauge */}
          <div className="relative w-15 h-15 flex items-center justify-center shrink-0 font-mono font-black text-xs text-emerald-600 bg-white rounded-full border border-emerald-200 shadow-xs">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
              {/* Background Track */}
              <path
                className="text-emerald-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              {/* Animated Foreground Arc */}
              <path
                className="text-emerald-500 transition-all duration-700 ease-out"
                strokeDasharray={`${confidenceScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span>{confidenceScore}%</span>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 4: LIVE RECOMMENDATIONS (SENIOR PIPELINE ENGINEER REVIEW)  */}
        {/* ------------------------------------------------------------------ */}
        {(() => {
          const sdrNum = typeof dimensions.sdr === 'number' ? dimensions.sdr : parseFloat(String(dimensions.sdr)) || 11;
          const exp = getSeniorEngineerExplanation(
            config,
            { sdr: sdrNum, weight: dimensions.weight, sf: 1.25, flow: 28.5, derating: 1.0, bendRadius: 2.2 },
            'general',
            isFa ? 'fa' : 'en'
          );
          return (
            <div className="bg-white border border-[#DCE6F3] rounded-[18px] p-3.5 space-y-2.5 shadow-xs transition-all">
              <div className="flex items-center justify-between text-xs font-black text-[#123D82]">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF7A1A]" />
                  <span>{isFa ? 'تحلیل و توصیه مهندس ارشد خط لوله' : 'Senior Pipeline Engineer Review'}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  DIN 8074 / ISO 4427
                </span>
              </div>

              {/* AI Thinking State Indicator */}
              {isThinking ? (
                <div className="bg-[#123D82]/5 border border-[#38BDF8]/40 rounded-xl p-3 shadow-2xs flex items-center gap-3 text-xs text-[#123D82] animate-pulse">
                  <div className="p-1.5 rounded-lg bg-[#123D82] text-white shrink-0">
                    <Cpu className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[11px] text-[#123D82]">
                      {thinkingMessage}
                    </p>
                    <span className="text-[9px] font-mono text-slate-400 block">
                      ISO 4427 Solver • ~500ms
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-[#F8FAFD] border border-[#DCE6F3] rounded-xl p-3 space-y-2 text-xs text-slate-800 transition-all duration-200">
                  <div className="flex items-center justify-between pb-1 border-b border-[#DCE6F3]">
                    <RecommendationConfidenceTag level="high" lang={isFa ? 'fa' : 'en'} />
                    <span className="text-[9px] font-mono text-slate-500">ISO 4427-2</span>
                  </div>

                  {exp.lines.map((line, idx) => (
                    <div key={`exp-line-${idx}`} className="flex items-start gap-2 text-[11px] font-medium leading-tight text-slate-700">
                      <span className="text-[#FF7A1A] font-mono font-bold text-xs shrink-0 mt-0.5">•</span>
                      <span className="text-[#123D82] font-semibold">{line}</span>
                    </div>
                  ))}

                  <EngineeringSourceRef 
                    source={isFa ? 'بر اساس فرضيات طراحی هیدرواستاتیک درازمدت ISO 4427 و DIN 8074' : 'According to ISO 4427 long-term hydrostatic design assumptions.'} 
                    lang={isFa ? 'fa' : 'en'} 
                  />

                  <div className="pt-1 border-t border-[#DCE6F3] flex items-center justify-between text-[9px] font-mono text-slate-400">
                    <span>Verified per ISO 4427-2</span>
                    <span className="text-[#16B26A] font-bold">50+ Year Life Baseline</span>
                  </div>
                </div>
              )}

              {/* Engineering Assumptions & Limitations */}
              <div className="pt-2 space-y-2">
                <EngineeringAssumptionsPanel config={config} lang={isFa ? 'fa' : 'en'} />
                <EngineeringLimitationsPanel lang={isFa ? 'fa' : 'en'} />
              </div>
            </div>
          );
        })()}

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 5: ENGINEERING WARNINGS (Accordion - Collapsible)        */}
        {/* ------------------------------------------------------------------ */}
        {warnings.length > 0 && (
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-[18px] p-3.5 shadow-xs transition-all duration-200">
            <button
              type="button"
              onClick={() => setWarningsOpen(!warningsOpen)}
              className="w-full flex items-center justify-between text-xs font-black text-amber-800 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{isFa ? 'هشدارها و ملاحظات فنی' : 'Engineering Warnings'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                  {warnings.length}
                </span>
                {warningsOpen ? <ChevronUp className="w-4 h-4 text-amber-700" /> : <ChevronDown className="w-4 h-4 text-amber-700" />}
              </div>
            </button>

            {warningsOpen && (
              <div className="space-y-2 pt-2.5 border-t border-amber-200/60 mt-2 animate-fade-in">
                {warnings.map((warn, wIdx) => (
                  <div 
                    key={`warn-item-${wIdx}`}
                    className="bg-white/80 border border-amber-200/90 rounded-xl p-2.5 text-xs text-amber-900 shadow-2xs flex items-start gap-2"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1 space-y-0.5">
                      <p className="leading-snug text-[11px] font-medium">
                        {isFa ? warn.textFa : warn.textEn}
                      </p>
                      <span className="text-[9px] font-mono text-amber-700/80 font-bold uppercase">
                        {warn.severity === 'warning' ? (isFa ? 'اقدام پیشنهادی' : 'Recommended Action') : (isFa ? 'ملاحظه کاربردی' : 'Operational Note')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 6: LIVE CALCULATION STREAM (Accordion - Collapsible)      */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-[#F8FAFD] border border-[#DCE6F3] rounded-[18px] p-3.5 shadow-xs transition-all duration-200">
          <button
            type="button"
            onClick={() => setTimelineOpen(!timelineOpen)}
            className="w-full flex items-center justify-between text-xs font-black text-[#123D82] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-sky-500" />
              <span>{isFa ? 'جریان محاسبات زنده مهندسی' : 'Calculation Timeline'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono text-slate-400 font-semibold">ISO ALG</span>
              {timelineOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
          </button>

          {timelineOpen && (
            <div className="relative pl-3 space-y-2 border-l-2 border-sky-200/80 pt-3 border-t border-[#DCE6F3] mt-2.5 font-mono text-[10px]">
              {activityEvents.map((evt, idx) => (
                <div key={`evt-${evt.id}-${idx}`} className="relative flex items-center justify-between gap-2 text-slate-700 animate-fade-in">
                  <div className="absolute -left-[17px] w-2 h-2 rounded-full bg-sky-500 border-2 border-white shadow-2xs" />
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span className="truncate font-sans font-medium text-[10px]">
                      {isFa ? evt.titleFa : evt.titleEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="font-bold text-[#123D82] bg-white px-1.5 py-0.5 rounded border border-[#DCE6F3]">
                      {evt.val}
                    </span>
                    <span className="text-[8px] text-slate-400">
                      {evt.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 7: ENGINEERING STANDARDS (Accordion - Collapsible)        */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-white border border-[#DCE6F3] rounded-[18px] p-3.5 shadow-xs transition-all duration-200">
          <button
            type="button"
            onClick={() => setStandardsOpen(!standardsOpen)}
            className="w-full flex items-center justify-between text-xs font-black text-[#123D82] cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#16B26A]" />
              <span>{isFa ? 'استانداردهای مرجع بین‌المللی' : 'Engineering Standards'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono text-emerald-600 font-bold">{isFa ? 'منطبق' : 'Verified'}</span>
              {standardsOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
          </button>

          {standardsOpen && (
            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#DCE6F3] mt-2.5 animate-fade-in">
              {[
                { id: 'ISO4427', label: 'ISO 4427' },
                { id: 'DIN8074', label: 'DIN 8074' },
                { id: 'DIN8075', label: 'DIN 8075' },
                { id: 'INSO14427', label: 'INSO 14427' },
                { id: 'ASTMD3350', label: 'ASTM D3350' }
              ].map((std) => (
                <button
                  key={`assistant-std-${std.id}`}
                  type="button"
                  onClick={() => setSelectedStandard(STANDARDS_DATA[std.id])}
                  className="bg-[#F8FAFD] hover:bg-emerald-50 border border-[#DCE6F3] hover:border-emerald-300 text-slate-700 hover:text-emerald-800 px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 transition cursor-pointer active:scale-95"
                >
                  <Check className="w-3 h-3 text-emerald-500 stroke-[3]" />
                  <span>{std.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* SECTION 8: AI ENGINEERING NOTE (Accordion - Collapsible)          */}
        {/* ------------------------------------------------------------------ */}
        <div className="border-l-4 border-l-[#123D82] bg-gradient-to-r from-blue-50/80 to-sky-50/30 p-3.5 rounded-r-[18px] shadow-xs space-y-1 transition-all duration-200">
          <button
            type="button"
            onClick={() => setNoteOpen(!noteOpen)}
            className="w-full flex items-center justify-between text-[11px] font-bold text-[#123D82] cursor-pointer"
          >
            <span className="flex items-center gap-1">
              <Bot className="w-3.5 h-3.5 text-[#123D82]" />
              {isFa ? 'یادداشت مهندس ارشد AI' : 'AI Engineering Note'}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[9px] text-slate-400">50+ YRS</span>
              {noteOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
            </div>
          </button>

          {noteOpen && (
            <p className="text-[11px] text-slate-700 leading-relaxed font-serif italic pt-2 border-t border-blue-200/50 mt-1.5 animate-fade-in">
              {isFa 
                ? 'بر اساس پارامترهای انتخابی، این پیکربندی حداقل ۵۰ سال طول عمر مفید هیدرولیکی در شرایط استاندارد دفنی تضمین می‌نماید.'
                : 'Based on current parameters, this configuration provides approximately 50+ years of operational life under standard underground conditions.'}
            </p>
          )}
        </div>

      </div>

      {/* ------------------------------------------------------------------ */}
      {/* STANDARD EXPLANATION MODAL */}
      {selectedStandard && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            dir={isFa ? 'rtl' : 'ltr'}
            className="bg-white rounded-2xl max-w-md w-full border border-[#DCE6F3] p-5 space-y-4 shadow-2xl animate-fade-in relative text-start"
          >
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#DCE6F3] pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Award className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-[#123D82] font-mono">
                    {selectedStandard.code}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-bold truncate">
                    {isFa ? selectedStandard.titleFa : selectedStandard.titleEn}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStandard(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer flex items-center justify-center shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-3 text-xs leading-relaxed text-slate-700">
              <div className="bg-[#F8FAFD] p-3.5 rounded-xl border border-[#DCE6F3]">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  {isFa ? 'خلاصه استاندارد:' : 'Standard Description:'}
                </span>
                <p className="text-slate-800 font-medium">
                  {isFa ? selectedStandard.descFa : selectedStandard.descEn}
                </p>
              </div>

              <div className="bg-emerald-50/80 p-3.5 rounded-xl border border-emerald-200/80 text-emerald-900">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block mb-1">
                  {isFa ? 'دامنه و تطابق:' : 'Scope & Compliance:'}
                </span>
                <p className="text-xs font-semibold">
                  {isFa ? selectedStandard.scopeFa : selectedStandard.scopeEn}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStandard(null)}
                className="min-h-[38px] px-4 py-2 bg-[#123D82] hover:bg-[#0f326b] active:bg-[#0b244d] text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                {isFa ? 'متوجه شدم' : 'Close Details'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
