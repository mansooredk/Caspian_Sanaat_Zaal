import React from 'react';
import { 
  Check, 
  Clock, 
  Layers, 
  FileText,
  ArrowLeft, 
  ArrowRight,
  X
} from 'lucide-react';

interface EngineeringSimulatorOnboardingProps {
  lang: 'en' | 'fa';
  onStart: () => void;
  onViewProducts?: () => void;
  onExit?: () => void;
}

export default function EngineeringSimulatorOnboarding({
  lang,
  onStart,
  onViewProducts,
  onExit
}: EngineeringSimulatorOnboardingProps) {
  const isFa = lang === 'fa';

  const metrics = [
    {
      id: 'metric-time',
      icon: Clock,
      labelFa: 'زمان تقریبی',
      labelEn: 'Est. Time',
      valueFa: '۳ دقیقه',
      valueEn: '3 Minutes'
    },
    {
      id: 'metric-steps',
      icon: Layers,
      labelFa: 'فرآیند تحلیل',
      labelEn: 'Workflow',
      valueFa: '۷ مرحله',
      valueEn: '7 Steps'
    },
    {
      id: 'metric-output',
      icon: FileText,
      labelFa: 'سند خروجی',
      labelEn: 'Deliverable',
      valueFa: 'پیش‌فاکتور نهایی',
      valueEn: 'Final Quotation'
    }
  ];

  const deliverables = [
    {
      id: 'del-1',
      titleFa: 'انتخاب محصول',
      titleEn: 'Product Selection'
    },
    {
      id: 'del-2',
      titleFa: 'محاسبات مهندسی',
      titleEn: 'Engineering Calculations'
    },
    {
      id: 'del-3',
      titleFa: 'تولید پیش‌فاکتور',
      titleEn: 'Quotation Generation'
    }
  ];

  return (
    <div 
      className="w-full min-h-[100dvh] bg-[#F8FAFC] flex flex-col text-slate-900 font-sans select-none overflow-y-auto"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      {/* 1. Slim Header */}
      <header className="h-14 sm:h-16 bg-white border-b border-slate-200/90 px-4 sm:px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-black text-xs shadow-2xs shrink-0">
            CSZ
          </div>
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[10.5px] font-mono font-bold text-slate-500 uppercase tracking-wider truncate">
              {isFa ? 'کاسپین صنعت زال' : 'Caspian Sanat Zal'}
            </div>
            <div className="text-[11.5px] sm:text-xs font-bold text-slate-900 leading-tight truncate">
              {isFa ? 'دستیار مهندسی پایپینگ' : 'Piping Engineering Assistant'}
            </div>
          </div>
        </div>

        {onExit && (
          <button
            onClick={onExit}
            className="h-8.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200/80 active:bg-slate-200 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0"
            title={isFa ? 'خروج' : 'Exit'}
          >
            <X className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">{isFa ? 'خروج' : 'Exit'}</span>
          </button>
        )}
      </header>

      {/* 2. Focused Main Card (Smoothly responsive across all devices) */}
      <main className="flex-1 flex flex-col justify-center items-center px-3.5 sm:px-6 py-4 sm:py-6">
        <div className="w-full max-w-xl bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-8 shadow-[0_4px_20px_rgba(15,23,42,0.04)] space-y-5 sm:space-y-6 my-auto">
          
          {/* Header & Title */}
          <div className="text-center space-y-3">
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-slate-700 text-[11px] font-mono font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>{isFa ? 'شبیه‌ساز مهندسی' : 'Engineering Simulator'}</span>
            </div>

            {/* H1 Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {isFa ? 'شبیه‌ساز هوشمند خطوط لوله' : 'Smart Pipeline Simulator'}
            </h1>

            {/* Short Description */}
            <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              {isFa 
                ? 'طراحی، تحلیل و انتخاب محصول بر اساس شرایط واقعی پروژه'
                : 'Design, analysis, and product selection based on real project conditions'}
            </p>
          </div>

          {/* 3 Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 py-1">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div 
                  key={m.id}
                  className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-3 text-center space-y-1"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                  </div>
                  <div className="text-xs sm:text-[13px] font-bold text-slate-900 pt-0.5">
                    {isFa ? m.valueFa : m.valueEn}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
                    {isFa ? m.labelFa : m.labelEn}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Deliverables Checklist */}
          <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 sm:p-4">
            <div className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider mb-2.5 text-start">
              {isFa ? 'خروجی‌های تحلیلی:' : 'Key Deliverables:'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {deliverables.map((item) => (
                <div 
                  key={item.id}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-800"
                >
                  <div className="w-4 h-4 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span className="truncate">{isFa ? item.titleFa : item.titleEn}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Primary CTA */}
          <div className="pt-1">
            <button
              onClick={onStart}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(37,99,235,0.25)] transition-all cursor-pointer active:scale-[0.99]"
            >
              <span>{isFa ? 'شروع شبیه‌سازی' : 'Start Simulator'}</span>
              {isFa ? (
                <ArrowLeft className="w-4 h-4" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
