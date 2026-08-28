import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, FileText, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { PipeConfig } from '../types';

export interface EngineeringContextPanelProps {
  pipeConfig: PipeConfig;
  selectedIndustry: string;
  installationType?: string;
  currentQuestion: number;
  isFa: boolean;
  getIndustryLabel: (id: string, isFa: boolean) => string;
  getInstallLabel: (id: string, isFa: boolean) => string;
  isMobileDrawer?: boolean;
}

export const EngineeringContextPanel: React.FC<EngineeringContextPanelProps> = ({
  pipeConfig,
  selectedIndustry,
  installationType,
  currentQuestion,
  isFa,
  getIndustryLabel,
  getInstallLabel,
  isMobileDrawer = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Dynamic Identity Parts based on real active configuration
  const materialStr = (pipeConfig.material || 'PE100').toUpperCase();
  const pressureStr = pipeConfig.pressureRating ? `PN${pipeConfig.pressureRating}` : '';
  const diameterStr = pipeConfig.diameter ? `OD${pipeConfig.diameter}` : '';
  const industryLabel = selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : '';
  
  // Concise Current Active Configuration Summary (e.g. PE100 · PN10 · Water & Municipal)
  const configSummaryParts = [materialStr, pressureStr, industryLabel].filter(Boolean);
  const configSummary = configSummaryParts.length > 0 ? configSummaryParts.join(' · ') : 'PE100 · DIN 8074';

  // Subtitle/current active action for step
  const getCurrentStepLabel = (step: number) => {
    switch (step) {
      case 1:
        return isFa ? 'انتخاب حوزه صنعت' : 'Selecting Industry';
      case 2:
        return isFa ? 'تعیین کاربرد و سیال' : 'Specifying Application';
      case 3:
        return isFa ? 'انتخاب گرید رزین' : 'Selecting Material Grade';
      case 4:
        return isFa ? 'تنظیم قطر خارجی' : 'Setting Outer Diameter';
      case 5:
        return isFa ? 'تعیین کلاس فشار کاری' : 'Setting Working Pressure';
      case 6:
        return isFa ? 'تعیین شرایط محیط و نصب' : 'Configuring Installation';
      case 7:
      default:
        return isFa ? 'مرور نهایی پرونده فنی' : 'Reviewing Engineering Data';
    }
  };

  // Question-aware key context highlight
  const getQuestionAwareHighlight = () => {
    switch (currentQuestion) {
      case 1:
        return null;
      case 2:
        return selectedIndustry ? { label: isFa ? 'حوزه مبنا' : 'Baseline Sector', value: getIndustryLabel(selectedIndustry, isFa) } : null;
      case 3:
        return pipeConfig.pipeType ? { label: isFa ? 'کاربرد خط' : 'Application', value: pipeConfig.pipeType } : null;
      case 4:
        return { label: isFa ? 'متریال و فشار' : 'Material & PN', value: `${materialStr} ${pressureStr ? '· ' + pressureStr : ''}` };
      case 5:
        return pipeConfig.diameter ? { label: isFa ? 'قطر انتخابی' : 'Selected OD', value: `OD ${pipeConfig.diameter} mm` } : null;
      case 6:
        return { label: isFa ? 'کلاس لوله' : 'Pipe Class', value: `${materialStr} ${pressureStr ? '· ' + pressureStr : ''}` };
      case 7:
      default:
        return null;
    }
  };

  const questionHighlight = getQuestionAwareHighlight();

  // Technical standard tags
  const tags: string[] = [];
  if (pipeConfig.material) tags.push(pipeConfig.material.toUpperCase());
  if (pipeConfig.pressureRating) tags.push(`PN${pipeConfig.pressureRating}`);
  if (pipeConfig.diameter) tags.push(`OD${pipeConfig.diameter}`);
  tags.push('DIN 8074');
  tags.push('ISO 4427');

  if (currentQuestion === 7) {
    return (
      <div
        id="engineering-context-panel-completed"
        className={`flex flex-col bg-white text-slate-800 select-none w-full max-w-full overflow-hidden transition-all duration-200 ${
          isMobileDrawer
            ? 'p-2.5 rounded-xl border border-[#D8E3F0]'
            : 'rounded-xl border border-[#D8E3F0] p-3 sm:p-3.5 shadow-2xs space-y-2.5'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#D8E3F0] pb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16B26A] shrink-0" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
              {isFa ? 'پروژه جاری' : 'CURRENT PROJECT'}
            </span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold bg-[#16B26A]/10 text-[#16B26A] border border-[#16B26A]/20 shrink-0">
            {isFa ? 'تکمیل شد' : 'Completed'}
          </span>
        </div>

        <div className="space-y-1.5 text-xs font-mono">
          <div className="flex items-center justify-between bg-[#F8FAFD] p-2 rounded-lg border border-slate-100">
            <span className="text-slate-500 font-sans text-[10.5px]">{isFa ? 'کد پروژه:' : 'Project ID:'}</span>
            <span className="font-bold text-[#123F8A]">#CSZ-24081</span>
          </div>

          <div className="flex items-center justify-between bg-[#F8FAFD] p-2 rounded-lg border border-slate-100">
            <span className="text-slate-500 font-sans text-[10.5px]">{isFa ? 'کاربرد / صنعت:' : 'Application:'}</span>
            <span className="font-bold text-slate-800 truncate font-sans text-[11px]">
              {selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : (isFa ? 'انتقال و توزیع' : 'Transmission')}
            </span>
          </div>

          <div className="flex items-center justify-between bg-[#F8FAFD] p-2 rounded-lg border border-slate-100">
            <span className="text-slate-500 font-sans text-[10.5px]">{isFa ? 'محصول / متریال:' : 'Product:'}</span>
            <span className="font-bold text-[#123F8A]">{materialStr || 'PE100'}</span>
          </div>

          <div className="flex items-center justify-between bg-[#16B26A]/5 p-2 rounded-lg border border-[#16B26A]/20">
            <span className="text-slate-500 font-sans text-[10.5px]">{isFa ? 'وضعیت پیکربندی:' : 'Status:'}</span>
            <span className="font-extrabold text-[#16B26A] flex items-center gap-1 font-sans text-[11px]">
              <span>✓</span>
              <span>{isFa ? 'پیکربندی تکمیل شد' : 'Configuration completed'}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="engineering-context-panel"
      className={`flex flex-col bg-white text-slate-800 select-none w-full max-w-full overflow-hidden transition-all duration-200 ${
        isMobileDrawer
          ? 'p-2.5 rounded-xl border border-[#D8E3F0]'
          : 'rounded-xl border border-[#D8E3F0] p-3 sm:p-3.5 shadow-2xs'
      }`}
    >
      {/* 1. COMPACT PROJECT CONTEXT HEADER */}
      <div className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16B26A] shrink-0" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 truncate">
              {isFa ? 'پرونده پروژه' : 'PROJECT CONTEXT'}
            </span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold bg-[#123F8A]/8 text-[#123F8A] border border-[#123F8A]/15 shrink-0">
            #CSZ-24081
          </span>
        </div>

        {/* 2. COMPACT CURRENT CONFIGURATION HEADLINE */}
        <div className="mt-1.5">
          <motion.div
            key={configSummary}
            initial={{ opacity: 0, y: -1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-1.5 flex-wrap"
          >
            <span className="text-xs sm:text-[13px] font-mono font-black text-[#123F8A] leading-tight">
              <bdi>{configSummary}</bdi>
            </span>
            {diameterStr && (
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[#FF7A1A]/10 text-[#FF7A1A] border border-[#FF7A1A]/20">
                <bdi>{diameterStr}</bdi>
              </span>
            )}
          </motion.div>
        </div>

        {/* 3. QUESTION-AWARE ACTIVE CONTEXT SPOTLIGHT (IF RELEVANT) */}
        {questionHighlight && (
          <div className="mt-2 flex items-center justify-between bg-[#F8FAFD] px-2 py-1 rounded-md border border-slate-100 text-[10.5px]">
            <span className="text-slate-400 font-medium">{questionHighlight.label}:</span>
            <span className="font-mono font-bold text-[#123F8A] truncate max-w-[140px]"><bdi>{questionHighlight.value}</bdi></span>
          </div>
        )}
      </div>

      {/* 4. PROGRESSIVE DISCLOSURE TOGGLE BUTTON */}
      <div className="pt-1 pb-1 border-t border-[#D8E3F0]/80">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between py-1 text-[11px] font-bold text-slate-500 hover:text-[#123F8A] transition cursor-pointer"
          aria-expanded={isExpanded}
        >
          <div className="flex items-center gap-1.5">
            <FileText className="w-3 h-3 text-[#123F8A]" />
            <span>{isFa ? (isExpanded ? 'بستن مشخصات پروژه' : 'مشاهده مشخصات پروژه') : (isExpanded ? 'Hide Project Specs' : 'View Project Specs')}</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>

        {/* EXPANDED PROJECT METADATA DETAILS */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden pt-1.5 space-y-2 text-xs font-mono"
            >
              {/* GROUP A: APPLICATION CONTEXT */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  {isFa ? 'کاربرد و سیال' : 'APPLICATION CONTEXT'}
                </span>
                <div className="grid grid-cols-2 gap-1.5 bg-[#F8FAFD] p-1.5 sm:p-2 rounded-lg border border-slate-100">
                  <div className="min-w-0">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'حوزه صنعت' : 'Sector'}
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-800 truncate block mt-0.5" title={selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : ''}>
                      <bdi>{selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : (isFa ? 'تعیین‌نشده' : 'Pending')}</bdi>
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'نوع خط' : 'Type'}
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-800 truncate block mt-0.5" title={pipeConfig.pipeType || ''}>
                      <bdi>{pipeConfig.pipeType || (isFa ? 'تعیین‌نشده' : 'Pending')}</bdi>
                    </span>
                  </div>
                </div>
              </div>

              {/* GROUP B: TECHNICAL SPECIFICATIONS */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  {isFa ? 'مشخصات فنی ابعادی' : 'TECHNICAL SPECIFICATIONS'}
                </span>
                <div className="grid grid-cols-2 gap-1.5 bg-[#F8FAFD] p-1.5 sm:p-2 rounded-lg border border-slate-100">
                  <div className="min-w-0">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'متریال رزین' : 'Material'}
                    </span>
                    <span className="text-[10.5px] font-extrabold text-[#123F8A] block mt-0.5 truncate">
                      <bdi>{(pipeConfig.material || 'PE100').toUpperCase()}</bdi>
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'کلاس فشار' : 'Pressure'}
                    </span>
                    <span className="text-[10.5px] font-extrabold text-[#16B26A] block mt-0.5 truncate">
                      <bdi>{pipeConfig.pressureRating ? `PN ${pipeConfig.pressureRating} Bar` : (isFa ? 'تعیین‌نشده' : 'Pending')}</bdi>
                    </span>
                  </div>
                  <div className="min-w-0 pt-1 border-t border-slate-200/60">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'قطر خارجی' : 'Diameter'}
                    </span>
                    <span className="text-[10.5px] font-extrabold text-[#123F8A] block mt-0.5 truncate">
                      <bdi>{pipeConfig.diameter ? `OD ${pipeConfig.diameter} mm` : (isFa ? 'تعیین‌نشده' : 'Pending')}</bdi>
                    </span>
                  </div>
                  <div className="min-w-0 pt-1 border-t border-slate-200/60">
                    <span className="text-[9px] text-slate-400 block font-sans truncate">
                      {isFa ? 'روش نصب' : 'Installation'}
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-700 truncate block mt-0.5" title={installationType ? getInstallLabel(installationType, isFa) : ''}>
                      <bdi>{installationType ? getInstallLabel(installationType, isFa) : (isFa ? 'تعیین‌نشده' : 'Pending')}</bdi>
                    </span>
                  </div>
                </div>
              </div>

              {/* COMPLIANCE STANDARDS TAGS */}
              <div className="pt-1 border-t border-slate-200/60">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  {isFa ? 'استانداردهای تطبیق' : 'COMPLIANCE STANDARDS'}
                </span>
                <div className="flex flex-wrap gap-1">
                  {tags.slice(0, 4).map((tag, idx) => (
                    <span
                      key={`tag-${tag}-${idx}`}
                      className="px-1.5 py-0.5 rounded bg-[#F4F7FB] border border-[#D8E3F0] text-slate-700 text-[9px] font-mono font-bold tracking-tight"
                    >
                      <bdi>{tag}</bdi>
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5. CURRENT ACTIVE STEP STATUS FOOTER */}
      <div className="pt-1.5 border-t border-[#D8E3F0] flex items-center justify-between min-w-0 mt-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#123F8A] animate-pulse shrink-0" />
          <span className="text-[9.5px] font-sans font-medium text-slate-500 shrink-0">
            {isFa ? `مرحله ${currentQuestion} از ۷:` : `Step ${currentQuestion}/7:`}
          </span>
        </div>
        <span className="text-[9.5px] font-sans font-bold text-[#123F8A] truncate max-w-[110px]">
          {getCurrentStepLabel(currentQuestion)}
        </span>
      </div>
    </div>
  );
};
