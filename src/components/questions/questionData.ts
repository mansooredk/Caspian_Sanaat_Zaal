import { 
  Droplet, 
  Sprout, 
  Flame, 
  HardHat, 
  Building, 
  ShieldCheck, 
  Compass, 
  Zap, 
  FlaskConical, 
  Gauge, 
  Wrench, 
  Layers, 
  Sliders 
} from 'lucide-react';
import { PipeConfig } from '../../types';

export interface QuestionDefinition {
  step: number;
  eyebrowFa: string;
  eyebrowEn: string;
  titleFa: string;
  titleEn: string;
  explanationFa: string;
  explanationEn: string;
  standardRef?: string;
  technicalWhyFa: string;
  technicalWhyEn: string;
}

export const QUESTION_DEFINITIONS: Record<number, QuestionDefinition> = {
  1: {
    step: 1,
    eyebrowFa: 'مرحله ۱ از ۷ · حوزه فعالیت پروژه',
    eyebrowEn: 'Step 1 of 7 · Project Sector',
    titleFa: 'در چه حوزه صنعتی فعالیت می‌کنید؟',
    titleEn: 'Which industry sector are you operating in?',
    explanationFa: 'حوزه اصلی پروژه را انتخاب کنید تا استانداردها و پارامترهای پایه‌ای هیدرولیک کالیبره شوند.',
    explanationEn: 'Select the primary industry sector to calibrate standards and baseline parameters.',
    standardRef: 'ISO 4427 / DIN 8074',
    technicalWhyFa: 'هر بخش صنعتی دارای الزامات هیدرولیکی، کدهای ایمنی و تاییدیه‌های بهداشتی یا فرآیندی اختصاصی است (مانند گواهی آب شرب برای آبرسانی و ضریب ایمنی ۱.۲۵ برای گاز).',
    technicalWhyEn: 'Each industry sector imposes specific hydraulic codes, process safety margins, and certifications (e.g., potable water compliance, hydrocarbon safety factors).',
  },
  2: {
    step: 2,
    eyebrowFa: 'مرحله ۲ از ۷ · کاربرد و مشخصات سیال',
    eyebrowEn: 'Step 2 of 7 · Application & Fluid',
    titleFa: 'نوع کاربرد و ماهیت سیال جاری را مشخص کنید',
    titleEn: 'Specify pipeline application and fluid type',
    explanationFa: 'مشخصات سیال، ضریب اصطکاک هیدرولیکی لوله و نیاز به لایه ضدسایش یا ضدخوردگی را تعیین می‌کند.',
    explanationEn: 'Pipeline application determines friction factor, barrier layer, and corrosion protection.',
    standardRef: 'AWWA M55 / DIN 1988',
    technicalWhyFa: 'ماهیت سیال (اسیدی، خنثی، خورنده یا دوغاب) و نوع جریان (ثقلی یا پمپاژ پرفشار) رفتار دینامیکی خط لوله و افت فشار طول مسیر را مشخص می‌سازد.',
    technicalWhyEn: 'Fluid chemistry and conveying mode (gravity vs pressurized pumping) dictate surface roughness factors (Hazen-Williams C=150) and dynamic surge requirements.',
  },
  3: {
    step: 3,
    eyebrowFa: 'مرحله ۳ از ۷ · متریال و گرید رزین',
    eyebrowEn: 'Step 3 of 7 · Material Grade',
    titleFa: 'گرید متریال ساخت لوله را انتخاب کنید',
    titleEn: 'Select polymeric resin material grade',
    explanationFa: 'گرید پلی‌اتیلن مستقیماً مقاومت هیدرواستاتیک درازمدت (MRS) و ضخامت دیواره را مشخص می‌سازد.',
    explanationEn: 'Material grade governs hydrostatic strength (MRS), SDR class, and structural wall thickness.',
    standardRef: 'ISO 9080 / DIN 8074',
    technicalWhyFa: 'رزین PE100 با حداقل استحکام مورد نیاز (MRS 10.0 MPa) امکان طراحی لوله‌های با ضخامت بهینه‌تر و ظرفیت عبور دبی بیشتر نسبت به PE80 را برای ۵۰+ سال فراهم می‌سازد.',
    technicalWhyEn: 'PE100 resin (MRS 10.0 MPa) enables thinner structural walls with higher internal bore cross-sections compared to PE80 for certified 50+ year design lifespans.',
  },
  4: {
    step: 4,
    eyebrowFa: 'مرحله ۴ از ۷ · مشخصات ابعادی لوله',
    eyebrowEn: 'Step 4 of 7 · Dimensional Specs',
    titleFa: 'قطر خارجی اسمی لوله (OD) را تعیین کنید',
    titleEn: 'Select pipeline outer diameter (OD)',
    explanationFa: 'قطر خارجی لوله بر اساس استاندارد DIN 8074 تعیین‌کننده ظرفیت دبی عبوری و سرعت مجاز سیال است.',
    explanationEn: 'Outer diameter determines flow throughput capacity and allowable velocity per DIN 8074.',
    standardRef: 'DIN 8074 / ISO 4427-2',
    technicalWhyFa: 'سرعت مجاز سیال در خطوط لوله پلی‌اتیلن معمولاً بین ۱.۰ تا ۲.۰ متر بر ثانیه تنظیم می‌گردد تا از افت هد اصطکاکی و سایش بیش از حد دیواره جلوگیری شود.',
    technicalWhyEn: 'Conveyance velocity in PE pipes is calibrated between 1.0 - 2.0 m/s to prevent excessive frictional head loss and erosive wear on the inner pipe wall.',
  },
  5: {
    step: 5,
    eyebrowFa: 'مرحله ۵ از ۷ · کلاس فشار کاری (PN)',
    eyebrowEn: 'Step 5 of 7 · Pressure Rating (PN)',
    titleFa: 'کلاس فشار کاری (PN) را تعیین کنید',
    titleEn: 'Select working pressure class (PN)',
    explanationFa: 'کلاس فشار کاری، ضخامت دیواره سازه‌ای (SDR) و ضریب اطمینان در برابر ضربه قوچ را مشخص می‌کند.',
    explanationEn: 'Pressure class determines wall thickness (SDR) and surge safety factor per DIN 8074.',
    standardRef: 'DIN 8074 SDR Tables',
    technicalWhyFa: 'کلاس فشار بارگذاری مداوم هیدرواستاتیک در دمای ۲۰°C برای عمر ۵۰ ساله را تضمین می‌کند. نسبت SDR ضخامت جداره سازه‌ای را نسبت به قطر اسمی تعریف می‌نماید.',
    technicalWhyEn: 'Pressure class guarantees continuous 50-year hydrostatic strength at 20°C. Standard Dimension Ratio (SDR = OD/t) defines structural safety against internal pressure.',
  },
  6: {
    step: 6,
    eyebrowFa: 'مرحله ۶ از ۷ · شرایط محیطی و نصب',
    eyebrowEn: 'Step 6 of 7 · Installation Setting',
    titleFa: 'شرایط محیطی و نحوه نصب را مشخص کنید',
    titleEn: 'Specify installation setting & conditions',
    explanationFa: 'شرایط محیطی و روش نصب، نیاز به مستربچ کربن‌بلک ضد اشعه خورشید (UV) و مهاربندی حرارتی را تعیین می‌کند.',
    explanationEn: 'Environmental setting determines UV carbon black stabilization and thermal derating.',
    standardRef: 'EN 1610 / DVS 2207',
    technicalWhyFa: 'نصب روکار نیازمند مهاربندی حرارتی و محاسبه فواصل ساپورت‌گذاری است، در حالی که نصب در فضای باز نیازمند ۲ تا ۲.۵ درصد کربن بلک برای مقاومت ۵۰ ساله در برابر آفتاب است.',
    technicalWhyEn: 'Aboveground installation requires thermal anchoring and support span design, while direct sun exposure mandates 2.0-2.5% carbon black masterbatch formulation.',
  },
  7: {
    step: 7,
    eyebrowFa: 'مرحله ۷ از ۷ · اعتبارسنجی و شبیه‌سازی',
    eyebrowEn: 'Step 7 of 7 · Technical Review',
    titleFa: 'مشخصات فنی را بررسی و شبیه‌سازی را اجرا کنید',
    titleEn: 'Review engineering parameters & run simulation',
    explanationFa: 'کلیه پارامترهای ابعادی، SDR و استانداردها آماده صحت‌سنجی نهایی و تولید دوقلوی دیجیتال هستند.',
    explanationEn: 'All dimensional, SDR, and standard parameters are calibrated for digital twin simulation.',
    standardRef: 'Digital Twin DIN 8074',
    technicalWhyFa: 'شبیه‌ساز هیدرولیکی با تلفیق مشخصات متریال، ابعاد هندسی و شرایط بهره‌برداری، تحلیل تنش فون میزس و نمودار افت فشار را ترسیم می‌نماید.',
    technicalWhyEn: 'The CAD hydraulic engine integrates mechanical properties, geometric tolerances, and operating pressure to compute von Mises stresses and digital twin telemetry.',
  },
};

/**
 * Returns the contextual dependency explanation between questions based on current state.
 */
export function getContextDependency(
  step: number,
  pipeConfig: PipeConfig,
  selectedIndustry: string | null,
  isFa: boolean
): string | undefined {
  if (step === 2 && selectedIndustry) {
    return isFa
      ? `با توجه به انتخاب صنعت ${selectedIndustry === 'Water' ? 'آبرسانی' : selectedIndustry === 'Agriculture' ? 'کشاورزی' : selectedIndustry === 'Oil & Gas' ? 'نفت و گاز' : selectedIndustry === 'Mining' ? 'معدن' : selectedIndustry === 'Fire Protection' ? 'اطفاء حریق' : 'عمران'}، کاربردهای متناسب در اولویت قرار گرفتند.`
      : `Based on your ${selectedIndustry} industry selection, compatible application modes are prioritized.`;
  }
  if (step === 3 && (pipeConfig.pipeType || selectedIndustry)) {
    return isFa
      ? `با توجه به شرایط ${pipeConfig.pipeType || selectedIndustry}، رزین PE100 به عنوان گرید مرجع استاندارد صنعتی پیشنهاد می‌شود.`
      : `Considering your ${pipeConfig.pipeType || selectedIndustry} specs, PE100 is recommended as the industrial reference resin.`;
  }
  if (step === 4 && pipeConfig.material) {
    return isFa
      ? `متریال انتخابی: ${pipeConfig.material.toUpperCase()} · ابعاد لوله مطابق جدول استاندارد DIN 8074 ارائه شده‌اند.`
      : `Selected material: ${pipeConfig.material.toUpperCase()} · Standard OD sizes calibrated per DIN 8074.`;
  }
  if (step === 5 && pipeConfig.diameter) {
    return isFa
      ? `برای قطر OD ${pipeConfig.diameter} mm، رده‌های فشار با ضخامت دیواره سازه‌ای متناظر کالیبره شده‌اند.`
      : `For OD ${pipeConfig.diameter} mm, pressure classes are calibrated with corresponding SDR wall thicknesses.`;
  }
  if (step === 6 && (pipeConfig.diameter || pipeConfig.pressureRating)) {
    return isFa
      ? `مشخصات سازه‌ای: OD ${pipeConfig.diameter || 110}mm / PN ${pipeConfig.pressureRating || 10} Bar · روش‌های نصب قابل انتخابند.`
      : `Calibrated structural spec: OD ${pipeConfig.diameter || 110}mm / PN ${pipeConfig.pressureRating || 10} Bar.`;
  }
  return undefined;
}

/**
 * Returns options for question 1 (Industry)
 */
export function getIndustryOptions(isFa: boolean) {
  return [
    {
      id: 'Water',
      icon: Droplet,
      titleFa: 'آبرسانی و توزیع شهری',
      titleEn: 'Water & Municipal',
      descFa: 'شبکه‌های انتقال و توزیع آب شرب بهداشتی',
      descEn: 'Potable water & distribution networks',
      tags: ['ISO 4427', 'POTABLE WATER', '50+ YRS'],
    },
    {
      id: 'Agriculture',
      icon: Sprout,
      titleFa: 'کشاورزی و آبیاری مدرن',
      titleEn: 'Agriculture & Irrigation',
      descFa: 'آبیاری قطره‌ای، بارانی و خطوط مزارع',
      descEn: 'Drip & sprinkler irrigation lines',
      tags: ['PN 4-10', 'UV RESISTANT', 'DRIP/SPRINKLER'],
    },
    {
      id: 'Oil & Gas',
      icon: Flame,
      titleFa: 'نفت، گاز و پتروشیمی',
      titleEn: 'Oil, Gas & Petrochemical',
      descFa: 'خطوط انتقال هیدروکربن و فرآیندهای پرفشار',
      descEn: 'High pressure gas & hydrocarbons',
      tags: ['PE100-RC', 'SAFETY 1.25', 'HIGH PRESSURE'],
    },
    {
      id: 'Mining',
      icon: HardHat,
      titleFa: 'معدن و انتقال دوغاب',
      titleEn: 'Mining & Slurry',
      descFa: 'خطوط ضد سایش انتقال پسماند معدنی',
      descEn: 'Wear-resistant slurry tailings',
      tags: ['ABRASION PROOF', 'THICK WALL', 'SLURRY'],
    },
    {
      id: 'Construction',
      icon: Building,
      titleFa: 'عمران و ساخت‌وساز',
      titleEn: 'Civil & Construction',
      descFa: 'زهکشی زیرسطحی و غلاف‌های کابل',
      descEn: 'Sub-surface drainage & conduits',
      tags: ['DIN 16961', 'HIGH RIGIDITY', 'CONDUIT'],
    },
    {
      id: 'Fire Protection',
      icon: ShieldCheck,
      titleFa: 'اطفاء حریق و ایمنی',
      titleEn: 'Fire Protection',
      descFa: 'رینگ‌های آتش‌نشانی پرفشار هیدرولیکی',
      descEn: 'High pressure fire safety loops',
      tags: ['FM APPROVED', 'PN 16-20', 'HIGH RELIABILITY'],
    },
  ];
}

/**
 * Returns options for question 2 (Application & Fluid) with intelligent recommendation based on selected industry
 */
export function getApplicationOptions(selectedIndustry: string | null, isFa: boolean) {
  return [
    {
      id: 'Main Line',
      icon: Compass,
      titleFa: 'خط لوله اصلی شریانی',
      titleEn: 'Main Line Transmission',
      descFa: 'خطوط اصلی توزیع با دبی پیوسته بالا',
      descEn: 'Primary trunk line for high continuous flow',
      tags: ['OD 110-315', 'PN 10-16', 'MAX FLOW'],
      isRecommended: selectedIndustry === 'Water' || selectedIndustry === 'Construction',
      recommendationReasonFa: 'انتخاب پیشنهادی برای خطوط شریانی آبرسانی شهری',
      recommendationReasonEn: 'Recommended choice for municipal potable water supply',
    },
    {
      id: 'Transmission',
      icon: Zap,
      titleFa: 'خط انتقال بین شهری',
      titleEn: 'Inter-City Line',
      descFa: 'انتقال فواصل طولانی با حداقل افت هد هیدرولیکی',
      descEn: 'Long distance transmission with low head loss',
      tags: ['LOW HEAD LOSS', 'LONG DISTANCE', 'SMOOTH BORE'],
      isRecommended: selectedIndustry === 'Water',
      recommendationReasonFa: 'بهینه‌سازی شده برای انتقال با افت اصطکاکی حداقل',
      recommendationReasonEn: 'Optimized for minimum friction head loss over distance',
    },
    {
      id: 'Irrigation',
      icon: Sprout,
      titleFa: 'شبکه آبیاری تحت فشار',
      titleEn: 'Pressurized Irrigation',
      descFa: 'خطوط توزیع مزارع مقاوم در برابر ضربه و UV',
      descEn: 'Agricultural mainline and branch drip lines',
      tags: ['FLEXIBLE', 'CARBON BLACK 2.5%', 'AGRI'],
      isRecommended: selectedIndustry === 'Agriculture',
      recommendationReasonFa: 'انتخاب پیشنهادی برای خطوط مزارع و آبیاری قطره‌ای',
      recommendationReasonEn: 'Recommended for agricultural field & drip networks',
    },
    {
      id: 'Wastewater',
      icon: FlaskConical,
      titleFa: 'فاضلاب و پساب شیمیایی',
      titleEn: 'Wastewater & Effluent',
      descFa: 'مقاوم در برابر گاز H2S و محیط‌های اسیدی خورنده',
      descEn: 'Acid resistant effluent and sewage lines',
      tags: ['H2S PROOF', 'pH 1-14', 'CHEMICAL SAFE'],
      isRecommended: false,
      warningNoticeFa: 'نیازمند بررسی مقاومت شیمیایی در برابر ترکیبات اسیدی',
      warningNoticeEn: 'Requires chemical compatibility check against acid compounds',
    },
    {
      id: 'Pressure System',
      icon: Gauge,
      titleFa: 'سیستم پرفشار صنعتی',
      titleEn: 'High Pressure System',
      descFa: 'تحمل ضریب ضربه قوچ و نوسانات خروجی پمپ',
      descEn: 'High-pressure water hammer dynamic rating',
      tags: ['SURGE 1.5x', 'PN 16-20', 'PUMP DISCHARGE'],
      isRecommended: selectedIndustry === 'Oil & Gas' || selectedIndustry === 'Fire Protection' || selectedIndustry === 'Mining',
      recommendationReasonFa: 'طراحی شده برای مهار ضربه قوچ و نوسانات پمپاژ سنگین',
      recommendationReasonEn: 'Engineered for pump surge mitigation and dynamic loading',
    },
    {
      id: 'Gravity Line',
      icon: Wrench,
      titleFa: 'خط ثقلی و کم‌فشار',
      titleEn: 'Gravity Flow Line',
      descFa: 'انتقال بر اساس شیب زمین بدون نیاز به پمپاژ',
      descEn: 'Non-pressurized gravity driven flow lines',
      tags: ['PN 4-6', 'GRAVITY DRIVEN', 'DRAINAGE'],
      isRecommended: selectedIndustry === 'Construction',
      recommendationReasonFa: 'انتخاب اقتصادی برای زهکشی و شیب ثقلی بدون پمپ',
      recommendationReasonEn: 'Economical choice for unpressurized slope drainage',
    },
  ];
}

/**
 * Returns options for question 3 (Material Grade)
 */
export function getMaterialOptions(pipeType: string | undefined, selectedIndustry: string | null, isFa: boolean) {
  return [
    {
      id: 'pe100',
      titleFa: 'پلی‌اتیلن سنگین PE100',
      titleEn: 'PE100 High Density',
      descFa: 'MRS 10.0 مگاپاسکال با ضخامت دیواره بهینه و عمر ۵۰ ساله',
      descEn: 'MRS 10.0 resin with optimized wall thickness',
      tags: ['MRS 10.0 MPa', 'OPTIMAL WALL', 'DIN 8074'],
      icon: Layers,
      isRecommended: true,
      recommendationReasonFa: 'گرید استاندارد مرجع با حداکثر بهره‌وری ضخامت و مقاومت هیدرواستاتیک',
      recommendationReasonEn: 'Standard reference resin with optimal wall thickness and MRS 10.0 rating',
    },
    {
      id: 'pe80',
      titleFa: 'پلی‌اتیلن متوسط PE80',
      titleEn: 'PE80 Medium Density',
      descFa: 'MRS 8.0 مگاپاسکال جهت مصارف عمومی و شبکه‌های فرعی',
      descEn: 'MRS 8.0 economical resin for general utility',
      tags: ['MRS 8.0 MPa', 'ECONOMICAL', 'MEDIUM DENSITY'],
      icon: Layers,
      isRecommended: selectedIndustry === 'Agriculture',
      recommendationReasonFa: 'گزینه اقتصادی برای شبکه‌های کم‌فشار آبیاری',
      recommendationReasonEn: 'Economical option for low-pressure agricultural networks',
    },
    {
      id: 'pvc',
      titleFa: 'پی‌وی‌سی سخت PVC-U',
      titleEn: 'Unplasticized PVC-U',
      descFa: 'صلبیت سازه‌ای بالا، مدول کشسانی ۳۰۰۰ مگاپاسکال و اتصال چسبی',
      descEn: 'High rigidity solvent weld plastic piping',
      tags: ['E=3000 MPa', 'SOLVENT WELD', 'RIGID'],
      icon: Layers,
      isRecommended: false,
    },
    {
      id: 'upvc',
      titleFa: 'یوپی‌وی‌سی پرفشار UPVC',
      titleEn: 'Pressure Rated UPVC',
      descFa: 'مقاومت کامل در برابر محیط‌های خورنده اسیدی و پساب شیمیایی',
      descEn: 'Chemical and acid resistant pressure lines',
      tags: ['CORROSION ZERO', 'ACID RESISTANT', 'PRESSURE'],
      icon: Layers,
      isRecommended: pipeType === 'Wastewater',
      recommendationReasonFa: 'مقاومت عالی در برابر اسیدها و ترکیبات خورنده پساب',
      recommendationReasonEn: 'Superior resistance to acidic wastewater chemicals',
    },
    {
      id: 'steel',
      titleFa: 'پلی‌اتیلن مسلح SRPE',
      titleEn: 'Steel Reinforced PE',
      descFa: 'نوار فولادی داخلی جهت فشارهای سنگین و کاربردهای خاص > ۲۰ بار',
      descEn: 'Steel-core composite for extreme pressure',
      tags: ['STEEL CORE', '> 20 BAR', 'COMPOSITE'],
      icon: Layers,
      isRecommended: pipeType === 'Pressure System' && selectedIndustry === 'Oil & Gas',
      recommendationReasonFa: 'تقویت شده با هسته فولادی برای فشارهای فراتر از ۲۰ بار',
      recommendationReasonEn: 'Reinforced with steel ribbing for extreme > 20 bar pressures',
    },
  ];
}

/**
 * Returns options for question 4 (Outer Diameter OD)
 */
export function getDiameterOptions(pipeType: string | undefined, isFa: boolean) {
  return [
    {
      dia: 63,
      titleEn: 'OD 63 mm (2")',
      descFa: 'خطوط توزیع فرعی و انشعابات خانگی / انشعاب مزارع',
      descEn: '2 Inch - Local branch & service lines',
      tags: ['2 INCH', '~15-25 m³/h', 'BRANCH LINE'],
      isRecommended: pipeType === 'Irrigation',
      recommendationReasonFa: 'مناسب خطوط فرعی و انشعابات توزیع آبیاری',
      recommendationReasonEn: 'Ideal for localized branch and drip manifold lines',
    },
    {
      dia: 90,
      titleEn: 'OD 90 mm (3")',
      descFa: 'شبکه توزیع استاندارد آب و آبیاری مزارع',
      descEn: '3 Inch - Standard supply line',
      tags: ['3 INCH', '~30-50 m³/h', 'UTILITY'],
      isRecommended: pipeType === 'Irrigation',
      recommendationReasonFa: 'استاندارد شبکه‌های توزیع فرعی',
      recommendationReasonEn: 'Standard for secondary distribution loops',
    },
    {
      dia: 110,
      titleEn: 'OD 110 mm (4")',
      descFa: 'محبوب‌ترین قطر استاندارد پروژه‌های شهری و صنعتی',
      descEn: '4 Inch - Popular municipal standard',
      tags: ['4 INCH', '~60-90 m³/h', 'MUNICIPAL STD'],
      isRecommended: pipeType === 'Main Line' || !pipeType,
      recommendationReasonFa: 'محبوب‌ترین قطر استاندارد شهری با تعادل بهینه هیدرولیکی',
      recommendationReasonEn: 'Most widely deployed municipal size with optimal flow balance',
    },
    {
      dia: 160,
      titleEn: 'OD 160 mm (6")',
      descFa: 'خط انتقال دبی متوسط و خروجی ایستگاه‌های پمپاژ',
      descEn: '6 Inch - High-capacity trunk line',
      tags: ['6 INCH', '~120-180 m³/h', 'TRUNK LINE'],
      isRecommended: pipeType === 'Pressure System',
      recommendationReasonFa: 'ظرفیت دبی استاندارد برای ایستگاه‌های پمپاژ متوسط',
      recommendationReasonEn: 'Standard capacity for mid-range pump booster stations',
    },
    {
      dia: 225,
      titleEn: 'OD 225 mm (8")',
      descFa: 'خط لوله اصلی شریانی انتقال و آبرسانی سنگین شهری',
      descEn: '8 Inch - Main distribution pipeline',
      tags: ['8 INCH', '~250-380 m³/h', 'MAIN FEEDER'],
      isRecommended: pipeType === 'Transmission',
      recommendationReasonFa: 'خطوط انتقال اصلی با ظرفیت دبی پیوسته بالا',
      recommendationReasonEn: 'Main trunk conduit for continuous high throughput',
    },
    {
      dia: 315,
      titleEn: 'OD 315 mm (12")',
      descFa: 'خط انتقال سنگین پروژه‌های مادر، تصفیه‌خانه‌ها و پتروشیمی',
      descEn: '12 Inch - Heavy industrial transmission',
      tags: ['12 INCH', '~500-800 m³/h', 'HEAVY TRANS'],
      isRecommended: false,
    },
  ];
}

/**
 * Returns options for question 5 (Pressure Class PN)
 */
export function getPressureOptions(pipeType: string | undefined, selectedIndustry: string | null, isFa: boolean) {
  return [
    {
      pn: 6,
      titleEn: 'PN 6 Bar',
      descFa: 'کم‌فشار سازه‌ای (SDR 26) - مناسب خطوط ثقلی و آبیاری بدون پمپاژ',
      descEn: 'Low Pressure - Drip irrigation & gravity flow',
      tags: ['SDR 26', 'LIGHT DUTY', 'DRIP / GRAVITY'],
      isRecommended: pipeType === 'Gravity Line',
      recommendationReasonFa: 'بهینه‌سازی اقتصادی برای جریان ثقلی بدون فشار پمپ',
      recommendationReasonEn: 'Economical optimization for gravity flow with zero pump head',
    },
    {
      pn: 10,
      titleEn: 'PN 10 Bar',
      descFa: 'فشار استاندارد (SDR 17) - شبکه‌های آبرسانی شهری و توزیع استاندارد',
      descEn: 'Medium Pressure - Municipal water networks',
      tags: ['SDR 17', 'STANDARD', 'MUNICIPAL WATER'],
      isRecommended: pipeType === 'Main Line' || pipeType === 'Irrigation' || selectedIndustry === 'Water' || !pipeType,
      recommendationReasonFa: 'کلاس فشار مرجع شبکه‌های توزیع آب شهری و مزارع',
      recommendationReasonEn: 'Reference pressure rating for municipal distribution and agriculture',
    },
    {
      pn: 12.5,
      titleEn: 'PN 12.5 Bar',
      descFa: 'نیمه‌پرفشار (SDR 13.6) - خروجی پمپاژ با هد متغیر و پایداری سازه‌ای',
      descEn: 'Mid-High Pressure - Variable pump head',
      tags: ['SDR 13.6', 'MID-HIGH', 'VARIABLE PUMP'],
      isRecommended: false,
    },
    {
      pn: 16,
      titleEn: 'PN 16 Bar',
      descFa: 'پرفشار سازه‌ای (SDR 11) - کنترل ضربه قوچ و رینگ‌های اطفاء حریق',
      descEn: 'High Pressure - Pumping discharge & surge',
      tags: ['SDR 11', 'HEAVY DUTY', 'SURGE RATED'],
      isRecommended: pipeType === 'Pressure System' || selectedIndustry === 'Fire Protection' || selectedIndustry === 'Oil & Gas',
      recommendationReasonFa: 'کلاس استاندارد ضد ضربه قوچ و خروجی مستقیم پمپ‌های پرفشار',
      recommendationReasonEn: 'Standard class for water hammer surge control and booster pumps',
    },
    {
      pn: 20,
      titleEn: 'PN 20 Bar',
      descFa: 'فوق پرفشار (SDR 9) - فرآیندهای سنگین صنعتی، معادن و شرایط بحرانی',
      descEn: 'Severe Pressure - Heavy industrial & fire safety',
      tags: ['SDR 9', 'SEVERE DUTY', 'EXTREME PRESSURE'],
      isRecommended: selectedIndustry === 'Mining',
      recommendationReasonFa: 'ضخامت دیواره سنگین برای تحمل فشارهای هیدرواستاتیک بالا',
      recommendationReasonEn: 'Heavy structural wall thickness for severe pressure regimes',
    },
  ];
}

/**
 * Returns options for question 6 (Installation Setting)
 */
export function getInstallationOptions(selectedIndustry: string | null, isFa: boolean) {
  return [
    {
      id: 'underground',
      titleFa: 'دفنی زیرزمینی استاندارد',
      titleEn: 'Underground Trench Burial',
      descFa: 'حفاری ترانشه با بستر ماسه‌ای ۱۵cm و خاکریزی محافظ ترافیکی',
      descEn: 'Trench excavation with 15cm sand bedding',
      tags: ['SAND BED 15cm', 'DEPTH >0.8m', 'TRENCH'],
      isRecommended: selectedIndustry === 'Water' || selectedIndustry === 'Construction' || !selectedIndustry,
      recommendationReasonFa: 'روش استاندارد دفن خطوط شهری با محافظت در برابر بارهای ترافیکی',
      recommendationReasonEn: 'Standard municipal burial method protected against traffic loads',
    },
    {
      id: 'aboveground',
      titleFa: 'روکار / سطحی صنعتی',
      titleEn: 'Aboveground Surface',
      descFa: 'نصب روی پایه‌ها، ساپورت‌ها و مهاربندی انبساط حرارتی طولی',
      descEn: 'Installed on structural supports & anchors',
      tags: ['SPAN 2.5m', 'THERMAL ANCHOR', 'STRUCTURAL'],
      isRecommended: false,
      warningNoticeFa: 'نیازمند محاسبه دقیق فواصل ساپورت‌گذاری و مهاربند حرارتی',
      warningNoticeEn: 'Requires precise support bracket spacing and expansion anchors',
    },
    {
      id: 'outdoor',
      titleFa: 'فضای باز و تابش مستقیم خورشید',
      titleEn: 'Outdoor Direct Sun',
      descFa: 'فرمولاسیون ۲.۵٪ مستربچ کربن بلک جهت پایداری کامل در برابر اشعه UV',
      descEn: 'Requires 2.5% UV carbon black stabilization',
      tags: ['UV 2.5% CARBON', 'DIRECT SUN', 'WEATHER RESIST'],
      isRecommended: selectedIndustry === 'Agriculture',
      recommendationReasonFa: 'تضمین مقاومت ۵۰ ساله در برابر تابش آفتاب در مزارع',
      recommendationReasonEn: 'Guarantees 50-year solar radiation resistance for agricultural lines',
    },
    {
      id: 'indoor',
      titleFa: 'محیط سالن و کارخانه',
      titleEn: 'Chemical Plant Indoor',
      descFa: 'نصب درون کانال‌های صنعتی، داکت‌ها و کف بتن‌ریزی شده کارخانجات',
      descEn: 'Concealed ducting and factory floor channels',
      tags: ['CONCEALED DUCT', 'ACID SAFE', 'FACTORY FLOOR'],
      isRecommended: false,
    },
  ];
}
