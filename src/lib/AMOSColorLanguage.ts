/**
 * AMOS Color Language & Executive Presentation System
 * Enterprise domain-driven palette definitions for industrial digital twin applications.
 */

export type AMOSDomain =
  | 'Revenue'
  | 'Knowledge'
  | 'Mission'
  | 'Security'
  | 'Analytics'
  | 'Operations'
  | 'Decision'
  | 'Execution'
  | 'Growth'
  | 'Organization';

export interface AMOSDomainPalette {
  domain: AMOSDomain;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
  textLight: string;
  textDark: string;
  badgeClass: string;
  descriptionFa: string;
  descriptionEn: string;
}

export const AMOS_COLOR_LANGUAGE: Record<AMOSDomain, AMOSDomainPalette> = {
  Revenue: {
    domain: 'Revenue',
    primaryHex: '#0D6EFD',
    secondaryHex: '#0B5ED7',
    accentHex: '#052C65',
    bgLight: 'bg-blue-50/60',
    bgDark: 'bg-blue-950/20',
    borderLight: 'border-blue-200',
    borderDark: 'border-blue-800/50',
    textLight: 'text-blue-900',
    textDark: 'text-blue-300',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    descriptionFa: 'مدیریت مالی، ارزش تجاری و بازده سرمایه‌گذاری (ROI)',
    descriptionEn: 'Financial management, commercial valuation & ROI analysis',
  },
  Knowledge: {
    domain: 'Knowledge',
    primaryHex: '#0F766E',
    secondaryHex: '#115E59',
    accentHex: '#134E4A',
    bgLight: 'bg-teal-50/60',
    bgDark: 'bg-teal-950/20',
    borderLight: 'border-teal-200',
    borderDark: 'border-teal-800/50',
    textLight: 'text-teal-900',
    textDark: 'text-teal-300',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    descriptionFa: 'پایگاه دانش مهندسی، استانداردهای DIN/ISO و گواهینامه‌ها',
    descriptionEn: 'Engineering knowledge base, DIN/ISO standards & certificates',
  },
  Mission: {
    domain: 'Mission',
    primaryHex: '#FF7A1A',
    secondaryHex: '#E0630D',
    accentHex: '#9A3A00',
    bgLight: 'bg-orange-50/60',
    bgDark: 'bg-orange-950/20',
    borderLight: 'border-orange-200',
    borderDark: 'border-orange-800/50',
    textLight: 'text-orange-950',
    textDark: 'text-orange-300',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    descriptionFa: 'اهداف کلیدی پروژه، دوقلوی دیجیتال و ماموریت صنعتی',
    descriptionEn: 'Core project targets, digital twin & industrial mission',
  },
  Security: {
    domain: 'Security',
    primaryHex: '#059669',
    secondaryHex: '#047857',
    accentHex: '#064E3B',
    bgLight: 'bg-emerald-50/60',
    bgDark: 'bg-emerald-950/20',
    borderLight: 'border-emerald-200',
    borderDark: 'border-emerald-800/50',
    textLight: 'text-emerald-950',
    textDark: 'text-emerald-300',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    descriptionFa: 'ضریب ایمنی ساختاری، انطباق استانداردها و مدیریت ریسک',
    descriptionEn: 'Structural safety factor, standards compliance & risk management',
  },
  Analytics: {
    domain: 'Analytics',
    primaryHex: '#6366F1',
    secondaryHex: '#4F46E5',
    accentHex: '#312E81',
    bgLight: 'bg-indigo-50/60',
    bgDark: 'bg-indigo-950/20',
    borderLight: 'border-indigo-200',
    borderDark: 'border-indigo-800/50',
    textLight: 'text-indigo-950',
    textDark: 'text-indigo-300',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    descriptionFa: 'تحلیل المان محدود FEA، محاسبات هیدرولیکی و هوش الگوریتمی',
    descriptionEn: 'FEA stress analysis, hydraulic calculations & algorithmic intelligence',
  },
  Operations: {
    domain: 'Operations',
    primaryHex: '#0284C7',
    secondaryHex: '#0369A1',
    accentHex: '#0C4A6E',
    bgLight: 'bg-sky-50/60',
    bgDark: 'bg-sky-950/20',
    borderLight: 'border-sky-200',
    borderDark: 'border-sky-800/50',
    textLight: 'text-sky-950',
    textDark: 'text-sky-300',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    descriptionFa: 'عملیات کارخانه‌ای، شبیه‌سازی خط اکستروژن و کنترل کیفیت',
    descriptionEn: 'Factory operations, extrusion line simulation & QC workflows',
  },
  Decision: {
    domain: 'Decision',
    primaryHex: '#123D82',
    secondaryHex: '#0B295B',
    accentHex: '#061633',
    bgLight: 'bg-[#F0F4FA]',
    bgDark: 'bg-slate-900',
    borderLight: 'border-[#DCE6F3]',
    borderDark: 'border-slate-800',
    textLight: 'text-[#123D82]',
    textDark: 'text-sky-200',
    badgeClass: 'bg-[#123D82]/10 text-[#123D82] border-[#123D82]/20',
    descriptionFa: 'مرکز تصمیم‌گیری مهندسی، تاییدیه‌های هیئت‌مدیره و مجوز تولید',
    descriptionEn: 'Engineering Decision Center, boardroom authorizations & sign-offs',
  },
  Execution: {
    domain: 'Execution',
    primaryHex: '#D97706',
    secondaryHex: '#B45309',
    accentHex: '#78350F',
    bgLight: 'bg-amber-50/60',
    bgDark: 'bg-amber-950/20',
    borderLight: 'border-amber-200',
    borderDark: 'border-amber-800/50',
    textLight: 'text-amber-950',
    textDark: 'text-amber-300',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    descriptionFa: 'اجرا و تولید، صدور پیش‌فاکتور، ارسال به ERP و سفارش‌گذاری',
    descriptionEn: 'Execution & manufacturing, BOM generation, ERP submission',
  },
  Growth: {
    domain: 'Growth',
    primaryHex: '#10B981',
    secondaryHex: '#059669',
    accentHex: '#064E3B',
    bgLight: 'bg-emerald-50/40',
    bgDark: 'bg-emerald-950/15',
    borderLight: 'border-emerald-200/80',
    borderDark: 'border-emerald-800/40',
    textLight: 'text-emerald-900',
    textDark: 'text-emerald-300',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    descriptionFa: 'بهینه‌سازی طول عمر لوله، کاهش مصارف مواد اولیه و بازده انرژی',
    descriptionEn: 'Pipe longevity optimization, raw material efficiency & sustainability',
  },
  Organization: {
    domain: 'Organization',
    primaryHex: '#475569',
    secondaryHex: '#334155',
    accentHex: '#0F172A',
    bgLight: 'bg-slate-100/70',
    bgDark: 'bg-slate-900/60',
    borderLight: 'border-slate-300',
    borderDark: 'border-slate-700',
    textLight: 'text-slate-800',
    textDark: 'text-slate-200',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    descriptionFa: 'ساختار تیم مهندسی، مدیریت بازبینی‌ها و تاریخچه تغییرات',
    descriptionEn: 'Engineering team structure, revision governance & project history',
  },
};

export function getDomainPalette(domain: AMOSDomain): AMOSDomainPalette {
  return AMOS_COLOR_LANGUAGE[domain] || AMOS_COLOR_LANGUAGE.Decision;
}
