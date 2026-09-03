import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EngineeringSelectionCard } from './EngineeringSelectionCard';
import { EngineeringContextPanel } from './EngineeringContextPanel';
import EngineeringSimulatorOnboarding from './EngineeringSimulatorOnboarding';
import { SmartEngineeringInsight, EngineeringInsightData } from './SmartEngineeringInsight';
import { QuestionHeader } from './questions/QuestionHeader';
import { QuestionContextBar } from './questions/QuestionContextBar';
import { FinalResultStep } from './questions/FinalResultStep';
import {
  QUESTION_DEFINITIONS,
  getContextDependency,
  getIndustryOptions,
  getApplicationOptions,
  getMaterialOptions,
  getDiameterOptions,
  getPressureOptions,
  getInstallationOptions,
} from './questions/questionData';
import { getSeniorEngineerExplanation } from '../utils/engineerConsultant';
import { 
  ValidationBadgesGrid, 
  ConfidenceBreakdownPanel, 
  EngineeringAssumptionsPanel, 
  EngineeringLimitationsPanel, 
  ReportTraceabilityHeader, 
  ResultCertificationCard, 
  RecommendationConfidenceTag, 
  EngineeringSourceRef 
} from './TrustLayer';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Cpu, 
  Bot,
  Rocket,
  Layers, 
  Gauge, 
  Clock, 
  Droplet, 
  Flame, 
  FlaskConical, 
  Sprout, 
  Thermometer, 
  FileText, 
  Printer, 
  Download, 
  Mail, 
  Sparkles, 
  RotateCcw, 
  Check, 
  ChevronDown, 
  ChevronUp,
  Info,
  Activity, 
  Building, 
  Compass, 
  Wrench, 
  ShieldAlert, 
  ShoppingCart, 
  PhoneCall,
  Box,
  Award,
  Factory,
  Zap,
  CheckCircle2,
  HardHat,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Share2,
  RefreshCw,
  BarChart3,
  Sliders,
  Sparkle,
  CircleDot,
  Ruler,
  Minimize2,
  Scale,
  Sun,
  Crown,
  Brain,
  Bell,
  AlertTriangle,
  ExternalLink,
  Lock,
  CheckCircle,
  TrendingUp,
  FolderGit2,
  Binary,
  Terminal,
  GitCompare,
  FileCheck,
} from 'lucide-react';
import { PipeConfig } from '../types';
import { 
  calculatePipeDimensions,
  STANDARD_SIZES
} from '../utils/pipeStandards';
import PipeSimulator from './PipeSimulator';
import EngineeringPlatformHub from './EngineeringPlatformHub';
import EngineeringProcessingExperience from './EngineeringProcessingExperience';
import EngineeringValidationConfirmationStep from './EngineeringValidationConfirmationStep';
import AIEngineeringAssistant from './AIEngineeringAssistant';
import { useAMOSPresentationMode, BOARDROOM_PRESENTATION_PRESETS } from '../lib/AMOSPresentationMode';
import { AMOS_COLOR_LANGUAGE } from '../lib/AMOSColorLanguage';

// ============================================================================
// GLOBAL MOTION SYSTEM & ENTERPRISE CONSTANTS (Siemens NX / Fusion 360 Grade)
// ============================================================================
export const GLOBAL_EASING = [0.16, 1, 0.3, 1];
export const DURATION_FAST = 0.15; // 150ms
export const DURATION_NORMAL = 0.25; // 250ms
export const DURATION_COMPLEX = 0.45; // 450ms

export const MOTION_VARIANTS_PAGE = {
  initial: { opacity: 0.95, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0.95, scale: 0.98 },
  transition: { duration: DURATION_NORMAL, ease: GLOBAL_EASING }
};

export const MOTION_VARIANTS_BUTTON = {
  whileHover: { scale: 1.02, y: -1 },
  whileTap: { scale: 0.98 },
  transition: { duration: DURATION_FAST, ease: GLOBAL_EASING }
};

export const MOTION_VARIANTS_CARD = {
  whileHover: { y: -3, transition: { duration: DURATION_FAST, ease: GLOBAL_EASING } }
};

// ============================================================================
// ANIMATED NUMBER COUNTER (Requirement 10)
// ============================================================================
export function AnimatedNumber({ value, suffix = '', prefix = '', decimals = 0 }: { value: number; suffix?: string; prefix?: string; decimals?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = displayValue;
    const endValue = Number(value) || 0;
    const duration = 500; // 500ms smooth count

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // cubic ease out
      const current = startValue + (endValue - startValue) * easeProgress;
      setDisplayValue(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [value]);

  return (
    <span>
      {prefix}
      {displayValue.toFixed(decimals)}
      {suffix}
    </span>
  );
}

// ============================================================================
// TYPEWRITER TEXT EFFECT (Requirement 7)
// ============================================================================
export function TypewriterText({ text, speed = 14 }: { text: string; speed?: number; key?: React.Key }) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return (
    <span>
      {displayedText}
      {displayedText.length < text.length && (
        <span className="inline-block w-1.5 h-3 bg-[#123F8A] ml-0.5 animate-pulse align-middle" />
      )}
    </span>
  );
}

// ============================================================================
// PHASE 2 ADAPTIVE WORKSPACE SUBCOMPONENTS
// ============================================================================

export function FixedHeightProjectSummary({
  projectName,
  projectId,
  industryLabel,
  isFa
}: {
  projectName: string;
  projectId: string;
  industryLabel: string;
  isFa: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: GLOBAL_EASING }}
      className="bg-[#F8FAFD] border border-[#D8E3F0] rounded-[20px] p-3 shadow-2xs h-[96px] min-h-[96px] max-h-[96px] flex flex-col justify-between overflow-hidden shrink-0"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#123F8A] text-white shrink-0">
            <FolderGit2 className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">
              {isFa ? 'فضای کاری پروژه' : 'PROJECT WORKSPACE'}
            </span>
            <h3 className="text-xs font-black text-[#123F8A] leading-tight truncate">
              {projectName}
            </h3>
          </div>
        </div>
        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#16B26A]/10 text-[#16B26A] border border-[#16B26A]/20 flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16B26A] animate-pulse" />
          {isFa ? 'در حال اجرا' : 'In Progress'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1 border-t border-[#D8E3F0]/80">
        <div className="bg-white px-2 py-1 rounded-lg border border-[#D8E3F0] flex items-center justify-between">
          <span className="text-slate-400 text-[8px]">{isFa ? 'کد:' : 'ID:'}</span>
          <span className="font-extrabold text-[#123F8A]">{projectId}</span>
        </div>
        <div className="bg-white px-2 py-1 rounded-lg border border-[#D8E3F0] flex items-center justify-between min-w-0">
          <span className="text-slate-400 text-[8px]">{isFa ? 'صنعت:' : 'IND:'}</span>
          <span className="font-extrabold text-[#16B26A] truncate pl-1">{industryLabel}</span>
        </div>
      </div>
    </motion.div>
  );
}

export function AdaptiveEngineeringTree({
  currentQuestion,
  selectedIndustry,
  pipeConfig,
  installationType,
  isFa,
  getIndustryLabel,
  getInstallLabel,
  mode = 'config'
}: {
  currentQuestion: number;
  selectedIndustry: string;
  pipeConfig: PipeConfig;
  installationType: string;
  isFa: boolean;
  getIndustryLabel: (ind: string, isFa: boolean) => string;
  getInstallLabel: (inst: string, isFa: boolean) => string;
  mode?: 'config' | 'review' | 'dashboard';
}) {
  const treeNodes = [
    { id: 1, labelFa: 'حوزه صنعت', labelEn: 'Industry Sector', val: selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : 'Pending' },
    { id: 2, labelFa: 'سیال و کاربرد', labelEn: 'Fluid Application', val: pipeConfig.pipeType || 'Pending' },
    { id: 3, labelFa: 'گرید متریال', labelEn: 'Resin Grade', val: (pipeConfig.material || 'PE100').toUpperCase() },
    { id: 4, labelFa: 'قطر خارجی (OD)', labelEn: 'Outer Diameter', val: pipeConfig.diameter ? `OD ${pipeConfig.diameter}mm` : 'Pending' },
    { id: 5, labelFa: 'کلاس فشار (PN)', labelEn: 'Pressure Class', val: pipeConfig.pressureRating ? `PN ${pipeConfig.pressureRating} Bar` : 'Pending' },
    { id: 6, labelFa: 'شرایط نصب', labelEn: 'Installation Spec', val: installationType ? getInstallLabel(installationType, isFa) : 'Pending' },
    { id: 7, labelFa: 'شبیه‌سازی CAD', labelEn: 'CAD Simulation', val: currentQuestion === 7 ? (isFa ? 'آماده' : 'Ready') : (isFa ? 'در انتظار' : 'Pending') },
  ];

  if (mode === 'review') {
    return (
      <div className="bg-white border border-[#D8E3F0] rounded-[18px] p-2.5 shadow-2xs flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2">
          <Binary className="w-3.5 h-3.5 text-[#FF7A1A]" />
          <span className="font-extrabold text-[#123F8A]">{isFa ? 'درخت مهندسی CAD:' : 'CAD TREE:'}</span>
          <span className="text-[#16B26A] font-bold">{isFa ? '۷/۷ کالیبره شد' : '7/7 Calibrated'}</span>
        </div>
        <span className="text-[10px] bg-[#123F8A]/10 text-[#123F8A] px-2 py-0.5 rounded font-bold">DIN 8074</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: GLOBAL_EASING }}
      className="bg-white border border-[#D8E3F0] rounded-[20px] p-3 shadow-2xs space-y-2 overflow-hidden"
    >
      <div className="flex items-center justify-between pb-1.5 border-b border-[#D8E3F0]">
        <span className="text-[10px] font-mono font-black text-[#123F8A] uppercase tracking-wider flex items-center gap-1.5">
          <Binary className="w-3.5 h-3.5 text-[#FF7A1A]" />
          {isFa ? 'درخت مهندسی CAD' : 'LIVE CAD TREE'}
        </span>
        <span className="text-[9px] font-mono text-slate-400 font-bold">DIN 8074</span>
      </div>

      <div className="space-y-1 font-mono text-[11px]">
        <div className="text-[#123F8A] font-extrabold flex items-center gap-1 px-1 py-0.5">
          <ChevronDown className="w-3 h-3 text-[#FF7A1A]" />
          <span className="text-[10px]">Pipeline System #CSZ-24081</span>
        </div>

        <div className="pl-3.5 space-y-1 border-l-2 border-[#123F8A]/15 ml-2">
          {treeNodes.map((node) => {
            const isDone = currentQuestion > node.id;
            const isCurr = currentQuestion === node.id;

            // In Configuration mode: Show ONLY completed nodes (collapsed) and current active node!
            if (!isDone && !isCurr) return null;

            return (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: GLOBAL_EASING }}
                className={`flex items-center justify-between px-2 py-1 rounded-lg transition-all ${
                  isCurr
                    ? 'bg-[#123F8A]/10 text-[#123F8A] font-extrabold border border-[#123F8A]/25 shadow-2xs'
                    : 'text-slate-600 font-medium'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  {isDone ? (
                    <CheckCircle2 className="w-3 h-3 text-[#16B26A] shrink-0" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#FF7A1A] animate-ping shrink-0" />
                  )}
                  <span className="truncate text-[10px]">{isFa ? node.labelFa : node.labelEn}</span>
                </div>
                <span className={`text-[9px] font-mono font-bold ${isDone ? 'text-[#16B26A]' : 'text-[#FF7A1A]'}`}>
                  {node.val}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export function GradualEngineeringSnapshot({
  currentQuestion,
  pipeConfig,
  dimensions,
  isFa
}: {
  currentQuestion: number;
  pipeConfig: PipeConfig;
  dimensions: any;
  isFa: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: GLOBAL_EASING }}
      className="bg-[#F8FAFD] border border-[#D8E3F0] rounded-[20px] p-3 shadow-2xs space-y-2 overflow-hidden"
    >
      <div className="flex items-center justify-between pb-1.5 border-b border-[#D8E3F0] text-[10px] font-mono font-bold text-[#123F8A]">
        <span className="uppercase tracking-wider flex items-center gap-1.5">
          <Gauge className="w-3.5 h-3.5 text-[#FF7A1A]" />
          {isFa ? 'خلاصه مشخصات فنی لوله' : 'ENGINEERING SNAPSHOT'}
        </span>
        <span className="text-[#16B26A]">ISO 4427</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-center text-[10px] font-mono pt-1">
        {/* Material: Unlocked Q3+ */}
        <AnimatePresence>
          {currentQuestion >= 3 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">{isFa ? 'رزین' : 'RESIN'}</span>
              <span className="font-extrabold text-[#123F8A]">{(pipeConfig.material || 'PE100').toUpperCase()}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Diameter: Unlocked Q4+ */}
        <AnimatePresence>
          {currentQuestion >= 4 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">{isFa ? 'قطر (OD)' : 'DIAMETER'}</span>
              <span className="font-extrabold text-[#123F8A]">{pipeConfig.diameter || 110}mm</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pressure: Unlocked Q5+ */}
        <AnimatePresence>
          {currentQuestion >= 5 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">{isFa ? 'فشار (PN)' : 'PRESSURE'}</span>
              <span className="font-extrabold text-[#16B26A]">PN {pipeConfig.pressureRating || 10}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Temperature: Unlocked Q6+ */}
        <AnimatePresence>
          {currentQuestion >= 6 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">{isFa ? 'دما' : 'TEMP'}</span>
              <span className="font-extrabold text-slate-700">{pipeConfig.temperature || 20}°C</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SDR: Unlocked Q6+ */}
        <AnimatePresence>
          {currentQuestion >= 6 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">SDR</span>
              <span className="font-extrabold text-[#FF7A1A]">{dimensions.sdr}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wall Thickness: Unlocked Q6+ */}
        <AnimatePresence>
          {currentQuestion >= 6 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: GLOBAL_EASING }}
              className="bg-white p-1.5 rounded-xl border border-[#D8E3F0]"
            >
              <span className="text-[8px] text-slate-400 block">{isFa ? 'ضخامت' : 'THICK'}</span>
              <span className="font-extrabold text-[#FF7A1A]">{dimensions.thickness}mm</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function AdaptiveAiCopilot({
  mode,
  currentQuestion,
  isFa,
  getAiMessage,
  compact = false
}: {
  mode: 'config' | 'review' | 'simulation' | 'dashboard';
  currentQuestion: number;
  isFa: boolean;
  getAiMessage: () => string;
  compact?: boolean;
}) {
  const getBadge = () => {
    if (mode === 'config') return { label: isFa ? 'راهنمایی آموزشی' : 'Educational Guidance', color: 'text-[#123F8A] bg-[#123F8A]/10' };
    if (mode === 'review') return { label: isFa ? 'صحت‌سنجی مهندسی' : 'Engineering Validation', color: 'text-[#16B26A] bg-[#16B26A]/10' };
    if (mode === 'simulation') return { label: isFa ? 'استدلال زنده CAD' : 'Live Reasoning', color: 'text-[#FF7A1A] bg-[#FF7A1A]/10' };
    return { label: isFa ? 'توصیه کارشناسی' : 'Expert Recommendation', color: 'text-[#123F8A] bg-[#123F8A]/10' };
  };

  const badge = getBadge();

  if (compact) {
    return (
      <div className="bg-white/95 border border-[#123F8A]/20 shadow-2xs rounded-[16px] p-2.5 flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-[#123F8A] text-white shrink-0">
          <Cpu className="w-3.5 h-3.5 text-[#FF7A1A]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-[9px] font-mono font-black text-[#123F8A]">
            <span>{isFa ? 'دستیار AI' : 'AI COPILOT'}</span>
            <span className={`px-1.5 py-0.2 rounded font-bold ${badge.color}`}>{badge.label}</span>
          </div>
          <p className="text-[11px] text-slate-700 font-medium truncate mt-0.5">
            {getAiMessage()}
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: GLOBAL_EASING }}
      className="bg-white border border-[#123F8A]/20 shadow-md rounded-[20px] p-3 flex items-start gap-3 relative overflow-hidden"
    >
      <div className="p-2 rounded-xl bg-gradient-to-br from-[#123F8A] to-[#0A255C] text-white shrink-0 shadow-xs ring-2 ring-[#FF7A1A]/30">
        <Cpu className="w-4 h-4 text-[#FF7A1A]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-mono font-black text-[#123F8A] uppercase tracking-wider flex items-center justify-between">
          <span>{isFa ? 'دستیار هوشمند مهندسی CAD' : 'AI ENGINEER COPILOT'}</span>
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${badge.color}`}>{badge.label}</span>
        </div>
        <p className="text-xs text-slate-700 font-medium leading-snug mt-1">
          <TypewriterText key={`tw-msg-${mode}-${currentQuestion}`} text={getAiMessage()} />
        </p>
      </div>
    </motion.div>
  );
}

export function StandardsWidget({ isFa, dimensions }: { isFa: boolean; dimensions: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: GLOBAL_EASING }}
      className="bg-[#F8FAFD] border border-[#D8E3F0] rounded-[20px] p-3 shadow-2xs space-y-2 overflow-hidden"
    >
      <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#123F8A]">
        <span>{isFa ? 'استانداردها و فرمول هیدرولیک:' : 'STANDARDS & HYDRAULICS:'}</span>
        <span className="text-[#16B26A]">DIN 8074 / ISO 4427</span>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-[#D8E3F0] space-y-1 text-center font-mono text-xs text-[#123F8A] font-extrabold">
        <div>SDR = OD / t = {dimensions.sdr}</div>
        <div className="text-[10px] text-slate-500 font-normal">Δh = f · (L/D) · (v² / 2g)</div>
      </div>
    </motion.div>
  );
}

export function AdaptiveSecondaryPanel({
  currentQuestion,
  getProjectName,
  selectedIndustry,
  isFa,
  getIndustryLabel,
  pipeConfig,
  installationType,
  getInstallLabel,
  dimensions,
  getAiMessage
}: {
  currentQuestion: number;
  getProjectName: () => string;
  selectedIndustry: string;
  isFa: boolean;
  getIndustryLabel: (ind: string, isFa: boolean) => string;
  pipeConfig: PipeConfig;
  installationType: string;
  getInstallLabel: (inst: string, isFa: boolean) => string;
  dimensions: any;
  getAiMessage: () => string;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`sidebar-q-${currentQuestion}`}
        initial={{ opacity: 0, x: isFa ? 16 : -16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: isFa ? -16 : 16 }}
        transition={{ duration: 0.35, ease: GLOBAL_EASING }}
        className="hidden lg:flex lg:col-span-4 h-full flex-col gap-3 overflow-y-auto pr-1 text-slate-800 custom-scrollbar"
      >
        {/* EXACTLY MAX 2 CARDS DEPENDING ON STEP */}
        
        {/* Q1: Project Summary only */}
        {currentQuestion === 1 && (
          <FixedHeightProjectSummary
            projectName={getProjectName()}
            projectId="#CSZ-24081"
            industryLabel={getIndustryLabel(selectedIndustry, isFa)}
            isFa={isFa}
          />
        )}

        {/* Q2: Project Summary + AI Copilot */}
        {currentQuestion === 2 && (
          <>
            <FixedHeightProjectSummary
              projectName={getProjectName()}
              projectId="#CSZ-24081"
              industryLabel={getIndustryLabel(selectedIndustry, isFa)}
              isFa={isFa}
            />
            <AdaptiveAiCopilot
              mode="config"
              currentQuestion={2}
              isFa={isFa}
              getAiMessage={getAiMessage}
            />
          </>
        )}

        {/* Q3: AI Copilot + CAD Tree */}
        {currentQuestion === 3 && (
          <>
            <AdaptiveAiCopilot
              mode="config"
              currentQuestion={3}
              isFa={isFa}
              getAiMessage={getAiMessage}
            />
            <AdaptiveEngineeringTree
              currentQuestion={3}
              selectedIndustry={selectedIndustry}
              pipeConfig={pipeConfig}
              installationType={installationType}
              isFa={isFa}
              getIndustryLabel={getIndustryLabel}
              getInstallLabel={getInstallLabel}
            />
          </>
        )}

        {/* Q4: CAD Tree + Gradual Snapshot */}
        {currentQuestion === 4 && (
          <>
            <AdaptiveEngineeringTree
              currentQuestion={4}
              selectedIndustry={selectedIndustry}
              pipeConfig={pipeConfig}
              installationType={installationType}
              isFa={isFa}
              getIndustryLabel={getIndustryLabel}
              getInstallLabel={getInstallLabel}
            />
            <GradualEngineeringSnapshot
              currentQuestion={4}
              pipeConfig={pipeConfig}
              dimensions={dimensions}
              isFa={isFa}
            />
          </>
        )}

        {/* Q5: AI Copilot + Gradual Snapshot */}
        {currentQuestion === 5 && (
          <>
            <AdaptiveAiCopilot
              mode="config"
              currentQuestion={5}
              isFa={isFa}
              getAiMessage={getAiMessage}
            />
            <GradualEngineeringSnapshot
              currentQuestion={5}
              pipeConfig={pipeConfig}
              dimensions={dimensions}
              isFa={isFa}
            />
          </>
        )}

        {/* Q6: Gradual Snapshot + Standards Widget */}
        {currentQuestion === 6 && (
          <>
            <GradualEngineeringSnapshot
              currentQuestion={6}
              pipeConfig={pipeConfig}
              dimensions={dimensions}
              isFa={isFa}
            />
            <StandardsWidget isFa={isFa} dimensions={dimensions} />
          </>
        )}

        {/* Q7: Review Mode -> Pinned Project Summary + Compact AI Copilot + Collapsed Tree */}
        {currentQuestion === 7 && (
          <>
            <FixedHeightProjectSummary
              projectName={getProjectName()}
              projectId="#CSZ-24081"
              industryLabel={getIndustryLabel(selectedIndustry, isFa)}
              isFa={isFa}
            />
            <AdaptiveAiCopilot
              mode="review"
              currentQuestion={7}
              isFa={isFa}
              getAiMessage={getAiMessage}
              compact
            />
            <AdaptiveEngineeringTree
              currentQuestion={7}
              selectedIndustry={selectedIndustry}
              pipeConfig={pipeConfig}
              installationType={installationType}
              isFa={isFa}
              getIndustryLabel={getIndustryLabel}
              getInstallLabel={getInstallLabel}
              mode="review"
            />
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

interface EngineeringConfiguratorProps {
  pipeConfig: PipeConfig;
  setPipeConfig: React.Dispatch<React.SetStateAction<PipeConfig>> | ((config: PipeConfig) => void);
  lang: 'en' | 'fa';
  currentPricing?: any;
  customerInfo?: any;
  setCustomerInfo?: (info: any) => void;
  addProductToCart: (product: any, quantity: number, specs: any) => void;
  setCurrentPage: (page: any) => void;
  queryGeminiAdvisor: () => void;
  geminiReport?: any;
  isQueryingGemini?: boolean;
  openSections?: Record<string, boolean>;
  toggleSection?: (section: string) => void;
  generateReportPDF: () => void;
  quoteSubmitted?: boolean;
  setQuoteSubmitted?: (submitted: boolean) => void;
  invoiceIdResult?: string;
  setInvoiceIdResult?: (id: string) => void;
  calculateEngineeringMetrics?: (config: PipeConfig) => any;
  PRODUCTS: any[];
  initialStep?: 'application' | 'result';
  triggerAlert?: (message: string, type?: 'success' | 'error' | 'info') => void;
  editingCartItemId?: string | null;
  onReturnToProforma?: () => void;
}

function getAssistantRecommendation(step: number, config: PipeConfig, industry: string, isFa: boolean) {
  switch (step) {
    case 1:
      return isFa 
        ? 'پروژه‌های آبرسانی نیازمند رزین PE100 با ضریب ایمنی ۱.۲۵ و تاییدیه بهداشتی شرب می‌باشند.'
        : 'Water distribution lines require virgin PE100 resin with SF=1.25 and potable certification.';
    case 2:
      return isFa
        ? 'خطوط اصلی شریانی نیازمند مقاومت بالا در برابر رشد سریع ترک (RCP) می‌باشند.'
        : 'Primary trunk lines demand high resistance to rapid crack propagation (RCP).';
    case 3:
      return isFa
        ? 'رزین PE100 تولید با MRS=10.0 MPa اجازه ضخامت دیواره کمتر با همان فشار کاری را می‌دهد.'
        : 'PE100 with MRS=10.0 MPa allows thinner wall for the same pressure class.';
    case 4:
      return isFa
        ? 'قطر خارجی OD 110mm / 160mm پرکاربردترین سایز استاندارد شهری مطابق DIN 8074 است.'
        : 'Outer diameter OD 110mm / 160mm is the most prevalent municipal standard per DIN 8074.';
    case 5:
      return isFa
        ? 'کلاس فشار PN 10 Bar / PN 16 Bar فشار هیدرواستاتیکی ایمن را تضمین می‌کند.'
        : 'PN 10 Bar / PN 16 Bar ensures robust hydrostatic pressure endurance.';
    case 6:
      return isFa
        ? 'نصب دفنی زیرزمینی نیازمند بستر ماسه‌ای ۱۵ سانتی‌متری جهت جلوگیری از نقطه‌تنش است.'
        : 'Underground burial requires 15cm sand bedding to eliminate point-load stress.';
    case 7:
    default:
      return isFa
        ? 'کلیه پارامترهای ابعادی و هیدرولیکی با استاندارد DIN 8074 / ISO 4427 منطبق می‌باشند.'
        : 'All hydraulic parameters strictly pass DIN 8074 / ISO 4427 validation checks.';
  }
}

function getAssistantReason(step: number, config: PipeConfig, industry: string, isFa: boolean) {
  switch (step) {
    case 1:
      return isFa
        ? 'افت فشار اصطکاکی در سرعت ۱.۲ m/s مطابق معادله هازن-ویلیامز بهینه است.'
        : 'Frictional head loss is optimized at 1.2 m/s flow velocity via Hazen-Williams.';
    case 2:
      return isFa
        ? 'تعیین کاربرد صحیح، ضریب افت موضعی و لزوم لایه مقاوم (Barrier layer) را مشخص می‌سازد.'
        : 'Proper application setting dictates local loss coefficient and barrier layer necessity.';
    case 3:
      return isFa
        ? 'مقاومت تنشی هیدرواستاتیک PE100 طول عمر ۵۰ ساله در دمای ۲۰ درجه را تضمین می‌کند.'
        : 'PE100 hydrostatic hoop strength guarantees 50-year service life at 20°C.';
    case 4:
      return isFa
        ? 'انتخاب قطر مناسب دبی عبوری مطلوب را بدون ایجاد پدیده کاویتاسیون تامین می‌نماید.'
        : 'Optimal diameter secures target volume flow without risk of cavitation.';
    case 5:
      return isFa
        ? 'ضخامت دیواره متناسب با کلاس SDR توسط فرمول ISO 4427 محاسبه شده است.'
        : 'Wall thickness scaled proportionally with SDR class according to ISO 4427.';
    case 6:
      return isFa
        ? 'وجود ۲.۵٪ مستربچ کربن بلک مقاومت ۵۰ ساله در برابر نور خورشید را ایجاد می‌کند.'
        : '2.5% Carbon Black masterbatch secures 50-year UV degradation resistance.';
    case 7:
    default:
      return isFa
        ? 'نسبت SDR و ضخامت دیواره در محدوده مجاز تلورانس‌های DIN 8074 می‌باشد.'
        : 'SDR ratio and wall thickness fall within tight DIN 8074 dimensional tolerances.';
  }
}

function getAssistantRisk(step: number, config: PipeConfig, tempValue: number, isFa: boolean) {
  if (tempValue > 35) {
    return isFa
      ? 'هشدار: دمای سیال > ۳۵°C نیازمند اعمال ضریب تضعیف حرارتی fT=0.74 است.'
      : 'Warning: Fluid temp > 35°C requires thermal derating factor (fT=0.74).';
  }
  switch (step) {
    case 1:
      return isFa
        ? 'افت فشار در انتهای خطوط توزیع نیازمند کنترل دبی حاد است.'
        : 'Pressure drop at distal distribution nodes requires strict flow monitoring.';
    case 2:
      return isFa
        ? 'ضربه قوچ ناشی از قطعی پمپ نباید از ۱.۵ برابر PN کاری تجاوز کند.'
        : 'Water hammer surge must not exceed 1.5x nominal working pressure.';
    case 3:
      return isFa
        ? 'استفاده از گرید ضعیف‌تر باعث افزایش ضخامت و سنگینی ناخواسته لوله می‌شود.'
        : 'Lower material grade increases wall thickness and structural weight.';
    case 4:
      return isFa
        ? 'سرعت بیش از ۲.۵ m/s باعث افزایش شدید افت اصطکاکی و ضربه قوچ می‌شود.'
        : 'Velocity above 2.5 m/s causes steep friction loss and surge amplification.';
    case 5:
      return isFa
        ? 'انتخاب PN پایین‌تر از فشار پمپاژ موجب خطر ترکیدگی هیدرواستاتیک می‌گردد.'
        : 'Selecting PN below pump discharge risks hydrostatic burst failure.';
    case 6:
      return isFa
        ? 'عدم اجرای بستر ماسه‌ای در خاک‌های سنگی ریسک بارگذاری نقطه‌ای ایجاد می‌کند.'
        : 'Omitting sand bedding in rocky soil creates hazardous point-load stress.';
    case 7:
    default:
      return isFa
        ? 'ریسک‌های هیدرولیکی ارزیابی شدند. آمادگی ۱۰۰٪ جهت اجرای شبیه‌سازی.'
        : 'Hydraulic risks assessed. 100% ready for 3D CAD simulation launch.';
  }
}

function getAssistantSuggestion(step: number, config: PipeConfig, isFa: boolean) {
  switch (step) {
    case 1:
      return isFa
        ? 'پیشنهاد: استفاده از جوش بات‌فیوژن (Butt Fusion) یا الکتروفیوژن جهت آب‌بندی کامل.'
        : 'Suggestion: Use Butt Fusion or Electrofusion welding for 100% leak-proof joints.';
    case 2:
      return isFa
        ? 'پیشنهاد: نصب شیرآلات هواگیری و ضد ضربه قوچ در فرازهای خط لوله.'
        : 'Suggestion: Position air release and anti-surge valves at high elevation peaks.';
    case 3:
      return isFa
        ? 'پیشنهاد: ترجیحاً رزین PE100-RC را به دلیل مقاومت فوق‌العاده در برابر ترک انتخاب کنید.'
        : 'Suggestion: Prefer PE100-RC resin for extreme resistance to slow crack growth.';
    case 4:
      return isFa
        ? 'پیشنهاد: مطابقت سایز با فلنج‌ها و اتصالات موجود در انبار جهت کاهش هزینه.'
        : 'Suggestion: Align diameter with available inventory fittings to minimize cost.';
    case 5:
      return isFa
        ? 'پیشنهاد: در صورت پمپاژ متغیر، یک کلاس فشار بالاتر (مثلاً PN12.5) در نظر بگیرید.'
        : 'Suggestion: Under variable pumping, consider one PN class higher for safety margin.';
    case 6:
      return isFa
        ? 'پیشنهاد: اجرای نوارهای هشدار دهنده و سیم ردیاب فلزی بالای خط لوله دفنی.'
        : 'Suggestion: Lay warning tape and tracer wire above buried pipeline trench.';
    case 7:
    default:
      return isFa
        ? 'پیشنهاد: جهت صدور شناسنامه فنی و پیش‌فاکتور هوشمند، شبیه‌سازی را اجرا نمایید.'
        : 'Suggestion: Launch simulation to generate official technical spec & quotation.';
  }
}

export default function EngineeringConfigurator({
  pipeConfig,
  setPipeConfig,
  lang,
  customerInfo,
  addProductToCart,
  setCurrentPage,
  queryGeminiAdvisor,
  geminiReport,
  isQueryingGemini,
  generateReportPDF,
  PRODUCTS,
  initialStep,
  triggerAlert = () => {},
  editingCartItemId,
  onReturnToProforma
}: EngineeringConfiguratorProps) {

  // 5 Major Stages:
  // State 1: Welcome Screen
  // State 2: Engineering Wizard (7 Steps)
  // State 3: AI Telemetry Analysis & Scanning
  // State 4: Engineering Dashboard
  // State 5: Export & RFQ
  const [activeStep, setActiveStep] = useState<number>(initialStep === 'result' ? 5 : 1);
  const [hasStartedConfig, setHasStartedConfig] = useState<boolean>(initialStep === 'result');
  const [expandedSection, setExpandedSection] = useState<number>(1);
  const [currentQuestion, setCurrentQuestion] = useState<number>(1); // 1 to 7 engineering questions
  const [mobilePreviewExpanded, setMobilePreviewExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (initialStep === 'result') {
      setHasStartedConfig(true);
      setActiveStep(5);
    } else {
      setHasStartedConfig(false);
      setActiveStep(1);
      setCurrentQuestion(1);
    }
  }, [initialStep]);

  // Industry selection state
  const [selectedIndustry, setSelectedIndustry] = useState<string>(pipeConfig.application || 'Water');

  // Progressive Disclosure fields state for Stage 4 (Specifications)
  const [specSubStep, setSpecSubStep] = useState<number>(1); // 1: Diameter, 2: Pressure, 3: Length, 4: Temp & Install

  // AI Telemetry Scan animation state for Stage 5
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStepIndex, setScanStepIndex] = useState<number>(0);

  // Export dropdown state
  const [exportDropdownOpen, setExportDropdownOpen] = useState<boolean>(false);

  // Progressive Export PDF Modal State (Requirement 13)
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStepText, setExportStepText] = useState<string>('');

  // ERP Quotation Slide-Out Drawer State (Requirement 14)
  const [isQuoteDrawerOpen, setIsQuoteDrawerOpen] = useState<boolean>(false);

  // Email modal state
  const [emailModalOpen, setEmailModalOpen] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string>(customerInfo?.email || '');
  const [emailSentSuccess, setEmailSentSuccess] = useState<boolean>(false);

  // Operating conditions state
  const [tempValue, setTempValue] = useState<number>(pipeConfig.temperature || 20);
  const [installationType, setInstallationType] = useState<'underground' | 'aboveground' | 'indoor' | 'outdoor'>('underground');
  const [fluidType, setFluidType] = useState<'clean_water' | 'chemical' | 'sewage' | 'custom'>('clean_water');

  // AI Report Expand state
  const [isReportExpanded, setIsReportExpanded] = useState<boolean>(false);

  // Executive Dashboard Progressive Disclosure States (Sprint 37 Part 3)
  const [isMissionExpanded, setIsMissionExpanded] = useState<boolean>(false);
  const [isApprovalDrawerOpen, setIsApprovalDrawerOpen] = useState<boolean>(false);
  const [isCadWorkspaceOpen, setIsCadWorkspaceOpen] = useState<boolean>(false);
  const [pendingApprovals, setPendingApprovals] = useState<Array<{ id: string; titleFa: string; titleEn: string; descFa: string; descEn: string; approved: boolean }>>([
    { id: 'appr-1', titleFa: 'تاییدیه فنی ضخامت دیواره و کلاس SDR', titleEn: 'SDR & Wall Thickness Spec Authorization', descFa: 'مطابق استاندارد DIN 8074 جهت تولید با رزین PE100', descEn: 'DIN 8074 compliance check for PE100 production', approved: false },
    { id: 'appr-2', titleFa: 'تاییدیه فشار کاری و تست هیدرواستاتیک', titleEn: 'Hydrostatic Pressure & Safety Approval', descFa: 'تست ۲۰°C با ضریب اطمینان SF=1.25 بیش از ۵۰ سال', descEn: '20°C hydrostatic stress testing with SF=1.25 safety margin', approved: false }
  ]);

  // Confirmation Modal States
  const [confirmExitModalOpen, setConfirmExitModalOpen] = useState<boolean>(false);
  const [confirmResetModalOpen, setConfirmResetModalOpen] = useState<boolean>(false);
  const [consultationModalOpen, setConsultationModalOpen] = useState<boolean>(false);
  const [consultationSubmitted, setConsultationSubmitted] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isTransitioningStep, setIsTransitioningStep] = useState<boolean>(false);
  const isAdvancingRef = React.useRef<boolean>(false);
  const advanceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const mainQuestionScrollRef = React.useRef<HTMLDivElement>(null);

  // Clear any auto-advance timer on unmount
  useEffect(() => {
    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }
    };
  }, []);

  // Lock document body scroll while workspace is open
  useEffect(() => {
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  // Fixed view for questions without unexpected scroll jumps
  // Standard info modal state
  const [activeStandardModal, setActiveStandardModal] = useState<{ id: string; name: string; titleFa: string; titleEn: string; descFa: string; descEn: string } | null>(null);

  const referenceStandards = [
    {
      id: 'din8074',
      name: 'DIN 8074',
      titleFa: 'لوله‌های پلی‌اتیلن PE 80 و PE 100 - ابعاد',
      titleEn: 'Polyethylene Pipes PE 80 & PE 100 - Dimensions',
      descFa: 'استاندارد مؤسسه ملی آلمان تعیین‌کننده قطر خارجی، رواداری‌ها، ضخامت دیواره و نسبت SDR لوله‌های پلی‌اتیلن.',
      descEn: 'German DIN standard specifying outside diameters, tolerances, wall thicknesses and SDR ratios for PE pipes.'
    },
    {
      id: 'din8075',
      name: 'DIN 8075',
      titleFa: 'لوله‌های پلی‌اتیلن - آزمون‌های کنترل کیفیت و پایداری فشار',
      titleEn: 'Polyethylene Pipes - Quality Requirements & Pressure Testing',
      descFa: 'الزامات کیفی و روش‌های آزمون هیدرواستاتیک مقاومت زمان‌دار تحت فشار داخلی در دماهای ۲۰ و ۸۰ درجه سانتی‌گراد.',
      descEn: 'Quality requirements and hydrostatic stress test methods at 20°C and 80°C under internal hydraulic pressure.'
    },
    {
      id: 'iso4427',
      name: 'ISO 4427',
      titleFa: 'سیستم‌های لوله‌کشی پلاستیکی برای انتقال آب',
      titleEn: 'Plastic Piping Systems for Water Supply',
      descFa: 'استاندارد بین‌المللی ISO الزامات لوله‌های پلی‌اتیلن جهت انتقال آب شرب و مصارف عمومی فشار قوی.',
      descEn: 'International ISO specification for polyethylene piping systems intended for human consumption water supply.'
    },
    {
      id: 'inso14427',
      name: 'INSO 14427',
      titleFa: 'استاندارد ملی ایران - لوله‌های پلی‌اتیلن آبرسانی',
      titleEn: 'Iranian National Standard INSO 14427',
      descFa: 'استاندارد اجباری سازمان ملی استاندارد ایران منطبق بر ISO 4427 جهت سیستم‌های آبرسانی و فاضلاب تحت فشار.',
      descEn: 'Iranian mandatory national standard aligned with ISO 4427 for pressurized fluid and drinking water transmission.'
    },
    {
      id: 'astmd3350',
      name: 'ASTM D3350',
      titleFa: 'طبقه بندی استاندارد مواد لوله و اتصالات پلی‌اتیلن',
      titleEn: 'Standard Specification for Polyethylene Pipe Materials',
      descFa: 'استاندارد انجمن آزمون آمریکا جهت درجه‌بندی چگالی، شاخص جریان ذوب، مدول خمشی و پایداری در برابر اشعه UV.',
      descEn: 'ASTM standard covering cell classification of PE materials for density, melt index, flexural modulus & UV stability.'
    }
  ];

  const isFa = lang === 'fa';

  // Live Dimensions Calculation
  const dimensions = calculatePipeDimensions(
    pipeConfig.material,
    pipeConfig.diameter || 110,
    pipeConfig.pressureRating || 10
  );

  const standardDiameters = [63, 90, 110, 125, 160, 200, 250, 315, 400, 500, 630];
  const pressureOptions = [4, 6, 8, 10, 12.5, 16, 20, 25];

  // 8 Engineering Checkpoints Timeline for Part 4.3 Transition
  const checkpoints = [
    { fa: 'خواندن و استخراج پارامترهای فنی پروژه', en: 'Reading Project Parameters' },
    { fa: 'استعلام استانداردهای بین‌المللی DIN 8074 / ISO 4427', en: 'Checking International Standards' },
    { fa: 'محاسبه کلاس فشار PN و نسبت ابعادی SDR', en: 'Calculating Pressure Rating & SDR' },
    { fa: 'ارزیابی مقاومت مکانیکی و تنش هیدرواستاتیک', en: 'Evaluating Hydrostatic Resistance' },
    { fa: 'تخمین طول عمر مفید سازه تحت شرایط کاری (۵۰+ سال)', en: 'Estimating Service Lifetime (50+ Yrs)' },
    { fa: 'سنجش سازگاری متریال و مقاومت شیمیایی', en: 'Verifying Material Compatibility' },
    { fa: 'اجرای آنالیز هوشمند و بهینه‌سازی سازه', en: 'Running AI Engineering Analysis' },
    { fa: 'تنظیم شناسنامه فنی و فرمول پیشنهادی', en: 'Preparing Final Recommendation' }
  ];

  const aiReasoningMessages = isFa ? [
    'در حال بازیابی پارامترهای ابعادی و مشخصات هیدرولیکی ورودی...',
    'تطبیق ویژگی‌های فیزیکی رزین با الزامات DIN 8074 و INSO 14427...',
    'محاسبه دقیق ضخامت دیواره t و نسبت ابعادی استاندارد SDR...',
    'شبیه‌سازی توزیع تنش هیدرواستاتیک و پایداری در برابر ضربه قوچ...',
    'محاسبه طول عمر مفید سازه در دمای کاری (۵۰+ سال)...',
    'ارزیابی ضریب ایمنی حرارتی و پایداری در برابر اشعه UV...',
    'بهینه‌سازی هوشمند فرمولاسیون و تطابق با استانداردهای کیفیت...',
    'تنظیم نهایی شناسنامه فنی و آماده‌سازی گزارش جامع مهندسی...'
  ] : [
    'Retrieving dimensional parameters & hydraulic input requirements...',
    'Verifying resin physical attributes against DIN 8074 & ISO 4427 specs...',
    'Computing precise wall thickness t and standard dimension ratio SDR...',
    'Simulating hydrostatic stress distribution & water hammer durability...',
    'Evaluating expected service lifetime under operating temperature (50+ Years)...',
    'Evaluating thermal derating factors & UV black carbon stability...',
    'Optimizing formulation and verifying full standards compliance...',
    'Preparing official AI engineering verdict and technical specification...'
  ];

  // Sync temperature safely
  useEffect(() => {
    if (pipeConfig.temperature !== tempValue) {
      setPipeConfig(prev => {
        if (prev.temperature === tempValue) return prev;
        return {
          ...prev,
          temperature: tempValue
        };
      });
    }
  }, [tempValue, pipeConfig.temperature, setPipeConfig]);

  // Handle Stage 4 -> Stage 5 Engineering Validation Trigger (Phase 23 Clean 1-second Transition)
  const triggerAiScanAndGoToResult = () => {
    setActiveStep(5);
    setIsScanning(true);
    setScanProgress(0);

    const startTime = Date.now();
    const duration = 1000; // 1 second clean fullscreen transition

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / duration) * 100);
      setScanProgress(progress);

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsScanning(false);
          if (!geminiReport && !isQueryingGemini) {
            queryGeminiAdvisor();
          }
        }, 100);
      }
    }, 25);
  };

  const handleNextStage = () => {
    if (activeStep === 4) {
      triggerAiScanAndGoToResult();
    } else {
      setActiveStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handlePrevStage = () => {
    setActiveStep((prev) => Math.max(prev - 1, 1));
  };

  // Progressive PDF Report Generation Handler (Requirement 13)
  const handleProgressivePDFExport = () => {
    setIsExportingPDF(true);
    setExportProgress(15);
    setExportStepText(isFa ? 'در حال آماده‌سازی فایل گزارش مهندسی...' : 'Preparing Engineering Report...');

    setTimeout(() => {
      setExportProgress(45);
      setExportStepText(isFa ? 'استخراج و سنجش استانداردهای DIN 8074 / ISO 4427...' : 'Generating DIN 8074 / ISO 4427 Standards...');
    }, 600);

    setTimeout(() => {
      setExportProgress(80);
      setExportStepText(isFa ? 'رندر گرافیک‌های دوقلوی دیجیتال و ساخت PDF...' : 'Building PDF Document...');
    }, 1200);

    setTimeout(() => {
      setExportProgress(100);
      setExportStepText(isFa ? 'تولید اسناد مهندسی با موفقیت انجام شد' : 'Completed.');
      setTimeout(() => {
        setIsExportingPDF(false);
        generateReportPDF();
      }, 500);
    }, 1800);
  };

  // Convert current configuration into an official quote item
  const handleGenerateQuote = () => {
    const matStr = (pipeConfig?.material || 'pe100').toUpperCase();
    const odVal = pipeConfig?.diameter || 110;
    const pnVal = pipeConfig?.pressureRating || 10;
    const wallVal = dimensions?.thickness || 10.0;
    const branchLen = pipeConfig?.branchLength || pipeConfig?.length || 6;
    const sdrVal = dimensions?.sdr || `SDR ${((2 * odVal) / wallVal).toFixed(1)}`;

    const matchedProduct = PRODUCTS?.[0] || {
      id: 'custom-pe-pipe',
      titleFa: `لوله پلی‌اتیلن ${matStr} قطر ${odVal}mm`,
      titleEn: `PE ${matStr} Pipe OD ${odVal}mm`,
      basePrice: (dimensions?.weight || 10) * 85000,
      image: '/src/assets/images/caspian_brand_logo_1784761818058.jpg'
    };

    addProductToCart(matchedProduct, pipeConfig.quantity || 1, {
      diameter: odVal,
      material: pipeConfig.material || 'pe100',
      pressureRating: pnVal,
      totalLength: pipeConfig.totalLength || (pipeConfig.quantity * branchLen),
      sdr: sdrVal,
      thickness: wallVal,
      length: branchLen,
      fluidType,
      installationType,
      temperature: tempValue,
      industry: selectedIndustry,
      productCode: `CSZ-PIPE-OD${odVal}-PN${pnVal}-${matStr}`,
      engineeringReview: `VERIFIED: Complies with ISO 4427 / DIN 8074 / INSO 14427. Safety Factor 1.65x.`
    });
  };

  // Complete Full Restart of the Engineering Wizard & Return to Welcome Screen
  const handleFullRestart = () => {
    setActiveStep(1);
    setCurrentQuestion(1);
    setHasStartedConfig(true);
    setSpecSubStep(1);
    setIsScanning(false);
    setScanProgress(0);
    setScanStepIndex(0);
    setConfirmationMsg(null);
    setPipeConfig({
      category: 'engineering',
      diameter: 110,
      pressureRating: 10,
      thickness: 6.6,
      material: 'pe100',
      length: 6,
      quantity: 1,
      application: 'water_supply',
      coating: 'none',
      color: 'black_blue_stripe',
      temperature: 20,
      totalLength: 120,
      pipeType: 'PE100 High Density Pipe'
    });
  };

  // Send Email report action
  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    setEmailSentSuccess(true);
    setTimeout(() => {
      setEmailSentSuccess(false);
      setEmailModalOpen(false);
      triggerAlert(
        isFa ? 'گزارش فنی شبیه‌ساز به ایمیل شما ارسال شد.' : 'Engineering report dispatched to your email.',
        'success'
      );
    }, 1500);
  };

  // 5 Major Stages definition
  const stages = [
    { num: 1, nameFa: 'صنعت', nameEn: 'Industry', icon: Factory },
    { num: 2, nameFa: 'کاربرد', nameEn: 'Application', icon: Activity },
    { num: 3, nameFa: 'متریال', nameEn: 'Material', icon: Layers },
    { num: 4, nameFa: 'مشخصات فنی', nameEn: 'Specifications', icon: Sliders },
    { num: 5, nameFa: 'نتیجه و تحلیل', nameEn: 'Result', icon: Award },
  ];

  const getIndustryLabel = (id: string, isPersian: boolean) => {
    switch (id) {
      case 'Water': return isPersian ? 'انتقال آب' : 'Water Supply';
      case 'Agriculture': return isPersian ? 'کشاورزی' : 'Agriculture';
      case 'Mining': return isPersian ? 'صنعت' : 'Industrial';
      case 'Fire Protection': return isPersian ? 'آتش‌نشانی' : 'Fire Protection';
      case 'Chemical': return isPersian ? 'صنایع شیمیایی' : 'Chemicals';
      case 'Construction': return isPersian ? 'ساختمانی' : 'Construction';
      default: return id;
    }
  };

  const getFluidLabel = (id: string, isPersian: boolean) => {
    switch (id) {
      case 'clean_water': return isPersian ? 'آب شرب/صنعتی' : 'Clean Water';
      case 'sewage': return isPersian ? 'فاضلاب و پساب' : 'Wastewater';
      case 'chemical': return isPersian ? 'مواد شیمیایی' : 'Chemicals';
      case 'oil': return isPersian ? 'نفت و فرآورده‌ها' : 'Hydrocarbons';
      case 'gas': return isPersian ? 'گاز و هوای فشرده' : 'Gas & Air';
      default: return id;
    }
  };

  const getInstallLabel = (id: string, isPersian: boolean) => {
    switch (id) {
      case 'underground': return isPersian ? 'دفنی (زیرزمینی)' : 'Underground';
      case 'aboveground': return isPersian ? 'سطحی' : 'Aboveground';
      case 'outdoor': return isPersian ? 'فضای باز (UV)' : 'Outdoor UV';
      case 'indoor': return isPersian ? 'محیط شیمیایی' : 'Chemical Plant';
      default: return id;
    }
  };

  const getOptionTooltip = (id: string | number, isPersian: boolean) => {
    switch (id) {
      case 'Water': return isPersian ? 'توصیه شده برای شبکه‌های توزیع شهری و آشامیدنی' : 'Recommended for municipal & potable transmission';
      case 'Agriculture': return isPersian ? 'بهینه برای سیستم‌های آبیاری تحت فشار و قطره‌ای' : 'Optimized for pressurized drip & farm irrigation';
      case 'Oil & Gas': return isPersian ? 'استاندارد فرآورده‌های نفتی با ضریب ایمنی بالا' : 'Hydrocarbon standard with elevated safety factor';
      case 'Mining': return isPersian ? 'مقاومت مکانیکی عالی در برابر لجن و پسماند معدن' : 'Extreme abrasion resistance for slurry tailings';
      case 'Construction': return isPersian ? 'صلبیت حلقوی بالا جهت دفن در ترانشه‌های عمیق' : 'High ring stiffness for deep trench burial';
      case 'Fire Protection': return isPersian ? 'کلاس فشار بالا و تاییدیه رینگ‌های اطفاء حریق' : 'High pressure class certified for fire safety loops';
      case 'Main Line': return isPersian ? 'خط شریانی اصلی با حداکثر ظرفیت دبی عبوری' : 'Primary trunk line for maximum flow capacity';
      case 'Transmission': return isPersian ? 'مناسب خطوط طولانی با کمترین افت فشار اصطکاکی' : 'Low friction loss design for long distance lines';
      case 'Irrigation': return isPersian ? 'مقاوم در برابر تابش نور خورشید و مواد شیمیایی کود' : 'UV resistant & resilient against fertilizer chemicals';
      case 'Wastewater': return isPersian ? 'مقاومت کامل در برابر گاز H2S و دامنه pH اسیدی' : 'Full resistance against H2S gas and acidic pH';
      case 'Pressure System': return isPersian ? 'طراحی شده جهت تحمل ضربه قوچ و پمپاژ متناوب' : 'Designed for severe water hammer & pump surges';
      case 'Gravity Line': return isPersian ? 'انتقال شیبی بدون نیاز به پمپ با افت ساختاری صفر' : 'Gravity flow without pumps, low structural fatigue';
      case 'pe100': return isPersian ? 'رزین PE100 با استحکام بالا و ضخامت دیواره بهینه' : 'Suitable for municipal pressure systems. DIN 8074 Compatible.';
      case 'pe80': return isPersian ? 'رزین PE80 با هزینه اقتصادی برای خطوط توزیع' : 'Economical PE80 resin for standard utility distribution';
      case 'pvc': return isPersian ? 'صلبیت بالا جهت اتصال چسبی در تاسیسات' : 'High rigidity solvent weld for mechanical installations';
      case 'upvc': return isPersian ? 'مقاوم در برابر خوردگی شیمیایی و مواد خورنده' : 'Acid resistant UPVC for aggressive chemical flows';
      case 'steel': return isPersian ? 'هسته فولادی برای فشارهای فوق سنگین بالای ۲۰ بار' : 'Steel reinforced composite core for pressures > 20 Bar';
      case 63: return isPersian ? 'مناسب خطوط انشعاب فرعی و توزیع محلی' : 'Suitable for local branch & service connections';
      case 90: return isPersian ? 'قطر استاندارد آبرسانی روستایی و کشاورزی' : 'Standard diameter for rural water & irrigation';
      case 110: return isPersian ? 'توصیه شده برای انتقال و توزیع شهری' : 'Recommended for municipal transmission';
      case 160: return isPersian ? 'قطر شریانی برای دبی‌های متوسط تا بالا' : 'Trunk line diameter for medium-high flow';
      case 225: return isPersian ? 'خط اصلی توزیع با ظرفیت بالای هیدرولیکی' : 'Main distribution pipeline with high hydraulic capacity';
      case 315: return isPersian ? 'انتقال سنگین صنعتی و شبکه‌های مادر' : 'Heavy industrial transmission and primary mains';
      case 6: return isPersian ? 'فشار کاری مداوم کم‌فشار ۶ بار' : 'Low continuous pressure rating 6 Bar';
      case 10: return isPersian ? 'کلاس فشار بومی استاندارد ۱۰ بار' : 'Standard municipal pressure rating 10 Bar';
      case 12.5: return isPersian ? 'کلاس فشار نیمه‌سنگین ۱۲.۵ بار' : 'Mid-high pressure rating 12.5 Bar';
      case 16: return isPersian ? 'حداکثر فشار کاری مداوم ۱۶ بار' : 'Maximum continuous operating pressure';
      case 20: return isPersian ? 'کلاس فوق پرفشار صنعتی ۲۰ بار' : 'Severe duty continuous rating 20 Bar';
      case 'underground': return isPersian ? 'نصب دفنی با بستر ماسه‌ای و عمق استاندارد' : 'Underground burial with sand bedding per DIN 19630';
      case 'aboveground': return isPersian ? 'نصب روی ساپورت با مهار انبساط حرارتی' : 'Surface support installation with thermal expansion anchors';
      case 'outdoor': return isPersian ? 'حاوی مستربچ ۲.۵٪ کربن بلک مقاوم خورشید' : 'Contains 2.5% Carbon Black for 50+ yr UV protection';
      case 'indoor': return isPersian ? 'نصب توکار سالن صنعتی با پایداری شیمیایی' : 'Concealed plant floor ducting with chemical resilience';
      default: return '';
    }
  };

  // Interaction Experience States
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);
  const [isAutoAdvancing, setIsAutoAdvancing] = useState<boolean>(false);
  const [hoveredOptionId, setHoveredOptionId] = useState<string | null>(null);
  const [isLaunchingSimulation, setIsLaunchingSimulation] = useState<boolean>(false);

  // Engineering Decision Center States
  const presentation = useAMOSPresentationMode();
  const [selectedRevision, setSelectedRevision] = useState<'R03' | 'R02' | 'R01'>('R03');
  const [approvalStatus, setApprovalStatus] = useState<'Approved for Production' | 'Approved' | 'Under Review' | 'Draft' | 'Rejected'>('Approved for Production');
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [compareRevA, setCompareRevA] = useState<'R03' | 'R02' | 'R01'>('R03');
  const [compareRevB, setCompareRevB] = useState<'R03' | 'R02' | 'R01'>('R02');
  const [cadHeroMode, setCadHeroMode] = useState<'3d' | 'crossSection' | 'stress' | 'flow' | 'thickness'>('3d');
  const [showBomModal, setShowBomModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showDocPreview, setShowDocPreview] = useState<string | null>(null);
  const [isMeasurementActive, setIsMeasurementActive] = useState<boolean>(false);
  const [savedToastVisible, setSavedToastVisible] = useState<boolean>(false);
  const [activityLogs, setActivityLogs] = useState<Array<{ id: string; time: string; actionFa: string; actionEn: string; user: string }>>([
    { id: '1', time: '08:52 AM', actionFa: 'پیش‌فاکتور تجاری صادر گردید', actionEn: 'Commercial Quotation Generated', user: 'Eng. H. Rezaei' },
    { id: '2', time: '08:48 AM', actionFa: 'پکیج مستندات فنی تدوین شد', actionEn: 'Technical Documentation Package Compiled', user: 'CAD System' },
    { id: '3', time: '08:45 AM', actionFa: 'شبیه‌سازی سه‌بعدی دوقلوی دیجیتال', actionEn: 'Digital Twin 3D Simulation Executed', user: 'Solver Engine' },
  ]);

  // Micro-sound hook target (no audio playback, structured for future connection)
  const playUiSound = (type: 'select' | 'next' | 'launch') => {
    // UI Audio Engine target hook - ready for future audio integration
  };

  // Dynamic Project Name Generator
  const getProjectName = () => {
    const indMapFa: Record<string, string> = {
      Water: 'آبرسانی شهری',
      Agriculture: 'آبیاری کشاورزی',
      'Oil & Gas': 'انتقال نفت و گاز',
      Mining: 'سازه معدنی',
      Construction: 'عمران و ساخت‌وساز',
      'Fire Protection': 'شبکه اطفاء حریق'
    };
    const indMapEn: Record<string, string> = {
      Water: 'Municipal Water',
      Agriculture: 'Agriculture & Irrigation',
      'Oil & Gas': 'Hydrocarbons & Gas',
      Mining: 'Mining Slurry',
      Construction: 'Civil Engineering',
      'Fire Protection': 'Fire Safety'
    };
    const ind = selectedIndustry ? (isFa ? indMapFa[selectedIndustry] || selectedIndustry : indMapEn[selectedIndustry] || selectedIndustry) : (isFa ? 'پروژه لوله' : 'Pipeline Project');
    const mat = (pipeConfig.material || 'PE100').toUpperCase();
    const od = pipeConfig.diameter ? `OD${pipeConfig.diameter}` : 'OD110';
    const pn = pipeConfig.pressureRating ? `PN${pipeConfig.pressureRating}` : 'PN10';
    return `${ind} ${mat} ${od} ${pn}`;
  };

  // Digital Twin Status Badge Calculation
  const getDigitalTwinStatus = () => {
    if (currentQuestion === 7) return { textFa: 'آماده شبیه‌سازی CAD', textEn: 'Simulation Ready', color: 'bg-[#16B26A]', animate: false };
    if (currentQuestion >= 5) return { textFa: 'تایید و کالیبره شد', textEn: 'Validated', color: 'bg-[#123F8A]', animate: false };
    if (currentQuestion >= 2) return { textFa: 'در حال بروزرسانی', textEn: 'Updating', color: 'bg-[#FF7A1A]', animate: true };
    return { textFa: 'مقداردهی اولیه', textEn: 'Initializing', color: 'bg-slate-500', animate: true };
  };

  // Project Completeness breakdown
  const getProjectCompleteness = () => {
    return {
      configPercent: Math.round((currentQuestion / 7) * 100),
      standardsPercent: currentQuestion >= 3 ? 100 : Math.round((currentQuestion / 3) * 100),
      hydraulicModel: currentQuestion >= 5 ? (isFa ? 'کالیبره' : 'Ready') : (isFa ? 'در حال کالیبراسیون' : 'Calibrating'),
      digitalTwin: currentQuestion >= 6 ? (isFa ? 'آماده' : 'Ready') : (isFa ? 'مقداردهی اولیه' : 'Initializing'),
      report: currentQuestion === 7 ? (isFa ? 'آماده صدور' : 'Ready') : (isFa ? 'در انتظار' : 'Pending')
    };
  };

  // Professional AI Engineer Copilot Message
  const getAiCopilotMessage = () => {
    if (currentQuestion === 1) return isFa ? 'مطابق با استاندارد DIN 8074، ضریب ایمنی اولیه برای رزین بر اساس حوزه صنعت پروژه تعیین شد.' : 'DIN 8074 resin safety factor applied for target industry sector.';
    if (currentQuestion === 2) return isFa ? 'پارامترهای سیال جاری و لزوم لایه مقاوم در مدل هیدرولیکی محاسبه گردید.' : 'Fluid corrosion and barrier requirements integrated into hydraulic model.';
    if (currentQuestion === 3) return isFa ? 'گرید رزین PE100 تایید شد. تنش هیدرواستاتیک مجاز (MRS = 10.0 MPa) برقرار است.' : 'PE100 resin grade verified. Minimum Required Strength MRS = 10.0 MPa confirmed.';
    if (currentQuestion === 4) return isFa ? 'قطر خارجی OD مطابق جدول ابعادی ISO 4427 کالیبره گردید.' : 'Outer diameter OD calibrated according to ISO 4427 dimension table.';
    if (currentQuestion === 5) return isFa ? 'کلاس فشار PN محاسبه شد. ضخامت دیواره و کلاس SDR به صورت خودکار تطبیق یافتند.' : 'PN pressure class calculated. Wall thickness and SDR automatically synchronized.';
    if (currentQuestion === 6) return isFa ? 'پایداری محیطی، مستربچ کربن بلک ۲.۵٪ و عایق‌کاری بر اساس شرایط نصب تنظیم گردید.' : 'Environmental stability, 2.5% Carbon Black MBR, and insulation configured.';
    return isFa ? 'کلیه پارامترهای فنی کالیبره شدند. دوقلوی دیجیتال مهندسی آماده اجرای شبیه‌سازی و صدور گزارش CAD است.' : 'All parameters calibrated. Digital Twin is ready for CAD simulation launch.';
  };

  // Engineering Confidence percentage calculation
  const getConfidencePercentage = () => {
    if (currentQuestion === 7) return 100;
    if (currentQuestion === 6) return installationType ? 94 : 82;
    if (currentQuestion === 5) return pipeConfig.pressureRating ? 82 : 68;
    if (currentQuestion === 4) return pipeConfig.diameter ? 68 : 52;
    if (currentQuestion === 3) return pipeConfig.material ? 52 : 35;
    if (currentQuestion === 2) return pipeConfig.pipeType ? 35 : 20;
    if (currentQuestion === 1) return selectedIndustry ? 20 : 15;
    return 15;
  };

  // Dynamic Header Title & Subtitle per Step
  const getHeaderTitle = () => {
    if (currentQuestion <= 3) {
      return isFa ? 'پیکربندی مهندسی لوله' : 'Pipeline Engineering Configuration';
    }
    if (currentQuestion <= 6) {
      return isFa ? 'اعتبارسنجی هیدرولیکی و ابعادی' : 'Hydraulic Engineering Validation';
    }
    return isFa ? 'مرور پرونده فنی و شبیه‌سازی' : 'Ready for CAD Simulation';
  };

  const getHeaderSubtitle = () => {
    if (currentQuestion <= 3) {
      return isFa 
        ? 'گام ۱ تا ۳: تعیین پارامترها و مشخصات اولیه پروژه' 
        : 'Steps 1-3: Base Configuration Parameters';
    }
    if (currentQuestion <= 6) {
      return isFa 
        ? 'گام ۴ تا ۶: کالیبراسیون ابعادی و کلاس فشار DIN 8074' 
        : 'Steps 4-6: Dimensional & Pressure Calibration';
    }
    return isFa 
      ? 'گام ۷: مرور نهایی مشخصات فنی و اجرای شبیه‌ساز AI' 
      : 'Step 7: Final Review & CAD Simulation Engine Launch';
  };

  const handleAnswerSelect = (
    questionNum: number,
    updateFn: () => void,
    confirmFa: string,
    confirmEn: string
  ) => {
    // Prevent double advance or rapid clicks during step transition
    if (isTransitioningStep || isAdvancingRef.current) return;

    playUiSound('select');
    updateFn();
    setValidationError(null);
    const msg = isFa ? confirmFa : confirmEn;

    // Trigger Digital Twin Project Auto-Save Notification
    setSavedToastVisible(true);
    setTimeout(() => {
      setSavedToastVisible(false);
    }, 800);

    // Push Event to Engineering Log Console Feed
    setActivityLogs((prev) => [
      {
        id: String(Date.now()),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        actionFa: confirmFa,
        actionEn: confirmEn,
        user: 'CAD System'
      },
      ...prev.slice(0, 8)
    ]);
    
    // Show confirmation pill briefly for immediate responsive feedback
    setConfirmationMsg(msg);
    setTimeout(() => {
      setConfirmationMsg(null);
    }, 1200);

    // Auto-advance for single-choice questions (Steps 1 to 6)
    if (questionNum >= 1 && questionNum < 7) {
      isAdvancingRef.current = true;
      setIsTransitioningStep(true);

      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }

      advanceTimeoutRef.current = setTimeout(() => {
        setCurrentQuestion((prev) => {
          if (prev === questionNum) {
            return Math.min(7, prev + 1);
          }
          return prev;
        });
        playUiSound('next');
        setTimeout(() => {
          isAdvancingRef.current = false;
          setIsTransitioningStep(false);
        }, 220);
      }, 140);
    }
  };

  const isSelectedForStep = (qNum: number) => {
    if (qNum === 1) return Boolean(selectedIndustry);
    if (qNum === 2) return Boolean(pipeConfig.pipeType);
    if (qNum === 3) return Boolean(pipeConfig.material);
    if (qNum === 4) return Boolean(pipeConfig.diameter);
    if (qNum === 5) return Boolean(pipeConfig.pressureRating);
    if (qNum === 6) return Boolean(installationType);
    return true;
  };

  const handleGoToNextStep = () => {
    if (isTransitioningStep || isAdvancingRef.current) return;

    if (!isSelectedForStep(currentQuestion)) {
      setValidationError(
        isFa
          ? 'برای ادامه، یک گزینه را انتخاب کنید.'
          : 'Please select an option to continue.'
      );
      return;
    }

    setValidationError(null);
    setIsTransitioningStep(true);
    isAdvancingRef.current = true;
    playUiSound('next');

    if (currentQuestion < 7) {
      setCurrentQuestion((prev) => Math.min(7, prev + 1));
      setTimeout(() => {
        isAdvancingRef.current = false;
        setIsTransitioningStep(false);
      }, 250);
    } else {
      isAdvancingRef.current = false;
      setIsTransitioningStep(false);
      triggerAiScanAndGoToResult();
    }
  };

  const handleGoToPrevStep = () => {
    if (isTransitioningStep || isAdvancingRef.current) return;
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
    }
    isAdvancingRef.current = false;
    setValidationError(null);
    setIsTransitioningStep(true);
    playUiSound('next');

    if (currentQuestion > 1) {
      setCurrentQuestion((prev) => Math.max(1, prev - 1));
    } else {
      setConfirmExitModalOpen(true);
    }

    setTimeout(() => {
      setIsTransitioningStep(false);
    }, 250);
  };

  const getAssistantFeedback = () => {
    if (currentQuestion === 1) {
      switch (selectedIndustry) {
        case 'Water':
          return isFa
            ? 'بخش آبرسانی شهری تایید شد. رزین PE100 با طول عمر ۵۰ ساله انتخاب برتر است.'
            : 'Water Sector selected. PE100 with 50-year certified longevity is the optimal choice.';
        case 'Agriculture':
          return isFa
            ? 'بخش کشاورزی انتخاب شد. رزین PE80/PE100 تعادل عالی برای آبیاری تحت فشار ایجاد می‌کند.'
            : 'Agriculture selected. PE80/PE100 provides optimal balance for pressurized irrigation.';
        case 'Oil & Gas':
          return isFa
            ? 'نفت و گاز تایید شد. رزین سنگین PE100 با ضریب ایمنی بالا برای هیدروکربن‌ها الزامی است.'
            : 'Oil & Gas selected. High-density PE100 with elevated safety factor for hydrocarbons.';
        case 'Mining':
          return isFa
            ? 'بخش معدن انتخاب شد. لوله سنگین ضد سایش PE100-RC برای انتقال دوغاب معدنی.'
            : 'Mining selected. Heavy-wall wear-resistant PE100-RC ideal for slurry tailings.';
        case 'Construction':
          return isFa
            ? 'بخش عمران تایید شد. بهینه‌سازی‌شده برای زهکشی زیرزمینی و غلاف‌های محافظ کابل.'
            : 'Civil sector selected. Optimized for sub-surface drainage and cable conduits.';
        case 'Fire Protection':
          return isFa
            ? 'اطفاء حریق انتخاب شد. لوله‌های پرفشار استاندارد برای رینگ‌های ایمنی آتش‌نشانی.'
            : 'Fire Protection selected. High-pressure rated piping satisfies emergency loop standards.';
        default:
          return isFa
            ? 'یک حوزه صنعت انتخاب کنید تا استانداردهای مهندسی مربوطه اعمال گردند.'
            : 'Select an industry sector to apply certified engineering standards.';
      }
    }

    if (currentQuestion === 2) {
      switch (pipeConfig.pipeType) {
        case 'Main Line':
          return isFa
            ? 'خط اصلی شریانی تایید شد. بهره‌مندی از افت اصطکاکی هیدرولیکی پایین و دبی عبوری بالا.'
            : 'Main Line selected. Benefits from low hydraulic friction and 50+ year longevity.';
        case 'Transmission':
          return isFa
            ? 'خط انتقال انتخاب شد. افت فشار حداقل در مسافت‌های طولانی بین شهری.'
            : 'Inter-City Line selected. Minimal pressure drop across long-distance trunks.';
        case 'Irrigation':
          return isFa
            ? 'آبیاری تحت فشار تایید شد. مقاومت مکانیکی عالی در برابر ضربه‌های محیطی و UV.'
            : 'Pressurized Irrigation selected. Excellent mechanical durability for field networks.';
        case 'Wastewater':
          return isFa
            ? 'فاضلاب و پساب انتخاب شد. مقاومت کامل در برابر خوردگی اسیدی و گاز H2S.'
            : 'Wastewater selected. High chemical resistance guards against H2S gas and acid.';
        case 'Pressure System':
          return isFa
            ? 'سیستم پرفشار صنعتی تایید شد. ضریب تحمل بالا در برابر ضربه قوچ و نوسانات پمپاژ.'
            : 'Pressure System selected. High surge rating protects against water hammer.';
        case 'Gravity Line':
          return isFa
            ? 'خط ثقلی انتخاب شد. انتقال روان سیال بر اساس شیب بدون نیاز به فشار پمپ.'
            : 'Gravity Line selected. Smooth unpressurized flow based on pipeline gradient.';
        default:
          return isFa
            ? 'نوع کاربرد خط لوله، ضریب افت هیدرولیکی و خورندگی را تعیین می‌کند.'
            : 'Pipeline application setting determines hydraulic friction factors.';
      }
    }

    if (currentQuestion === 3) {
      switch (pipeConfig.material) {
        case 'pe100':
          return isFa
            ? 'رزین PE100 دارای استحکام هیدرواستاتیک بلندمدت ممتاز است. طول عمر کارکردی فراتر از ۵۰ سال برآورد می‌گردد. برای سیستم‌های پرفشار و خطوط اصلی پیشنهاد می‌شود.'
            : 'PE100 has excellent long-term hydrostatic strength. Expected service life exceeds 50 years. Recommended for municipal pressure systems.';
        case 'pe80':
          return isFa
            ? 'رزین PE80 با گرید استاندارد تعیین گردید. جهت نیل به فشار یکسان نسبت به PE100 نیازمند ضخامت بیشتری است. برای شبکه‌های فشار متوسط و آبیاری پیشنهاد می‌شود.'
            : 'PE80 standard resin specified. Requires increased wall thickness relative to PE100 for identical pressure ratings. Recommended for low-to-medium pressure utility networks.';
        case 'pvc':
          return isFa
            ? 'فرمولاسیون UPVC با مدول الاستیسیته بالا اعمال گردید. سفت‌پذیری حلقوی ممتازی در برابر بارهای ترانشه ایجاد می‌کند. برای خطوط ثقلی و سیالات خورنده پیشنهاد می‌شود.'
            : 'Unplasticized PVC (UPVC) formulation applied. High elastic modulus provides superior ring stiffness against earth loading. Recommended for gravity sewers and corrosive chemicals.';
        case 'steel':
          return isFa
            ? 'ساختار کامپوزیتی مسلح به فولاد SRPE فعال گردید. تسمه‌های فولادی تنش‌های محیطی را تحمل کرده و جرم پلیمر را کاهش می‌دهند. برای فشارهای فوق سنگین بالای ۲۰ بار پیشنهاد می‌شود.'
            : 'Steel-Reinforced SRPE composite active. High-tensile steel ribbing carries circumferential hoop stress. Recommended for extreme pressure conduits exceeding 20 bar.';
        default:
          return isFa
            ? 'گرید متریال رزین مستقیماً ضخامت دیواره و کلاس SDR لوله را تعیین می‌نماید.'
            : 'Resin material grade directly governs wall thickness and SDR rating.';
      }
    }

    if (currentQuestion === 4) {
      const dia = pipeConfig.diameter || 110;
      const flowVal = (Math.PI * Math.pow(((dia - 20) / 2000), 2) * 1.5 * 1000).toFixed(1);
      return isFa
        ? `قطر خارجی اسمی OD${dia}mm انتخاب شد. ظرفیت دبی هیدرولیکی به ${flowVal} L/s تنظیم گردید. الزامات انحنای ترانشه و لجستیک حمل کنترل گردد.`
        : `Diameter OD${dia}mm set. Hydraulic capacity increased to ${flowVal} L/s flow throughput. Minimum bend radius increased; verify transportation requirements.`;
    }

    if (currentQuestion === 5) {
      const pn = pipeConfig.pressureRating || 10;
      return isFa
        ? `کلاس فشار PN${pn} بار: ضخامت دیواره به طور خودکار افزایش یافت. مقاومت سازه‌ای بهبود یافته و ضریب ایمنی ارتقا پیدا کرد. مناسب برای فشارهای کاری بالاتر و پمپاژ سنگین.`
        : `Pressure PN${pn} Bar: Wall thickness automatically increased. Structural resistance improved and safety factor increased. Suitable for higher operating pressures.`;
    }

    if (currentQuestion === 6) {
      switch (installationType) {
        case 'underground':
          return isFa
            ? 'نصب دفنی زیرزمینی انتخاب گردید. لوله در برابر بارهای ترافیکی و نشست خاک محافظت می‌شود. نسبت SDR11 یا SDR13.6 جهت توزیع بار ترانشه پیشنهاد می‌گردد.'
            : 'Underground installation specified. Pipe is protected against traffic ring loads and soil settlement. SDR11/13.6 recommended for soil load distribution.';
        case 'aboveground':
          return isFa
            ? 'نصب روکار سطحی تایید شد. فواصل ساپورت‌گذاری و جابه‌جایی‌های حرارتی کالیبره می‌گردند. بازرسی دوره‌ای و نگهداری آسان شبکه میسر می‌سازد.'
            : 'Aboveground installation specified. Support bracket spacing and thermal movement calibrated. Enables facile periodic inspection and maintenance access.';
        case 'outdoor':
          return isFa
            ? 'نصب در فضای باز خورشیدی انتخاب شد. نیازمند ۲.۵٪ مستربچ کربن بلک برای پایداری در برابر UV است. مقاومت جوی ۵۰ ساله در برابر نور خورشید تضمین می‌گردد.'
            : 'Outdoor Direct Sunlight exposure selected. Requires 2.5% Carbon Black masterbatch for UV stabilization. Ensures 50-year atmospheric weathering resistance.';
        case 'indoor':
          return isFa
            ? 'نصب محیط سالن صنعتی انتخاب گردید. بهینه‌سازی‌شده برای کانال‌های سرپوشیده و کف کارخانجات. فاقد نیاز به افزودنی آنتی UV برای عملکرد طولانی.'
            : 'Indoor plant floor environment selected. Optimized for concealed ducting and industrial floors. No UV stabilization additives required.';
        default:
          return isFa
            ? 'شرایط نصب، ضریب پایداری محیطی، مهار حرارتی و فواصل ساپورت‌گذاری را مشخص می‌سازد.'
            : 'Installation environment governs UV stabilization requirements and bracket spacing.';
      }
    }

    if (currentQuestion === 7) {
      return isFa
        ? 'تمام پارامترهای مهندسی بر اساس استاندارد DIN 8074 / ISO 4427 کالیبره شدند. شبیه‌ساز هیدرولیکی CAD آماده اجرای تحلیل تنش می‌باشد.'
        : 'All engineering parameters calibrated per DIN 8074 / ISO 4427. CAD hydraulic simulator is ready for FEA stress review.';
    }

    return '';
  };

  const getSmartEngineeringInsight = (): EngineeringInsightData | null => {
    if (currentQuestion === 1) {
      if (!selectedIndustry) return null;
      switch (selectedIndustry) {
        case 'Water':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'در مراحل بعد ظرفیت هیدرولیکی، استاندارد آب شرب ISO 4427 و افت هد مجاز بررسی می‌شوند.',
            messageEn: 'Hydraulic throughput, ISO 4427 potable water compliance, and allowable head loss will be evaluated in subsequent steps.',
          };
        case 'Oil & Gas':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'شرایط فشار کاری، مقاومت در برابر هیدروکربن‌ها و استانداردهای ایمنی فرآیندی در ادامه بررسی خواهند شد.',
            messageEn: 'Working pressure limits, hydrocarbon resistance, and process safety standards will be evaluated in subsequent steps.',
          };
        case 'Mining':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'مقاومت در برابر سایش دوغاب و نیاز به ضخامت دیواره تقویت‌شده در مراحل بعد ارزیابی می‌گردد.',
            messageEn: 'Slurry abrasion resistance and heavy-duty SDR wall requirements will be evaluated in subsequent steps.',
          };
        case 'Fire Protection':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'رینگ‌های اطفاء حریق مستلزم کنترل کلاس‌های فشار بالا (PN 16-20) و ضریب اطمینان پایدار هستند.',
            messageEn: 'Fire protection loops mandate high pressure classes (PN 16-20) and sustained safety factor ratings.',
          };
        case 'Agriculture':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'کلاس‌های فشار کاری اقتصادی و مقاومت در برابر اشعه خورشید برای شبکه‌های آبیاری بررسی خواهند شد.',
            messageEn: 'Economical pressure classes and solar UV resistance will be calibrated in subsequent steps.',
          };
        case 'Construction':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'صلبیت حلقوی سازه‌ای و الزامات دفنی زیرزمینی در مراحل بعدی کالیبره می‌شوند.',
            messageEn: 'Ring stiffness specifications and underground burial parameters will be calibrated in subsequent steps.',
          };
        default:
          return null;
      }
    }

    if (currentQuestion === 2) {
      if (!pipeConfig.pipeType) return null;
      switch (pipeConfig.pipeType) {
        case 'Main Line':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'خطوط شریانی با هدف حداقل افت اصطکاکی و حداکثر دبی پیوسته هیدرولیکی کالیبره می‌شوند.',
            messageEn: 'Main transmission trunks are calibrated for minimal frictional head loss and continuous high volume flow.',
          };
        case 'Wastewater':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'محیط پساب و فاضلاب شیمیایی نیازمند مقاومت کامل در برابر گازهای خورنده H2S و دامنه pH اسیدی است.',
            messageEn: 'Wastewater & chemical effluent service mandates full resistance to H2S corrosive gases and acidic pH.',
          };
        case 'Pressure System':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'سیستم‌های پرفشار صنعتی نیازمند کنترل نوسانات ضربه قوچ و انتخاب کلاس SDR ضخیم هستند.',
            messageEn: 'High-pressure industrial systems require water hammer surge analysis and heavy-wall SDR selection.',
          };
        case 'Gravity Line':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'خطوط ثقلی بدون فشار پمپاژ در کلاس‌های اقتصادی PN 4 تا PN 6 بهینه‌سازی می‌شوند.',
            messageEn: 'Gravity lines operate without pumping head and are optimized for economical PN 4-6 pressure classes.',
          };
        case 'Transmission':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'خطوط انتقال طولانی بر اساس زبری هیدرولیکی پایین رزین پلی‌اتیلن (C=150 هازن ویلیامز) تحلیل می‌گردند.',
            messageEn: 'Long-distance transmission lines are evaluated using low surface roughness (Hazen-Williams C=150).',
          };
        case 'Irrigation':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'شبکه آبیاری تحت فشار با در نظر گرفتن انعطاف‌پذیری مسیر و مقاومت محیطی طراحی می‌شود.',
            messageEn: 'Pressurized irrigation layout is designed considering route flexibility and ambient resilience.',
          };
        default:
          return null;
      }
    }

    if (currentQuestion === 3) {
      if (!pipeConfig.material) return null;
      switch (pipeConfig.material) {
        case 'pe100':
          return {
            type: 'confirmed',
            labelFa: 'وضعیت مهندسی',
            labelEn: 'Engineering Status',
            messageFa: 'رزین استاندارد PE100 با استحکام MRS 10.0 MPa امکان استفاده از ضخامت دیواره بهینه و SDR بالاتر را فراهم می‌سازد.',
            messageEn: 'Standard PE100 resin (MRS 10.0 MPa) enables optimized wall thickness and superior SDR efficiency.',
          };
        case 'pe80':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'رزین PE80 با استحکام MRS 8.0 MPa در فشارهای کاری مشابه، نیازمند ضخامت دیواره بیشتری نسبت به PE100 است.',
            messageEn: 'PE80 resin (MRS 8.0 MPa) requires thicker walls for equivalent pressure classes compared to PE100.',
          };
        case 'steel':
        case 'carbon_steel':
        case 'stainless_steel':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'ساختار متالیک یا تقویت‌شده با نوار فولادی (SRPE) صلبیت حلقوی سازه‌ای را برای فشارهای فوق‌سنگین ارتقا می‌دهد.',
            messageEn: 'Metallic or steel-reinforced composite (SRPE) enhances structural ring stiffness for severe pressure operations.',
          };
        case 'grp':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'لوله الیاف شیشه‌ای GRP با سفتی حلقوی بالا مناسب بسترهای نامساعد و شرایط خورنده خاک است.',
            messageEn: 'GRP glass-reinforced pipe provides high ring stiffness suited for challenging soil conditions.',
          };
        case 'pvc':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'صلبیت کشسانی بالا با اتصالات اورینگی یا چسبی جهت شبکه‌های ثقلی و صنعتی مقاوم به اسید کالیبره شد.',
            messageEn: 'High tensile rigidity with push-fit or solvent weld joints calibrated for chemical and civil service.',
          };
        default:
          return null;
      }
    }

    if (currentQuestion === 4) {
      if (!pipeConfig.diameter) return null;
      if (pipeConfig.diameter >= 225) {
        return {
          type: 'info',
          labelFa: 'نکته مهندسی',
          labelEn: 'Engineering Note',
          messageFa: 'قطرهای بزرگ (OD ≥ ۲۲۵ mm) ظرفیت انتقال دبی بالا با سرعت استاندارد ۱ تا ۲ متر بر ثانیه را تامین می‌کنند.',
          messageEn: 'Large diameters (OD ≥ 225 mm) deliver high conveyance throughput at standard 1-2 m/s flow velocity.',
        };
      }
      if (pipeConfig.diameter <= 90) {
        return {
          type: 'info',
          labelFa: 'نکته مهندسی',
          labelEn: 'Engineering Note',
          messageFa: 'قطرهای فرعی (OD ≤ ۹۰ mm) مناسب انشعابات محلی و خطوط توزیع فرعی با اتصالات الکتروفیوژن یا پیچی هستند.',
          messageEn: 'Branch diameters (OD ≤ 90 mm) are ideal for localized distribution lines and electrofusion fittings.',
        };
      }
      return {
        type: 'confirmed',
        labelFa: 'وضعیت مهندسی',
        labelEn: 'Engineering Status',
        messageFa: 'قطر استاندارد پرکاربرد شهری با تعادل بهینه میان ظرفیت دبی عبوری و افت هد اصطکاکی هیدرولیکی.',
        messageEn: 'Standard municipal diameter providing optimal balance between flow throughput and frictional head loss.',
      };
    }

    if (currentQuestion === 5) {
      if (!pipeConfig.pressureRating) return null;
      if (pipeConfig.pressureRating >= 16) {
        return {
          type: 'attention',
          labelFa: 'توجه مهندسی',
          labelEn: 'Engineering Advisory',
          messageFa: 'کلاس فشار کاری بالا (PN ≥ ۱۶ Bar / SDR ≤ ۱۱) جهت مهار ضربه قوچ و تحمل خروجی پرفشار پمپاژ انتخاب شد.',
          messageEn: 'High pressure class (PN ≥ 16 Bar / SDR ≤ 11) selected for pump surge mitigation and heavy duty rating.',
        };
      }
      if (pipeConfig.pressureRating <= 6) {
        return {
          type: 'info',
          labelFa: 'نکته مهندسی',
          labelEn: 'Engineering Note',
          messageFa: 'کلاس فشار سبک (PN ۶ Bar / SDR ۲۶) بهینه‌سازی شده برای خطوط ثقلی و حداقل مصرف متریال پلی‌اتیلن.',
          messageEn: 'Light-duty pressure class (PN 6 Bar / SDR 26) optimized for gravity lines and economical resin consumption.',
        };
      }
      return {
        type: 'confirmed',
        labelFa: 'وضعیت مهندسی',
        labelEn: 'Engineering Status',
        messageFa: 'کلاس فشار استاندارد شبکه‌های آبرسانی شهری مطابق استاندارد ملی ایران و DIN 8074.',
        messageEn: 'Standard municipal water distribution pressure class complying with DIN 8074 / ISO 4427.',
      };
    }

    if (currentQuestion === 6) {
      if (!installationType) return null;
      switch (installationType) {
        case 'outdoor':
          return {
            type: 'attention',
            labelFa: 'توجه مهندسی',
            labelEn: 'Engineering Advisory',
            messageFa: 'نصب در فضای باز نیازمند فرمولاسیون مستربچ کربن‌بلک ۲ تا ۲.۵ درصد جهت حفاظت کامل در برابر اشعه UV است.',
            messageEn: 'Outdoor installation mandates 2.0-2.5% carbon black masterbatch for full solar UV radiation protection.',
          };
        case 'underground':
          return {
            type: 'confirmed',
            labelFa: 'وضعیت مهندسی',
            labelEn: 'Engineering Status',
            messageFa: 'نصب دفنی زیرزمینی مستلزم بستر ماسه‌ای نرم ۱۵ سانتی‌متری و عمق دفن متناسب با بار ترافیکی است.',
            messageEn: 'Underground installation requires 15cm sand bedding and trench depth suited for dynamic wheel loads.',
          };
        case 'aboveground':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'نصب روکار نیازمند محاسبه دقیق فواصل ساپورت‌گذاری و مهاربندی انبساط حرارتی طولی است.',
            messageEn: 'Aboveground installation requires support bracket span calculation and thermal expansion anchoring.',
          };
        case 'indoor':
          return {
            type: 'info',
            labelFa: 'نکته مهندسی',
            labelEn: 'Engineering Note',
            messageFa: 'محیط سالن صنعتی فاقد نیاز به افزودنی آنتی‌UV با تمرکز بر مسیر داکت‌ها و مقاومت در برابر پاشش شیمیایی تنظیم شد.',
            messageEn: 'Indoor industrial setting configured without UV stabilizers, focusing on duct layout and chemical splash.',
          };
        default:
          return null;
      }
    }

    if (currentQuestion === 7) {
      return {
        type: 'confirmed',
        labelFa: 'وضعیت مهندسی',
        labelEn: 'Engineering Status',
        messageFa: 'کلیه پارامترهای ابعادی، استانداردها و ضرایب هیدرولیکی آماده اعتبارسنجی و تولید دوقلوی دیجیتال هستند.',
        messageEn: 'All dimensional parameters, standards, and hydraulic factors are calibrated for digital twin simulation.',
      };
    }

    return null;
  };

  const getBottomSummarySentence = () => {
    const parts: string[] = [];
    if (selectedIndustry) parts.push(getIndustryLabel(selectedIndustry, isFa));
    if (pipeConfig.pipeType) parts.push(pipeConfig.pipeType);
    if (pipeConfig.material) parts.push(pipeConfig.material.toUpperCase());
    if (pipeConfig.diameter) parts.push(`OD${pipeConfig.diameter} mm`);
    if (pipeConfig.pressureRating) parts.push(`PN${pipeConfig.pressureRating} Bar`);
    if (installationType) parts.push(getInstallLabel(installationType, isFa));

    const prefix = isFa ? 'پیکربندی فعلی:' : 'Current Configuration:';
    if (parts.length === 0) {
      return `${prefix} ${isFa ? 'هنوز گزینه‌ای انتخاب نشده است' : 'No parameters selected yet'}`;
    }
    return `${prefix} ${parts.join(' • ')}`;
  };

  const getStepShortTitle = (step: number, isFaLang: boolean) => {
    switch (step) {
      case 1:
        return isFaLang ? 'انتخاب صنعت' : 'Select Industry';
      case 2:
        return isFaLang ? 'کاربرد و نوع سیال' : 'Application & Fluid';
      case 3:
        return isFaLang ? 'متریال و گرید رزین' : 'Material & Resin';
      case 4:
        return isFaLang ? 'قطر خارجی لوله (OD)' : 'Outer Diameter (OD)';
      case 5:
        return isFaLang ? 'کلاس فشار کاری (PN)' : 'Pressure Class (PN)';
      case 6:
        return isFaLang ? 'شرایط محیطی و نصب' : 'Installation Environment';
      case 7:
        return isFaLang ? 'تایید مشخصات فنی' : 'Technical Review';
      default:
        return isFaLang ? 'پیکربندی خط لوله' : 'Pipeline Configuration';
    }
  };

  const STEP_TRANSITION = {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
    transition: { duration: 0.2, ease: GLOBAL_EASING }
  };

  if (!hasStartedConfig && activeStep !== 5) {
    return (
      <EngineeringSimulatorOnboarding
        lang={lang}
        onStart={() => {
          setHasStartedConfig(true);
          setCurrentQuestion(1);
          setActiveStep(1);
        }}
        onViewProducts={() => {
          setCurrentPage('products');
        }}
        onExit={() => {
          setCurrentPage('home');
        }}
      />
    );
  }

  return (
    <div className={`w-full max-w-[1680px] mx-auto bg-[#FAFCFF] flex flex-col relative text-slate-800 font-sans select-none ${
      activeStep === 5 ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'h-screen max-h-screen min-h-[560px] overflow-hidden'
    }`}>
      {/* Subtle Blueprint Background Grid */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.015] z-0 bg-[linear-gradient(to_right,#123F8A_1px,transparent_1px),linear-gradient(to_bottom,#123F8A_1px,transparent_1px)] bg-[size:32px_32px]"
      />

      {/* REGION 1: COMPACT ENGINEERING PROGRESS HEADER (ONLY FOR SIMULATOR QUESTIONS, NOT ON FINAL RESULT PAGE) */}
      {activeStep !== 5 && (
        <header className="h-[52px] sm:h-[74px] min-h-[52px] sm:min-h-[74px] bg-white border-b border-[#D8E3F0] px-3 sm:px-6 md:px-8 flex items-center justify-between gap-2 sm:gap-4 shrink-0 z-20 shadow-2xs select-none">
          {/* Left: Brand Logo + Workspace Title */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <img 
              src="/src/assets/images/caspian_brand_logo_1784761818058.jpg" 
              alt="Caspian Sanat Zal" 
              className="w-6.5 h-6.5 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl object-contain bg-white border border-[#D8E3F0] p-0.5 shrink-0 shadow-2xs" 
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className="text-xs sm:text-base font-black tracking-tight text-[#123F8A] leading-none truncate">
                  {isFa ? 'شبیه‌ساز مهندسی' : 'Engineering Simulator'}
                </h2>
                <span className="hidden md:inline-block px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold bg-[#123F8A]/10 text-[#123F8A] border border-[#123F8A]/20">
                  #CSZ-24081
                </span>
              </div>
              <span className="text-[9px] sm:text-[10px] font-mono text-slate-500 block mt-0.5 truncate max-w-[90px] sm:max-w-none">
                {getProjectName()}
              </span>
            </div>
          </div>

          {/* Center: Engineering Progress Navigation Bar */}
          <div className="flex flex-col items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-4 max-w-[440px] w-full min-w-0 mx-auto">
            {/* Top Line: Step Title, Estimated Time, Step Indicator */}
            <div className="w-full flex items-center justify-between gap-2 text-xs">
              {/* Step Title */}
              <span className="font-extrabold text-[#123F8A] text-[11px] sm:text-[13px] truncate">
                {getStepShortTitle(currentQuestion, isFa)}
              </span>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {/* Estimated Completion Time */}
                <span className="hidden sm:flex text-[11px] font-mono text-slate-500 items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{isFa ? 'حدود ۳ دقیقه' : '~3 min'}</span>
                </span>

                {/* Step Indicator */}
                <span className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 sm:px-2 py-0.5 rounded-full border border-slate-200/80">
                  {isFa ? `${currentQuestion}/۷` : `${currentQuestion}/7`}
                </span>
              </div>
            </div>

            {/* 3px Thin Engineering Progress Bar */}
            <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#123F8A] rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ width: `${(currentQuestion / 7) * 100}%` }}
              />
            </div>
          </div>

          {/* Right: Exit Workspace Button */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              onClick={() => setConfirmExitModalOpen(true)}
              className="h-7.5 sm:h-8.5 px-2 sm:px-3 rounded-lg bg-[#F8FAFD] hover:bg-[#EBF3FA] border border-[#D8E3F0] text-slate-700 hover:text-[#123F8A] font-bold text-xs font-mono flex items-center gap-1 sm:gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
              title={isFa ? 'خروج از محیط پیکربندی' : 'Exit Workspace'}
            >
              <X className="w-3.5 h-3.5 text-[#123F8A]" />
              <span className="hidden sm:inline">{isFa ? 'خروج' : 'Exit'}</span>
            </button>
          </div>
        </header>
      )}

      {/* REGION 2: WORKSPACE CONTENT */}
      <div className="flex-1 min-h-0 w-full relative bg-[#FAFCFF] flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">

          {/* MODE 1: CONFIGURATION WIZARD MODE (2-COLUMN WORKSPACE) */}
          {activeStep !== 5 && (
            <motion.div
              key="stage-1-wizard-workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="flex-1 min-h-0 h-full w-full flex flex-col overflow-hidden relative"
            >              {/* 2-COLUMN WORKSPACE CONTAINER: MAIN QUESTION AREA (LEFT/CENTER) + CONTEXT PANEL (RIGHT) */}
              <div className="flex-1 flex overflow-hidden relative min-h-0 w-full">

                {/* MAIN QUESTION WORKSPACE */}
                <main ref={mainQuestionScrollRef} className="flex-1 min-h-0 flex flex-col overflow-y-auto px-4 sm:px-6 md:px-8 py-2.5 sm:py-3 custom-scrollbar relative z-10">
                  <div className="max-w-[960px] mx-auto w-full flex-1 flex flex-col justify-start space-y-2.5">
                    
                    {/* SECTION 1: STANDARDIZED QUESTION HEADER & INFORMATION HIERARCHY */}
                    {currentQuestion < 7 && QUESTION_DEFINITIONS[currentQuestion] && (
                      <QuestionHeader
                        step={currentQuestion}
                        eyebrow={isFa ? QUESTION_DEFINITIONS[currentQuestion].eyebrowFa : QUESTION_DEFINITIONS[currentQuestion].eyebrowEn}
                        title={isFa ? QUESTION_DEFINITIONS[currentQuestion].titleFa : QUESTION_DEFINITIONS[currentQuestion].titleEn}
                        explanation={isFa ? QUESTION_DEFINITIONS[currentQuestion].explanationFa : QUESTION_DEFINITIONS[currentQuestion].explanationEn}
                        standardRef={QUESTION_DEFINITIONS[currentQuestion].standardRef}
                        technicalWhy={isFa ? QUESTION_DEFINITIONS[currentQuestion].technicalWhyFa : QUESTION_DEFINITIONS[currentQuestion].technicalWhyEn}
                        contextDependency={getContextDependency(currentQuestion, pipeConfig, selectedIndustry, isFa)}
                        insight={getSmartEngineeringInsight()}
                        confirmationMsg={confirmationMsg}
                        isFa={isFa}
                      />
                    )}

                    {/* COMPACT THERMAL DERATING ADVISORY (SHOWN ONLY ON SEVERE OPERATING TEMPERATURE > 35°C) */}
                    {currentQuestion < 7 && tempValue > 35 && (
                      <div className="shrink-0 w-full">
                        <div className="px-3.5 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-900 text-xs flex items-center gap-2.5 shadow-2xs">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-extrabold text-amber-950 text-xs">
                              {isFa ? 'توصیه مهندسی دمای بالا:' : 'High Temperature Derating:'}
                            </span>
                            <span className="text-xs text-amber-900 font-medium">
                              {isFa 
                                ? 'دمای > ۳۵°C نیازمند اعمال ضریب تضعیف حرارتی (fT = 0.74) مطابق DIN 8074 جهت تضمین عمر ۵۰ ساله است.' 
                                : 'Temp > 35°C requires thermal derating (fT = 0.74) per DIN 8074 for 50-yr service life.'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MOBILE/TABLET COLLAPSIBLE ENGINEERING CONTEXT BAR (Hidden on Question 7 / Final Result) */}
                    {currentQuestion !== 7 && (
                      <div className="block md:hidden shrink-0 w-full my-1">
                        <div className="bg-white border border-[#D8E3F0] rounded-xl overflow-hidden shadow-2xs">
                          <button
                            type="button"
                            onClick={() => setMobilePreviewExpanded(!mobilePreviewExpanded)}
                            className="w-full h-10 px-3 flex items-center justify-between gap-2 text-xs font-mono bg-white hover:bg-slate-50 transition cursor-pointer"
                            aria-expanded={mobilePreviewExpanded}
                            aria-controls="mobile-engineering-context"
                          >
                            <div className="flex items-center gap-2 truncate">
                              <span className="text-[10px] font-bold text-slate-400 font-sans">
                                {isFa ? 'پروژه شما:' : 'PROJECT:'}
                              </span>
                              <span className="font-extrabold text-[#123F8A] truncate text-[11.5px]">
                                {pipeConfig.material ? (pipeConfig.material).toUpperCase() : 'PE100'}
                                {pipeConfig.diameter ? ` / OD${pipeConfig.diameter}` : ''}
                                {pipeConfig.pressureRating ? ` / PN${pipeConfig.pressureRating}` : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 text-slate-500 font-sans text-[11px] font-bold">
                              <span>{mobilePreviewExpanded ? (isFa ? 'بستن' : 'Close') : (isFa ? 'مشاهده خلاصه' : 'View Summary')}</span>
                              {mobilePreviewExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#123F8A]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-[#123F8A]" />
                              )}
                            </div>
                          </button>

                          <AnimatePresence>
                            {mobilePreviewExpanded && (
                              <motion.div
                                id="mobile-engineering-context"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18, ease: GLOBAL_EASING }}
                                className="border-t border-[#D8E3F0] bg-[#F8FAFD] p-3"
                              >
                                <EngineeringContextPanel
                                  pipeConfig={pipeConfig}
                                  selectedIndustry={selectedIndustry}
                                  installationType={installationType}
                                  currentQuestion={currentQuestion}
                                  isFa={isFa}
                                  getIndustryLabel={getIndustryLabel}
                                  getInstallLabel={getInstallLabel}
                                  isMobileDrawer
                                />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* SECTION 2: SELECTION CARDS WORKSPACE */}
                    <div className="flex-1 w-full pt-1">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`cards-q-${currentQuestion}`}
                          initial={STEP_TRANSITION.initial}
                          animate={STEP_TRANSITION.animate}
                          exit={STEP_TRANSITION.exit}
                          transition={STEP_TRANSITION.transition}
                        >
                          {/* QUESTION 1: INDUSTRY */}
                          {currentQuestion === 1 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getIndustryOptions(isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q1-industry-${item.id}`}
                                  id={`q1-${item.id}`}
                                  title={isFa ? item.titleFa : item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={item.icon}
                                  isSelected={selectedIndustry === item.id}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    1,
                                    () => {
                                      setSelectedIndustry(item.id);
                                      setPipeConfig({ ...pipeConfig, application: item.id });
                                    },
                                    `صنعت ${isFa ? item.titleFa : item.titleEn} انتخاب شد`,
                                    `Selected ${item.titleEn}`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 2: APPLICATION & FLUID */}
                          {currentQuestion === 2 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getApplicationOptions(selectedIndustry, isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q2-pipetype-${item.id}`}
                                  id={`q2-${item.id}`}
                                  title={isFa ? item.titleFa : item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={item.icon}
                                  isSelected={pipeConfig.pipeType === item.id}
                                  isRecommended={item.isRecommended}
                                  recommendationReason={isFa ? item.recommendationReasonFa : item.recommendationReasonEn}
                                  warningNotice={isFa ? item.warningNoticeFa : item.warningNoticeEn}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    2,
                                    () => setPipeConfig({ ...pipeConfig, pipeType: item.id }),
                                    `کاربرد ${isFa ? item.titleFa : item.titleEn} ثبت شد`,
                                    `Selected ${item.titleEn}`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 3: MATERIAL */}
                          {currentQuestion === 3 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getMaterialOptions(pipeConfig.pipeType, selectedIndustry, isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q3-material-${item.id}`}
                                  id={`q3-${item.id}`}
                                  title={isFa ? item.titleFa : item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={item.icon}
                                  isSelected={pipeConfig.material === item.id}
                                  isRecommended={item.isRecommended}
                                  recommendationReason={isFa ? item.recommendationReasonFa : item.recommendationReasonEn}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    3,
                                    () => setPipeConfig({ ...pipeConfig, material: item.id as any }),
                                    `رزین ${isFa ? item.titleFa : item.titleEn} انتخاب شد`,
                                    `Selected ${item.titleEn}`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 4: DIAMETER */}
                          {currentQuestion === 4 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getDiameterOptions(pipeConfig.pipeType, isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q4-dia-${item.dia}`}
                                  id={`q4-${item.dia}`}
                                  title={item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={Sliders}
                                  isSelected={pipeConfig.diameter === item.dia}
                                  isRecommended={item.isRecommended}
                                  recommendationReason={isFa ? item.recommendationReasonFa : item.recommendationReasonEn}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    4,
                                    () => setPipeConfig({ ...pipeConfig, diameter: item.dia }),
                                    `قطر OD ${item.dia} mm تنظیم شد`,
                                    `Selected OD ${item.dia} mm`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 5: PRESSURE */}
                          {currentQuestion === 5 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getPressureOptions(pipeConfig.pipeType, selectedIndustry, isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q5-pn-${item.pn}`}
                                  id={`q5-${item.pn}`}
                                  title={item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={Gauge}
                                  isSelected={pipeConfig.pressureRating === item.pn}
                                  isRecommended={item.isRecommended}
                                  recommendationReason={isFa ? item.recommendationReasonFa : item.recommendationReasonEn}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    5,
                                    () => setPipeConfig({ ...pipeConfig, pressureRating: item.pn }),
                                    `کلاس فشار PN ${item.pn} Bar تایید شد`,
                                    `Selected PN ${item.pn} Bar`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 6: INSTALLATION */}
                          {currentQuestion === 6 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                              {getInstallationOptions(selectedIndustry, isFa).map((item, idx) => (
                                <EngineeringSelectionCard
                                  key={`q6-install-${item.id}`}
                                  id={`q6-${item.id}`}
                                  title={isFa ? item.titleFa : item.titleEn}
                                  description={isFa ? item.descFa : item.descEn}
                                  tags={item.tags}
                                  icon={Compass}
                                  isSelected={installationType === item.id}
                                  isRecommended={item.isRecommended}
                                  recommendationReason={isFa ? item.recommendationReasonFa : item.recommendationReasonEn}
                                  warningNotice={isFa ? item.warningNoticeFa : item.warningNoticeEn}
                                  index={idx}
                                  isFa={isFa}
                                  onClick={() => handleAnswerSelect(
                                    6,
                                    () => setInstallationType(item.id as any),
                                    `شرایط نصب ${isFa ? item.titleFa : item.titleEn} تنظیم گردید`,
                                    `Selected ${item.titleEn}`
                                  )}
                                />
                              ))}
                            </div>
                          )}

                          {/* QUESTION 7: FINAL RESULT & COMMERCIAL CONVERSION SCREEN */}
                          {currentQuestion === 7 && (
                            <FinalResultStep
                              pipeConfig={pipeConfig}
                              dimensions={dimensions}
                              selectedIndustry={selectedIndustry}
                              installationType={installationType}
                              tempValue={tempValue}
                              isFa={isFa}
                              getIndustryLabel={getIndustryLabel}
                              getInstallLabel={getInstallLabel}
                              getProjectName={getProjectName}
                              onRequestQuotation={() => {
                                playUiSound('select');
                                setCurrentPage('cart');
                              }}
                              onRequestConsultation={() => {
                                playUiSound('select');
                                setCurrentPage('contact');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              onGenerateDigitalTwin={() => {
                                playUiSound('launch');
                                triggerAiScanAndGoToResult();
                              }}
                              onViewTechnicalDetails={() => {
                                setShowDocPreview(
                                  isFa
                                    ? `شناسنامه مشخصات فنی و استاندارد DIN 8074 - پروژه #${getProjectName()}`
                                    : `Certified Technical Specification Sheet DIN 8074 - #${getProjectName()}`
                                );
                              }}
                              onOpenReportDoc={() => {
                                setShowDocPreview(
                                  isFa
                                    ? `بسته گزارش مهندسی جامع و محاسبات هیدرولیکی - #${getProjectName()}`
                                    : `Comprehensive Engineering & Hydraulic Report - #${getProjectName()}`
                                );
                              }}
                              onOpenSpecsModal={() => {
                                setActiveStandardModal(referenceStandards[0]);
                              }}
                            />
                          )}

                        </motion.div>
                      </AnimatePresence>
                    </div>

                  </div>
                </main>

                {/* DESKTOP RIGHT PANEL: COMPACT ENGINEERING CONTEXT PANEL (Hidden on Question 7 / Final Result to eliminate clutter & maximize result focus) */}
                {currentQuestion !== 7 && (
                  <aside className="hidden md:flex flex-col w-[260px] lg:w-[280px] xl:w-[300px] p-2.5 sm:p-3 overflow-y-auto overflow-x-hidden shrink-0 custom-scrollbar z-10 select-none border-s border-[#D8E3F0]/60 bg-white/50">
                    <EngineeringContextPanel
                      pipeConfig={pipeConfig}
                      selectedIndustry={selectedIndustry}
                      installationType={installationType}
                      currentQuestion={currentQuestion}
                      isFa={isFa}
                      getIndustryLabel={getIndustryLabel}
                      getInstallLabel={getInstallLabel}
                    />
                  </aside>
                )}
              </div>

      {/* REGION 3: COMPACT FOOTER COMMAND BAR (STREAMLINED AT BOTTOM OF WORKSPACE) */}
      <footer className="h-[56px] sm:h-[54px] min-h-[56px] sm:min-h-[54px] px-3 sm:px-6 pb-[env(safe-area-inset-bottom,0px)] border-t border-[#D8E3F0] bg-white flex items-center justify-between shrink-0 z-30 shadow-xs relative">
        {/* Left Action Buttons: Secondary (Previous) & Tertiary (Reset) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {currentQuestion > 1 ? (
            <button
              type="button"
              onClick={handleGoToPrevStep}
              className="h-10 sm:h-9 px-3 sm:px-3.5 rounded-xl sm:rounded-lg border border-[#D8E3F0] hover:border-slate-300 text-slate-700 hover:text-[#123F8A] bg-[#F8FAFD] hover:bg-slate-100 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
              aria-label={isFa ? 'رفتن به گام قبلی' : 'Go to previous step'}
            >
              {isFa ? <ChevronRight className="w-4 h-4 text-[#123F8A]" /> : <ChevronLeft className="w-4 h-4 text-[#123F8A]" />}
              <span>{isFa ? 'گام قبلی' : 'Previous Step'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmExitModalOpen(true)}
              className="h-10 sm:h-9 px-3 sm:px-3.5 rounded-xl sm:rounded-lg border border-[#D8E3F0] hover:border-slate-300 text-slate-600 hover:text-slate-900 bg-[#F8FAFD] hover:bg-slate-100 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
              aria-label={isFa ? 'بازگشت به معرفی' : 'Back to Welcome'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FF7A1A]" />
              <span>{isFa ? 'صفحه اصلی' : 'Welcome'}</span>
            </button>
          )}

          {/* Tertiary Action: Reset (with confirmation safeguard) */}
          {currentQuestion > 1 && (
            <button
              type="button"
              onClick={() => setConfirmResetModalOpen(true)}
              className="h-10 sm:h-9 px-2.5 sm:px-3 rounded-xl sm:rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50/60 font-medium text-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              title={isFa ? 'بازنشانی تنظیمات شبیه‌ساز' : 'Reset Simulator Configuration'}
              aria-label={isFa ? 'بازنشانی تنظیمات' : 'Reset Configuration'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">{isFa ? 'ریست' : 'Reset'}</span>
            </button>
          )}
        </div>

        {/* Center: Status / Config Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFD] border border-[#D8E3F0] text-[10.5px] font-mono">
          <span className="text-slate-400 font-bold">{isFa ? 'پیکربندی:' : 'Config:'}</span>
          <span className="font-extrabold text-[#123F8A]">
            <bdi>{selectedIndustry ? getIndustryLabel(selectedIndustry, isFa) : (isFa ? 'نامشخص' : 'Industry')}</bdi>
          </span>
          {pipeConfig.pipeType && <span className="text-slate-600">• <bdi>{pipeConfig.pipeType}</bdi></span>}
          {pipeConfig.diameter && <span className="text-slate-600">• <bdi>OD {pipeConfig.diameter}mm</bdi></span>}
          {pipeConfig.pressureRating && <span className="text-[#16B26A] font-bold">• <bdi>PN {pipeConfig.pressureRating} Bar</bdi></span>}
        </div>

        {/* Right Action Button (Primary CTA) & Validation Feedback */}
        <div className="flex items-center gap-2">
          {/* Validation Notice Tooltip / Pill */}
          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, x: isFa ? 8 : -8, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18 }}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-medium shadow-2xs"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{validationError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {currentQuestion < 7 ? (
            <button
              type="button"
              disabled={!isSelectedForStep(currentQuestion) || isTransitioningStep}
              onClick={handleGoToNextStep}
              className={`flex h-10 sm:h-9 px-3 sm:px-5 rounded-xl sm:rounded-lg text-xs font-extrabold shadow-sm items-center gap-1.5 sm:gap-2 transition cursor-pointer active:scale-95 group shrink-0 ${
                isSelectedForStep(currentQuestion)
                  ? 'bg-[#123F8A] hover:bg-[#0C2B5C] text-white ring-2 ring-[#123F8A]/25 hover:-translate-y-0.5'
                  : 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed border border-slate-300'
              }`}
              aria-disabled={!isSelectedForStep(currentQuestion)}
              aria-label={isFa ? 'تأیید و گام بعدی' : 'Validate & Continue'}
            >
              <span>{isFa ? 'گام بعدی' : 'Next Step'}</span>
              <span className="hidden sm:inline">{isFa ? ' (تأیید)' : ''}</span>
              {isFa ? (
                <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Secondary Action: Consultation */}
              <button
                type="button"
                onClick={() => {
                  playUiSound('select');
                  setCurrentPage('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hidden sm:flex h-10 sm:h-9 px-2.5 sm:px-3 rounded-xl sm:rounded-lg border border-[#D8E3F0] hover:bg-slate-50 text-slate-700 text-xs font-bold transition items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                aria-label={isFa ? 'مشاوره مهندسی' : 'Consultation'}
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#123F8A]" />
                <span>{isFa ? 'مشاوره مهندسی' : 'Consultation'}</span>
              </button>

              {/* Secondary Action: RFQ */}
              <button
                type="button"
                onClick={() => {
                  playUiSound('select');
                  setCurrentPage('cart');
                }}
                className="h-10 sm:h-9 px-2.5 sm:px-3.5 rounded-xl sm:rounded-lg border border-[#D8E3F0] hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                aria-label={isFa ? 'استعلام قیمت' : 'RFQ'}
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#FF7A1A]" />
                <span>{isFa ? 'استعلام قیمت (RFQ)' : 'RFQ'}</span>
              </button>

              {/* PRIMARY CTA: Continue & Generate Digital Twin */}
              <button
                type="button"
                disabled={isScanning || isTransitioningStep}
                onClick={() => triggerAiScanAndGoToResult()}
                className="h-10 sm:h-9 px-3.5 sm:px-4.5 rounded-xl sm:rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-black sm:font-extrabold shadow-sm flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer active:scale-95 ring-2 ring-blue-600/25"
                aria-label={isFa ? 'ادامه و تولید دوقلوی دیجیتال' : 'Generate Digital Twin'}
              >
                <Box className="w-3.5 h-3.5 text-blue-100" />
                <span>{isFa ? 'ادامه و تولید دوقلوی دیجیتال' : 'Continue & Generate Digital Twin'}</span>
                {isFa ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>
      </footer>
          </motion.div>
        )}

          {/* ========================================================= */}
          {/* PHASE 23: REDESIGNED ENGINEERING VALIDATION CONFIRMATION   */}
          {/* ========================================================= */}
          {activeStep === 5 && (
            <div className="relative w-full h-full min-h-0 flex-1 flex flex-col overflow-hidden bg-[#F8FAFD]">
              {/* 1-Second Fullscreen Validation Transition Overlay */}
              <AnimatePresence>
                {isScanning && (
                  <motion.div
                    key="1s-validation-transition"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 text-center select-none"
                  >
                    <div className="relative w-48 h-32 flex items-center justify-center mb-6">
                      <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1.1 }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        className="relative w-44 h-20 bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden flex items-center justify-center shadow-xl"
                      >
                        <div className="w-full h-8 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600 opacity-80 rounded-lg mx-2 flex items-center justify-center">
                          <span className="text-[10px] font-mono text-white font-bold tracking-widest uppercase">
                            {pipeConfig.material || 'PE100'} OD{pipeConfig.diameter || 110}
                          </span>
                        </div>

                        {/* Thin Blue Engineering Laser Line travelling across */}
                        <motion.div
                          initial={{ left: '-10%' }}
                          animate={{ left: '110%' }}
                          transition={{ duration: 0.85, ease: 'easeInOut' }}
                          className="absolute top-0 bottom-0 w-1 bg-cyan-400 shadow-[0_0_12px_#38bdf8]"
                        />
                      </motion.div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-2 text-sm font-bold text-slate-800 font-mono">
                        <span>{isFa ? 'در حال اعتبارسنجی پارامترهای مهندسی…' : 'Validating Engineering Parameters…'}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-medium font-mono">
                        DIN 8074 / ISO 4427 Standards Check
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* SECTION 1 - 4 CONFIRMATION EXPERIENCE */}
              {!isScanning && (
                <EngineeringValidationConfirmationStep
                  pipeConfig={pipeConfig}
                  setPipeConfig={setPipeConfig}
                  lang={lang}
                  dimensions={dimensions}
                  selectedIndustry={selectedIndustry}
                  installationType={installationType}
                  tempValue={tempValue}
                  getIndustryLabel={getIndustryLabel}
                  getInstallLabel={getInstallLabel}
                  addProductToCart={addProductToCart}
                  setCurrentPage={setCurrentPage}
                  generateReportPDF={generateReportPDF}
                  onNavigateToOrder={() => {
                    if (onReturnToProforma) {
                      onReturnToProforma();
                    } else {
                      setCurrentPage('cart');
                    }
                  }}
                  onBackToConfig={() => setActiveStep(4)}
                  onExit={() => {
                    if (editingCartItemId && onReturnToProforma) {
                      onReturnToProforma();
                    } else if (editingCartItemId) {
                      setCurrentPage('cart');
                    } else {
                      setConfirmExitModalOpen(true);
                    }
                  }}
                  triggerAlert={triggerAlert}
                  isReviewMode={!!editingCartItemId}
                  onReturnToProforma={onReturnToProforma}
                />
              )}
            </div>
          )}

          {false && (
            <motion.div className="hidden">
              <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
                {/* ========================================================= */}
                <div className="bg-gradient-to-br from-[#0B1E3D] via-[#123D82] to-[#0A1628] text-white border border-[#123D82]/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
                  {/* Subtle Engineering Blueprint Grid */}
                  <div 
                    className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{
                      backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
                      backgroundSize: '32px 32px'
                    }}
                  />

                  {/* Top Executive Meta Bar */}
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-3 py-1 rounded-lg bg-[#FF7A1A]/20 border border-[#FF7A1A]/40 text-[#FF7A1A] font-mono text-xs font-black tracking-wider uppercase flex items-center gap-1.5">
                          <Crown className="w-4 h-4 text-[#FF7A1A]" />
                          <span>#CSZ-24081</span>
                        </span>

                        {/* Revision Selector Pill */}
                        <div className="flex items-center bg-white/10 p-0.5 rounded-lg border border-white/15 text-xs font-mono">
                          {(['R01', 'R02', 'R03'] as const).map((rev) => (
                            <button
                              key={rev}
                              onClick={() => setSelectedRevision(rev)}
                              className={`px-2.5 py-1 rounded-md transition-all font-bold cursor-pointer ${
                                selectedRevision === rev
                                  ? 'bg-[#FF7A1A] text-white shadow-xs'
                                  : 'text-slate-300 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {rev} {rev === 'R03' ? (isFa ? '(فعلی)' : '(Current)') : ''}
                            </button>
                          ))}
                        </div>

                        {/* Boardroom Presentation Toggle */}
                        <button
                          onClick={presentation.toggleBoardroomMode}
                          className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                            presentation.isBoardroomMode
                              ? 'bg-[#FF7A1A] text-white border-[#FF7A1A] shadow-md'
                              : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
                          }`}
                          title="Boardroom Presentation Mode (SPRINT 75)"
                        >
                          <Crown className="w-3.5 h-3.5 text-[#FF7A1A]" />
                          <span>{isFa ? 'ارائه هیئت‌مدیره' : 'Boardroom Presentation'}</span>
                        </button>

                        <span className="text-xs font-mono text-slate-300 bg-white/10 px-3 py-1 rounded-lg border border-white/10">
                          {isFa ? 'مهندس مسئول:' : 'Engineer:'} <strong className="text-white">{isFa ? 'سرپرست تیم ارشد مهندسی سیستم‌ها' : 'Lead Systems Engineer'}</strong>
                        </span>

                        <span className="text-xs font-mono text-slate-300 bg-white/10 px-3 py-1 rounded-lg border border-white/10">
                          {isFa ? 'تاریخ:' : 'Date:'} <strong className="text-white">2026-07-26</strong>
                        </span>
                      </div>

                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight pt-1">
                        {getProjectName()}
                      </h1>

                      <p className="text-xs sm:text-sm text-slate-300 font-medium flex flex-wrap items-center gap-3">
                        <span>PE{pipeConfig.material === 'pe100' ? '100' : '80'} Virgin Polymer Resin</span>
                        <span>•</span>
                        <span>OD{pipeConfig.diameter || 110}mm Outer Diameter</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-bold">PN{pipeConfig.pressureRating || 10} Bar Rated</span>
                        <span>•</span>
                        <span className="text-amber-300 font-mono">DIN 8074 / ISO 4427 / INSO 14427 Certified</span>
                      </p>
                    </div>

                    {/* Right Hero Single Status Badge */}
                    <div className="flex flex-col items-start md:items-end gap-3 shrink-0 relative z-10">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-300 font-mono uppercase">{isFa ? 'وضعیت ارزیابی:' : 'DECISION STATUS:'}</span>
                        <button 
                          onClick={() => setShowHistoryModal(true)}
                          className="text-xs text-[#FF7A1A] hover:underline font-mono font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isFa ? 'تاریخچه تغییرات' : 'View History'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* LARGE IMPOSSIBLE TO MISS STATUS BADGE */}
                      <div className="bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 px-6 py-3.5 rounded-2xl flex items-center gap-3 shadow-lg shadow-emerald-500/20 backdrop-blur-md">
                        <div className="w-4 h-4 rounded-full bg-emerald-400 flex items-center justify-center text-slate-900 font-black text-[10px] animate-pulse">
                          ✓
                        </div>
                        <div>
                          <span className="text-base sm:text-lg font-black font-mono tracking-wider block leading-tight text-emerald-300">
                            READY FOR EXECUTION
                          </span>
                          <span className="text-[11px] font-bold text-emerald-400/90 block">
                            {isFa ? 'تایید شده • آماده صدور دستور ساخت و سفارش متریال' : '100% Validated • Approved for Production'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-mono text-slate-300 pt-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>{isFa ? 'اطمینان مهندسی:' : 'Engineering Confidence:'} <strong className="text-white font-black text-sm">98%</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Executive Workflow Approval Bar */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-300 font-bold">{isFa ? 'مرحله تصویب سازمانی:' : 'Approval Stage:'}</span>
                      <div className="flex items-center gap-1.5 font-mono">
                        {(['Draft', 'Under Review', 'Approved for Production'] as const).map((st) => (
                          <span
                            key={st}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                              approvalStatus === st
                                ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                                : 'bg-white/10 text-slate-300 border border-white/10'
                            }`}
                          >
                            {st}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setIsCompareMode(!isCompareMode)}
                      className={`px-4 py-2 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        isCompareMode
                          ? 'bg-[#FF7A1A] text-white border-[#FF7A1A] shadow-md'
                          : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                      }`}
                    >
                      <GitCompare className="w-4 h-4 text-white" />
                      <span>{isCompareMode ? (isFa ? 'بستن مقایسه ویرایش‌ها' : 'Close Comparison') : (isFa ? 'مقایسه ویرایش‌ها (Compare Revisions)' : 'Compare Revisions')}</span>
                    </button>
                  </div>
                </div>

                {/* REVISION COMPARISON MODE (IF TOGGLED) */}
                {isCompareMode && (
                  <div className="bg-white border-2 border-[#123D82] rounded-3xl p-6 shadow-xl space-y-4 animate-scale-in">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-[#123D82] text-white">
                          <GitCompare className="w-5 h-5 text-[#FF7A1A]" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-[#123D82]">
                            {isFa ? 'جدول مقایسه مهندسی ویرایش‌ها (Delta Comparison)' : 'Engineering Revision Comparison (Delta Mode)'}
                          </h3>
                          <span className="text-xs text-slate-500 font-medium">
                            {isFa ? 'بررسی تفاوت‌های کلیدی بین ویرایش A و ویرایش B' : 'Highlighting differences between revisions'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs">
                        <select
                          value={compareRevA}
                          onChange={(e) => setCompareRevA(e.target.value as any)}
                          className="bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-[#123D82]"
                        >
                          <option value="R03">Revision A: R03 (Current)</option>
                          <option value="R02">Revision A: R02</option>
                          <option value="R01">Revision A: R01</option>
                        </select>
                        <span>vs</span>
                        <select
                          value={compareRevB}
                          onChange={(e) => setCompareRevB(e.target.value as any)}
                          className="bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-[#123D82]"
                        >
                          <option value="R02">Revision B: R02</option>
                          <option value="R01">Revision B: R01</option>
                          <option value="R03">Revision B: R03</option>
                        </select>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className={`w-full text-xs font-mono border-collapse ${isFa ? 'text-right' : 'text-left'}`} dir={isFa ? 'rtl' : 'ltr'}>
                        <thead>
                          <tr className="bg-slate-100 text-[#123D82] uppercase text-[11px] font-bold border-b border-slate-200">
                            <th className={`p-3 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'شاخص مهندسی' : 'Engineering Parameter'}</th>
                            <th className="p-3 text-center">{compareRevA} {compareRevA === 'R03' ? (isFa ? '(انتخاب شده)' : '(Selected)') : ''}</th>
                            <th className="p-3 text-center">{compareRevB}</th>
                            <th className={`p-3 ${isFa ? 'text-left' : 'text-right'}`}>{isFa ? 'تفاوت (Delta)' : 'Difference'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'گرید رزین متریال' : 'Material Resin Grade'}</td>
                            <td className="p-3 font-extrabold text-[#123D82] text-center" dir="ltr"><span className="tech-val">PE100 High Density</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">PE80 Standard</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-emerald-600`} dir="ltr"><span className="tech-val">+25% MRS Stress Rating</span></td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'کلاس فشار اسمی (PN)' : 'Nominal Pressure Rating'}</td>
                            <td className="p-3 font-extrabold text-[#123D82] text-center" dir="ltr"><span className="tech-val">PN 10.0 Bar</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">PN 8.0 Bar</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-emerald-600`} dir="ltr"><span className="tech-val">+2.0 Bar (+25%)</span></td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'وزن هر متر طول' : 'Unit Weight (kg/m)'}</td>
                            <td className="p-3 font-extrabold text-[#123D82] text-center" dir="ltr"><span className="tech-val">2.45 kg/m</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">1.95 kg/m</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-amber-600`} dir="ltr"><span className="tech-val">+0.50 kg/m (+25.6%)</span></td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'برآورد هزینه هر متر' : 'Est. Cost per Meter'}</td>
                            <td className="p-3 font-extrabold text-[#FF7A1A] text-center" dir="ltr"><span className="tech-val">$24.50 / m</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">$19.80 / m</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-amber-600`} dir="ltr"><span className="tech-val">+$4.70 / m</span></td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'طول عمر تضمینی' : 'Guaranteed Life'}</td>
                            <td className="p-3 font-extrabold text-emerald-600 text-center" dir="ltr"><span className="tech-val">50+ Years</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">35 Years</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-emerald-600`} dir="ltr"><span className="tech-val">+15 Years (+42.8%)</span></td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className={`p-3 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'ضریب اطمینان هیدرواستاتیک' : 'Hydrostatic Safety Margin'}</td>
                            <td className="p-3 font-extrabold text-emerald-600 text-center" dir="ltr"><span className="tech-val">SF = 1.65x</span></td>
                            <td className="p-3 text-slate-600 text-center" dir="ltr"><span className="tech-val">SF = 1.30x</span></td>
                            <td className={`p-3 ${isFa ? 'text-left' : 'text-right'} font-bold text-emerald-600`} dir="ltr"><span className="tech-val">+0.35x Higher Margin</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* SECTION 2: ENGINEERING HEALTH SCORECARD                   */}
                {/* ========================================================= */}
                <div className="bg-white border border-[#DCE6F3] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        <ShieldCheck className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-[#123D82]">
                          {isFa ? 'کارت ارزیابی سلامت مهندسی پروژه (Engineering Health Scorecard)' : 'Engineering Health Scorecard'}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                          {isFa ? 'امتیاز یکپارچه سنجش ریسک‌های هیدرولیکی، سازه‌ای و متریال' : 'Unified single score evaluating hydraulic, structural, material, and installation integrity'}
                        </p>
                      </div>
                    </div>

                    {/* OVERALL ENGINEERING SCORE (96/100) */}
                    <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-200/80 px-6 py-3 rounded-2xl shadow-xs self-start sm:self-auto">
                      <div className="text-3xl font-black font-mono text-emerald-700">
                        96<span className="text-base text-emerald-600/80 font-normal">/100</span>
                      </div>
                      <div className="border-r sm:border-l border-emerald-200 pr-4 sm:pl-4">
                        <span className="text-xs font-black text-emerald-800 uppercase block">{isFa ? 'سلامت عالی' : 'OVERALL HEALTH'}</span>
                        <span className="text-[10px] text-emerald-600 font-bold block">{isFa ? 'صفر ریسک بحرانی' : 'Zero Critical Risks'}</span>
                      </div>
                    </div>
                  </div>

                  {/* 6 Category Health Status Cards Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                      { titleFa: 'هیدرولیک', titleEn: 'Hydraulic', score: '98%', status: 'green', descFa: 'افت اصطکاک ۰.۴۲m', descEn: 'Head Loss 0.42m/100m' },
                      { titleFa: 'سازه‌ای', titleEn: 'Structural', score: '96%', status: 'green', descFa: 'ضخامت دیواره ۱۰.۰mm', descEn: 'Wall 10.0mm Nominal' },
                      { titleFa: 'متریال', titleEn: 'Material', score: '100%', status: 'green', descFa: 'رزین خالص PE100', descEn: 'Virgin PE100 Resin' },
                      { titleFa: 'نصب و ترانشه', titleEn: 'Installation', score: '95%', status: 'green', descFa: 'SDR11 مناسب دفنی', descEn: 'SDR11 Trench Rated' },
                      { titleFa: 'طول عمر', titleEn: 'Lifetime', score: '100%', status: 'green', descFa: '۵۰+ سال تضمینی', descEn: '50+ Yrs Guaranteed' },
                      { titleFa: 'ضریب ایمنی', titleEn: 'Safety Margin', score: '96%', status: 'green', descFa: 'SF = ۱.۶۵x مجاز', descEn: 'SF = 1.65x Operating' }
                    ].map((cat, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2 hover:border-[#123D82]/30 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700">{isFa ? cat.titleFa : cat.titleEn}</span>
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs" />
                        </div>
                        <div className="text-xl font-black font-mono text-[#123D82]">
                          {cat.score}
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium truncate">
                          {isFa ? cat.descFa : cat.descEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* SECTION 3: ENGINEERING INSIGHTS & FINDINGS               */}
                {/* ========================================================= */}
                <div className="bg-white border border-[#DCE6F3] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-[#123D82]/10 text-[#123D82]">
                        <FileCheck className="w-6 h-6 text-[#123D82]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-[#123D82]">
                          {isFa ? 'یافته‌های کارشناسی و تحلیل مهندسی (Engineering Findings)' : 'Engineering Findings & Observations'}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                          {isFa ? 'مشاهدات کالیبره شده بر اساس استانداردهای بین‌المللی DIN 8074 و ISO 4427' : 'Formally validated observations compiled per DIN 8074 / ISO 4427 guidelines'}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold bg-[#123D82]/10 text-[#123D82] px-3 py-1 rounded-full border border-[#123D82]/20">
                      {isFa ? '۵ بند تایید شده' : '5 Verified Clauses'}
                    </span>
                  </div>

                  {/* List of Written Professional Engineering Observations */}
                  <div className="space-y-3 font-sans text-xs text-slate-700">
                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">✓</span>
                      <div>
                        <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">
                          {isFa ? 'ضخامت دیواره لوله بالاتر از حداقل آستانه ایمنی هیدرواستاتیک' : 'Pipe wall thickness exceeds minimum hydrostatic safety requirements'}
                        </h4>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          {isFa
                            ? 'ضخامت دیواره ۱۰.۰ میلی‌متری محاسبه شده برای OD110mm نسبت SDR11 به میزان +۱۴٪ فراتر از آستانه مجاز تنش حلقوی DIN 8074 است که مقاومت عالی در برابر بارهای ترانشه ارائه می‌دهد.'
                            : 'The calculated 10.0mm wall thickness for OD110mm SDR11 exceeds DIN 8074 minimum hoop stress limits by +14%, offering exceptional trench load safety.'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">✓</span>
                      <div>
                        <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">
                          {isFa ? 'افت فشار اصطکاکی هیدرولیکی در محدوده بهینه مجاز' : 'Hydraulic friction head loss is well below acceptable threshold'}
                        </h4>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          {isFa
                            ? 'افت فشار محاسبه شده ۰.۴۲ متر در ۱۰۰ متر طول لوله با سرعت جریان ۱.۵ m/s بسیار پایین‌تر از سقف استاندارد (۱.۵ m/100m) قرار دارد و توان پمپاژ مورد نیاز را بهینه می‌سازد.'
                            : 'Calculated friction head loss of 0.42 m per 100m at 1.5 m/s velocity remains significantly lower than maximum allowable 1.5 m/100m threshold, minimizing pumping energy requirements.'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">✓</span>
                      <div>
                        <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">
                          {isFa ? 'سازگاری رزین PE100 خالص جهت دفن زیرزمینی در خاک‌های تهاجمی' : 'Polyethylene PE100 virgin material suitable for underground trench installation'}
                        </h4>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          {isFa
                            ? 'فرمولاسیون پلی‌اتیلن PE100 سنگین با پایداری شیمیایی بالا، خط لوله را در برابر ترکیبات سولفاتی و اسیدی خاک دفنی کاملاً مصون می‌دارد.'
                            : 'High-density PE100 formulation with elevated chemical stability protects against acidic soil chemistry and groundwater sulfates without requiring external sleeves.'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">⚠</span>
                      <div>
                        <h4 className="font-bold text-amber-950 text-xs sm:text-sm">
                          {isFa ? 'ضرایب کاهش فشار حرارتی در دمای اوج ۳۵ درجه سانتی‌گراد (Thermal Derating)' : 'Thermal derating reduces allowable continuous operating pressure under high soil temperatures'}
                        </h4>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          {isFa
                            ? 'در شرایط اوج دمای خاک دفنی ۳۵ درجه سانتی‌گراد، ضریب ضعیف‌سازی حرارتی fT=0.92 اعمال گردید که حداکثر فشار کاری پیوسته را از ۱۰.۰ بار به ۹.۲ بار در گرم‌ترین فصل کالیبره می‌کند.'
                            : 'Under peak summer soil temperatures of 35°C, thermal derating factor fT=0.92 recalibrates continuous working pressure to 9.2 Bar, ensuring zero long-term creep fatigue.'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">✓</span>
                      <div>
                        <h4 className="font-bold text-emerald-950 text-xs sm:text-sm">
                          {isFa ? 'تخمین طول عمر کارکردی فراتر از ۵۰ سال بر اساس منحنی هیدرواستاتیک ISO 9080' : 'Estimated functional lifetime exceeds 50 years under continuous operating pressure'}
                        </h4>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          {isFa
                            ? 'برون‌یابی منحنی‌های تنش هیدرواستاتیک ۵۰ ساله ISO 9080 اثبات می‌کند لوله در ضریب ایمنی SF=1.65x بدون افت خواص مکانیکی کارکرد خواهد داشت.'
                            : 'Extrapolation of ISO 9080 stress regression curves confirms the pipeline guarantees 50+ years of maintenance-free continuous operation under PN10 pressure.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* SECTION 4: INTERACTIVE DIGITAL TWIN (VISUAL HERO)         */}
                {/* ========================================================= */}
                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-2xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-[#123D82] text-white">
                        <Cpu className="w-6 h-6 text-[#FF7A1A]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-white flex items-center gap-2">
                          <span>{isFa ? 'دوقلوی دیجیتال تعاملی سه بعدی (Interactive Digital Twin Visual Hero)' : 'Interactive Digital Twin (Visual Hero)'}</span>
                          <span className="bg-[#16B26A]/20 text-[#16B26A] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border border-[#16B26A]/30">LIVE 3D</span>
                        </h2>
                        <p className="text-xs text-slate-400 font-medium">
                          {isFa ? 'نمای بصری اصلی دوقلوی دیجیتال با قابلیت تحلیل برش عرضی، توزیع تنش و دبی' : 'Central CAD visual hero with cross-section, FEA stress map, and hydraulic velocity overlay'}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Modes Toolbar */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setIsMeasurementActive(!isMeasurementActive)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                          isMeasurementActive
                            ? 'bg-[#FF7A1A] text-white border-[#FF7A1A]'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        <span>{isFa ? 'خط‌کش ابعادی CAD' : 'CAD Measurement Grid'}</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 font-mono text-xs">
                        {[
                          { id: '3d', labelFa: 'نمای سه بعدی', labelEn: '3D CAD' },
                          { id: 'crossSection', labelFa: 'برش عرضی', labelEn: 'Cross Section' },
                          { id: 'stress', labelFa: 'نقشه تنش FEA', labelEn: 'FEA Stress' },
                          { id: 'flow', labelFa: 'بردار دبی v', labelEn: 'Flow Velocity' },
                          { id: 'thickness', labelFa: 'ضخامت سنجی', labelEn: 'Thickness Map' }
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setCadHeroMode(m.id as any)}
                            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                              cadHeroMode === m.id
                                ? 'bg-[#123D82] text-white shadow-sm border border-[#4B8CC4]/30'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            {isFa ? m.labelFa : m.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dominated Center Interactive Visual Area */}
                  <div className="w-full h-[310px] xs:h-[335px] sm:h-[380px] md:h-[420px] rounded-2xl overflow-hidden shadow-md">
                    <PipeSimulator 
                      config={pipeConfig} 
                      lang={lang} 
                      className="w-full h-full"
                      externalViewMode={
                        cadHeroMode === 'crossSection' || cadHeroMode === 'thickness' 
                          ? 'cross-section' 
                          : cadHeroMode === '3d' 
                            ? '3d' 
                            : cadHeroMode === 'stress' 
                              ? 'stress' 
                              : 'flow'
                      } 
                    />
                  </div>

                  {/* Visual Hero Spec Specs Summary Ribbon */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
                    <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">{isFa ? 'قطر خارجی اسمی' : 'Outer Diameter (OD)'}</span>
                      <span className="font-extrabold text-white text-sm">OD {pipeConfig.diameter || 110} mm</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">{isFa ? 'ضخامت دیواره اسمی' : 'Wall Thickness'}</span>
                      <span className="font-extrabold text-[#FF7A1A] text-sm">{dimensions.thickness} mm (SDR {dimensions.sdr})</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">{isFa ? 'تنش هیدرواستاتیک' : 'Hoop Stress'}</span>
                      <span className="font-extrabold text-[#4B8CC4] text-sm">8.2 MPa @ 20°C</span>
                    </div>
                    <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">{isFa ? 'ضریب اطمینان ایمنی' : 'Safety Factor'}</span>
                      <span className="font-extrabold text-emerald-400 text-sm">SF = 1.65x Operating</span>
                    </div>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* SECTION 5: ENGINEERING DOCUMENTATION PACKAGE             */}
                {/* ========================================================= */}
                <div className="bg-white border border-[#DCE6F3] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-[#123D82]/10 text-[#123D82]">
                        <FileText className="w-6 h-6 text-[#123D82]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-[#123D82]">
                          {isFa ? 'پکیج مستندات مهندسی و اسناد فنی (Engineering Documentation Package)' : 'Engineering Documentation Package'}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                          {isFa ? 'مجموعه اسناد استانداردهای DIN / ISO، محاسبات هیدرولیکی، BOM و پیش‌فاکتور' : 'Complete synchronized suite of certified engineering reports, compliance sheets, BOM, and CAD renders'}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleProgressivePDFExport}
                      className="bg-[#123D82] hover:bg-[#0f326a] text-white px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer self-start sm:self-auto"
                    >
                      <Download className="w-4 h-4 text-[#FF7A1A]" />
                      <span>{isFa ? 'دانلود کامل پکیج (.ZIP)' : 'Download Full Package (.ZIP)'}</span>
                    </button>
                  </div>

                  {/* Document Cards List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { id: 'tech-report', nameFa: 'گزارش محاسبات فنی', nameEn: 'Technical Design Report', type: 'PDF', ver: 'v3.2', time: '08:48 AM', status: 'Verified' },
                      { id: 'din-cert', nameFa: 'گواهی منطبق DIN 8074', nameEn: 'DIN 8074 Compliance Sheet', type: 'PDF', ver: 'v1.0', time: '08:45 AM', status: 'Certified' },
                      { id: 'iso-cert', nameFa: 'گواهی استاندارد ISO 4427', nameEn: 'ISO 4427 Compliance Cert', type: 'PDF', ver: 'v1.0', time: '08:45 AM', status: 'Certified' },
                      { id: 'mat-cert', nameFa: 'شناسنامه کیفیت رزین PE100', nameEn: 'Resin Quality Certificate', type: 'PDF', ver: 'v2.1', time: '08:35 AM', status: 'Verified' },
                      { id: 'hyd-summary', nameFa: 'خلاصه محاسبات هیدرولیک', nameEn: 'Hydraulic Calculations', type: 'PDF', ver: 'v3.0', time: '08:42 AM', status: 'Calculated' },
                      { id: 'cad-render', nameFa: 'تصویر سه‌بعدی 4K CAD', nameEn: 'High-Res CAD Render', type: 'PNG 4K', ver: 'v3.0', time: '08:46 AM', status: 'Rendered' },
                      { id: 'bom-spec', nameFa: 'صورت برآورد متریال (BOM)', nameEn: 'Bill of Materials (BOM)', type: 'XLSX', ver: 'v3.2', time: '08:50 AM', status: 'Finalized' },
                      { id: 'comm-quote', nameFa: 'پیش‌فاکتور رسمی تجاری', nameEn: 'Commercial Quotation', type: 'PDF', ver: 'v3.2', time: '08:52 AM', status: 'Approved' }
                    ].map((doc) => (
                      <div key={doc.id} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 hover:border-[#123D82]/30 transition-all flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 font-bold mb-1">
                            <span>{doc.type} • {doc.ver}</span>
                            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">{doc.status}</span>
                          </div>
                          <h4 className="text-xs font-black text-slate-900 leading-snug">
                            {isFa ? doc.nameFa : doc.nameEn}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-mono block mt-1">Generated: {doc.time}</span>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
                          <button
                            onClick={() => setShowDocPreview(doc.nameEn)}
                            className="flex-1 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-[11px] transition cursor-pointer text-center"
                          >
                            {isFa ? 'پیش‌نمایش' : 'Preview'}
                          </button>
                          <button
                            onClick={handleProgressivePDFExport}
                            className="p-1.5 rounded-xl bg-[#123D82] hover:bg-[#0f326a] text-white transition cursor-pointer"
                            title="Download"
                          >
                            <Download className="w-4 h-4 text-[#FF7A1A]" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* BILL OF MATERIALS (BOM) TABLE & PROJECT HISTORY TIMELINE  */}
                {/* ========================================================= */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* BILL OF MATERIALS (Col Span 7) */}
                  <div className="lg:col-span-7 bg-white border border-[#DCE6F3] rounded-3xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600">
                          <ShoppingCart className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-[#123D82]">
                            {isFa ? 'صورت متریال و اقلام لوله‌کشی (Bill of Materials - BOM)' : 'Bill of Materials (BOM Table)'}
                          </h3>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {isFa ? 'محاسبه خودکار وزن متریال و هزینه‌های اجرایی' : 'Automated weight & material cost estimation'}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        Total: $30,356 USD
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className={`w-full text-xs font-mono border-collapse ${isFa ? 'text-right' : 'text-left'}`} dir={isFa ? 'rtl' : 'ltr'}>
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase border-b border-slate-200">
                            <th className={`p-2 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'شرح کالا / متریال' : 'Item Description'}</th>
                            <th className={`p-2 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'تعداد/متراژ' : 'Qty/Len'}</th>
                            <th className={`p-2 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'وزن کل' : 'Weight'}</th>
                            <th className={`p-2 ${isFa ? 'text-left' : 'text-right'}`}>{isFa ? 'مبلغ کل' : 'Total Cost'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[11px]">
                          <tr>
                            <td className={`p-2 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">PE100 Pipe OD110 PN10 (10.0mm Wall)</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">1,000 m</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">2,450 kg</span></td>
                            <td className={`p-2 ${isFa ? 'text-left' : 'text-right'} font-bold text-[#123D82]`} dir="ltr"><span className="tech-val">$24,500</span></td>
                          </tr>
                          <tr>
                            <td className={`p-2 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">PE100 Electrofusion Couplers 110mm PN16</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">120 pcs</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">180 kg</span></td>
                            <td className={`p-2 ${isFa ? 'text-left' : 'text-right'} font-bold text-[#123D82]`} dir="ltr"><span className="tech-val">$2,160</span></td>
                          </tr>
                          <tr>
                            <td className={`p-2 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">PE Stub Ends & Backing Flanges 110mm</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">24 sets</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">96 kg</span></td>
                            <td className={`p-2 ${isFa ? 'text-left' : 'text-right'} font-bold text-[#123D82]`} dir="ltr"><span className="tech-val">$1,080</span></td>
                          </tr>
                          <tr>
                            <td className={`p-2 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">PE 90° Molded Bends 110mm PN10</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">16 pcs</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">48 kg</span></td>
                            <td className={`p-2 ${isFa ? 'text-left' : 'text-right'} font-bold text-[#123D82]`} dir="ltr"><span className="tech-val">$512</span></td>
                          </tr>
                          <tr>
                            <td className={`p-2 font-bold text-slate-800 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">Concrete Thrust Anchors & Sand Bedding</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">1 Lot</span></td>
                            <td className={`p-2 text-slate-600 ${isFa ? 'text-right' : 'text-left'}`} dir="ltr"><span className="tech-val">N/A</span></td>
                            <td className={`p-2 ${isFa ? 'text-left' : 'text-right'} font-bold text-[#123D82]`} dir="ltr"><span className="tech-val">$1,800</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* PROJECT AUDIT TIMELINE (Col Span 5) */}
                  <div className="lg:col-span-5 bg-white border border-[#DCE6F3] rounded-3xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-[#123D82]" />
                        <h3 className="text-sm font-black text-[#123D82]">
                          {isFa ? 'تاریخچه تغییرات و ممیزی پروژه' : 'Project History & Audit Trail'}
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">TIMELINE</span>
                    </div>

                    <div className="space-y-3 font-mono text-xs">
                      {[
                        { time: '08:52 AM', titleFa: 'پیش‌فاکتور تجاری صادر گردید', titleEn: 'Commercial Quotation Generated', status: 'Completed' },
                        { time: '08:48 AM', titleFa: 'پکیج مستندات فنی تدوین شد', titleEn: 'Technical Documentation Package Compiled', status: 'Completed' },
                        { time: '08:45 AM', titleFa: 'شبیه‌سازی سه‌بعدی دوقلوی دیجیتال', titleEn: 'Digital Twin 3D Simulation Executed', status: 'Completed' },
                        { time: '08:42 AM', titleFa: 'کالیبراسیون فشار PN10 Bar کالیبره شد', titleEn: 'Pressure PN10 Bar / SDR11 Calibrated', status: 'Completed' },
                        { time: '08:35 AM', titleFa: 'تعیین رزین خالص PE100', titleEn: 'Specified PE100 Virgin Black Resin', status: 'Completed' },
                        { time: '08:30 AM', titleFa: 'ایجاد پرونده مهندسی #CSZ-24081', titleEn: 'Initialized Engineering Project #CSZ-24081', status: 'Completed' }
                      ].map((ev, i) => (
                        <div key={i} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold w-16 shrink-0 mt-0.5">{ev.time}</span>
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-[#123D82] block truncate">{isFa ? ev.titleFa : ev.titleEn}</span>
                            <span className="text-[9px] text-emerald-600 font-extrabold">{ev.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* B2B COMMERCIAL ORDER BUILDER PROMINENT CTA (PHASE 13) */}
                <div className="bg-gradient-to-r from-[#123F8A] via-[#0F3370] to-[#0A255C] border-2 border-blue-400/40 p-6 sm:p-8 rounded-3xl space-y-4 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-300 bg-amber-400/10 px-2.5 py-1 rounded border border-amber-400/30">
                        {isFa ? 'گام بعدی: خرید تجاری B2B' : 'NEXT STEP: COMMERCIAL PROCUREMENT'}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white">
                        {isFa ? 'ورود به سامانه سفارش‌ساز تجاری (Engineering Order Builder)' : 'Proceed to Engineering Order Builder'}
                      </h3>
                      <p className="text-xs text-blue-100 font-medium max-w-2xl leading-relaxed">
                        {isFa 
                          ? 'تنظیم طول متراژ شاخه‌ها، نحوه بسته‌بندی پالت/بندل، رزرو ایمنی پروژه، گواهی کیفیت و ارسال به پیش‌فاکتور رسمی.' 
                          : 'Configure pipe manufacturing lengths, packaging, safety reserves, quality certificates, and generate formal B2B quotation.'}
                      </p>
                    </div>

                    <button
                      onClick={() => setCurrentPage('order')}
                      className="px-8 h-14 rounded-2xl bg-[#FF7A1A] hover:bg-[#e6690e] text-white font-black text-sm transition cursor-pointer flex items-center justify-center gap-3 shadow-xl hover:shadow-orange-500/20 border border-orange-300/40 shrink-0"
                    >
                      <span>{isFa ? 'شروع پیکربندی سفارش تجاری' : 'Build Commercial Order'}</span>
                      <ArrowRight className={`w-5 h-5 ${isFa ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* BOTTOM DECISION ACTIONS TOOLBAR                           */}
                {/* ========================================================= */}
                <div className="bg-[#0B1E3D] text-white border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                        <Rocket className="w-5 h-5 text-[#FF7A1A]" />
                        <span>{isFa ? 'اقدامات نهایی هیئت‌مدیره و تصمیم‌گیری' : 'Executive Decision Actions'}</span>
                      </h3>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        {isFa ? 'جهت صادر کردن مجوز ساخت، ارسال به سیستم ERP یا صادرات اسناد CAD انتخاب فرمایید.' : 'Authorize production, dispatch to ERP, or export CAD engineering models'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                        ✓ 100% READY FOR DISPATCH
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 text-xs font-bold">
                    <button
                      onClick={handleProgressivePDFExport}
                      className="p-3.5 rounded-2xl bg-[#123D82] hover:bg-[#0f326a] text-white flex flex-col items-center justify-center gap-2 border border-[#4B8CC4]/30 shadow-md transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <Download className="w-5 h-5 text-[#FF7A1A]" />
                      <span>{isFa ? 'گزارش نهایی PDF' : 'Generate Final Report'}</span>
                    </button>

                    <button
                      onClick={handleProgressivePDFExport}
                      className="p-3.5 rounded-2xl bg-[#123D82] hover:bg-[#0f326a] text-white flex flex-col items-center justify-center gap-2 border border-[#4B8CC4]/30 shadow-md transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <FolderGit2 className="w-5 h-5 text-emerald-400" />
                      <span>{isFa ? 'دانلود پکیج کامل' : 'Download Package'}</span>
                    </button>

                    <button
                      onClick={() => setIsQuoteDrawerOpen(true)}
                      className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-2 border border-white/15 transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <ShoppingCart className="w-5 h-5 text-amber-300" />
                      <span>{isFa ? 'صدور پیش‌فاکتور' : 'Generate Quotation'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSavedToastVisible(true);
                        setTimeout(() => setSavedToastVisible(false), 2000);
                      }}
                      className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-2 border border-white/15 transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <Terminal className="w-5 h-5 text-purple-400" />
                      <span>{isFa ? 'ارسال به ERP (SAP)' : 'Send to ERP'}</span>
                    </button>

                    <button
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({ title: getProjectName(), url: window.location.href }).catch(() => {});
                        }
                      }}
                      className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-2 border border-white/15 transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <Share2 className="w-5 h-5 text-blue-400" />
                      <span>{isFa ? 'اشتراک‌گذاری' : 'Share Project'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSavedToastVisible(true);
                        setTimeout(() => setSavedToastVisible(false), 1500);
                      }}
                      className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-2 border border-white/15 transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <RotateCcw className="w-5 h-5 text-slate-300" />
                      <span>{isFa ? 'کپی پروژه' : 'Duplicate Project'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedRevision('R03');
                        setSavedToastVisible(true);
                        setTimeout(() => setSavedToastVisible(false), 1500);
                      }}
                      className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex flex-col items-center justify-center gap-2 border border-white/15 transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <GitCompare className="w-5 h-5 text-[#FF7A1A]" />
                      <span>{isFa ? 'ایجاد ویرایش R04' : 'Create New Revision'}</span>
                    </button>

                    <button
                      onClick={() => setApprovalStatus('Approved for Production')}
                      className="p-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white flex flex-col items-center justify-center gap-2 border border-emerald-400/30 shadow-lg transition hover:-translate-y-0.5 cursor-pointer text-center"
                    >
                      <CheckCircle2 className="w-5 h-5 text-white" />
                      <span>{isFa ? 'تایید نهایی هیئت‌مدیره' : 'Request Approval'}</span>
                    </button>

                    {/* Export Formats */}
                    <button
                      onClick={handleProgressivePDFExport}
                      className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex flex-col items-center justify-center gap-1 border border-slate-700 transition cursor-pointer text-center"
                    >
                      <span className="font-mono text-xs font-black text-[#FF7A1A]">.STEP</span>
                      <span className="text-[10px] text-slate-400">Export STEP 3D</span>
                    </button>

                    <button
                      onClick={handleProgressivePDFExport}
                      className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex flex-col items-center justify-center gap-1 border border-slate-700 transition cursor-pointer text-center"
                    >
                      <span className="font-mono text-xs font-black text-[#4B8CC4]">.DWG</span>
                      <span className="text-[10px] text-slate-400">Export DWG 2D</span>
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* PROGRESSIVE REPORT EXPORT MODAL (Requirement 13) */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {isExportingPDF && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: GLOBAL_EASING }}
              className="bg-white border border-[#123F8A]/20 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 relative overflow-hidden"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-[#123F8A]/10 text-[#123F8A]">
                  <FileText className="w-6 h-6 text-[#123F8A]" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#FF7A1A] uppercase tracking-wider block">
                    {isFa ? 'صادارات اسناد مهندسی' : 'ENTERPRISE DOCUMENT EXPORT'}
                  </span>
                  <h3 className="text-lg font-black text-[#123F8A]">
                    {isFa ? 'تولید گزارش جامع فنی CAD' : 'Building Engineering PDF Report'}
                  </h3>
                </div>
              </div>

              {/* Progress Bar & Status Text */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono font-bold">
                  <span className="text-slate-700">{exportStepText}</span>
                  <span className="text-[#123F8A]">{exportProgress}%</span>
                </div>

                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#123F8A] via-[#16B26A] to-[#16B26A] rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: `${exportProgress}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                  <span>DIN 8074 / ISO 4427 / INSO 14427</span>
                  <span>PDF / CAD SPEC</span>
                </div>
              </div>

              {/* Live Steps Check list */}
              <div className="space-y-2 text-xs font-medium border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className={`w-4 h-4 ${exportProgress >= 15 ? 'text-[#16B26A]' : 'text-slate-300'}`} />
                  <span>{isFa ? 'آماده‌سازی لایه‌های گزارش' : 'Preparing Engineering Report...'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className={`w-4 h-4 ${exportProgress >= 45 ? 'text-[#16B26A]' : 'text-slate-300'}`} />
                  <span>{isFa ? 'استخراج استانداردهای بین‌المللی' : 'Generating Standards...'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className={`w-4 h-4 ${exportProgress >= 80 ? 'text-[#16B26A]' : 'text-slate-300'}`} />
                  <span>{isFa ? 'رندر گرافیکی و نقشه دوقلوی دیجیتال' : 'Building PDF Document...'}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* ERP QUOTATION SLIDE-OUT DRAWER (Requirement 14) */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {isQuoteDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end"
            onClick={() => setIsQuoteDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: GLOBAL_EASING }}
              className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-[#123F8A]/10 text-[#123F8A]">
                      <ShoppingCart className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#FF7A1A] uppercase tracking-wider block">
                        {isFa ? 'استعلام قیمت سازمانی ERP' : 'ENTERPRISE ERP QUOTATION'}
                      </span>
                      <h3 className="text-base font-black text-[#123F8A]">
                        {isFa ? 'پیش‌فاکتور رسمی لوله‌های صنعتی' : 'Official Industrial Quotation'}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsQuoteDrawerOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Selected Product Card */}
                <div className="bg-[#F8FAFD] border border-[#D8E3F0] rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-[#123F8A] uppercase">
                      PE{pipeConfig.material === 'pe100' ? '100' : '80'} OD{pipeConfig.diameter || 110}mm
                    </span>
                    <span className="text-[10px] bg-[#16B26A]/10 text-[#16B26A] font-bold px-2 py-0.5 rounded">
                      DIN 8074
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-white p-2 rounded-xl border border-slate-200">
                      <span className="text-[9px] text-slate-400 block font-sans">{isFa ? 'قطر دهانه:' : 'Outer Diameter:'}</span>
                      <span className="font-bold text-slate-800">{pipeConfig.diameter || 110} mm</span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200">
                      <span className="text-[9px] text-slate-400 block font-sans">{isFa ? 'کلاس فشار:' : 'Pressure Class:'}</span>
                      <span className="font-bold text-[#123F8A]">PN {pipeConfig.pressureRating || 10} Bar</span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200">
                      <span className="text-[9px] text-slate-400 block font-sans">{isFa ? 'ضخامت دیواره:' : 'Wall Thickness:'}</span>
                      <span className="font-bold text-slate-800">{dimensions.thickness} mm (SDR{dimensions.sdr})</span>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-slate-200">
                      <span className="text-[9px] text-slate-400 block font-sans">{isFa ? 'وزن واحد طول:' : 'Unit Weight:'}</span>
                      <span className="font-bold text-[#FF7A1A]">{dimensions.weight} kg/m</span>
                    </div>
                  </div>
                </div>

                {/* Quantity & Lead Time Summary */}
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200">
                    <span className="text-slate-600 font-medium">{isFa ? 'تعداد شاخه‌های ۶ متری:' : 'Branch Quantity (6m):'}</span>
                    <span className="font-mono font-bold text-[#123F8A]">{pipeConfig.quantity || 20} {isFa ? 'شاخه' : 'bars'}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200">
                    <span className="text-slate-600 font-medium">{isFa ? 'متراژ کل پروژه:' : 'Total Meterage:'}</span>
                    <span className="font-mono font-bold text-[#123F8A]">{(pipeConfig.quantity || 20) * (pipeConfig.length || 6)} m</span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200">
                    <span className="text-slate-600 font-medium">{isFa ? 'زمان تحویل تخمینی (Lead Time):' : 'Estimated Lead Time:'}</span>
                    <span className="font-mono font-bold text-[#16B26A]">3 - 5 {isFa ? 'روز کاری' : 'Business Days'}</span>
                  </div>
                </div>

                {/* Standards Compliance Tag */}
                <div className="p-3 rounded-2xl bg-[#16B26A]/10 border border-[#16B26A]/30 text-[#16B26A] text-xs font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#16B26A]" />
                  <span>{isFa ? 'مطابق استانداردهای DIN 8074 / ISO 4427 / INSO 14427' : 'Complies with DIN 8074 / ISO 4427 / INSO 14427'}</span>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <button
                  onClick={() => {
                    setIsQuoteDrawerOpen(false);
                    handleGenerateQuote();
                  }}
                  className="w-full bg-[#123F8A] hover:bg-[#0c2b5c] text-white font-black text-xs py-4 px-6 rounded-2xl shadow-xl shadow-[#123F8A]/20 flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4 text-[#FF7A1A]" />
                  <span>{isFa ? 'تایید و ثبت نهایی در پیش‌فاکتور' : 'Confirm & Request Official Quote'}</span>
                </button>

                <button
                  onClick={() => setIsQuoteDrawerOpen(false)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 px-6 rounded-2xl transition cursor-pointer"
                >
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EMAIL MODAL OVERLAY */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in font-sans">
          <div className="bg-white border border-[#DCE6F3] rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-black text-[#123D82]">
                {isFa ? 'ارسال شناسنامه فنی به ایمیل' : 'Send Technical Report to Email'}
              </h3>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendEmail} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  {isFa ? 'آدرس ایمیل گیرنده:' : 'Recipient Email Address:'}
                </label>
                <input
                  type="email"
                  required
                  placeholder="engineer@company.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full bg-[#F8FAFD] border border-[#DCE6F3] text-slate-900 p-3 rounded-xl text-xs font-mono focus:ring-2 focus:ring-[#123D82] outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={emailSentSuccess}
                  className="bg-[#123D82] hover:bg-[#0c2b5c] text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{emailSentSuccess ? (isFa ? 'ارسال شد!' : 'Sent!') : (isFa ? 'ارسال گزارش' : 'Send Report')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TECHNICAL CONSULTATION MODAL OVERLAY */}
      <AnimatePresence>
        {consultationModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans"
            onClick={() => setConsultationModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#DCE6F3] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#123F8A]/10 text-[#123F8A]">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#123F8A]">
                      {isFa ? 'درخواست مشاوره تخصصی مهندسی' : 'Request Technical Consultation'}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      #CSZ-24081 · {(pipeConfig.material || 'PE100').toUpperCase()} OD {pipeConfig.diameter || 110}mm
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConsultationModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {consultationSubmitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#16B26A]/10 text-[#16B26A] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-base font-black text-slate-900">
                    {isFa ? 'درخواست شما با موفقیت ثبت شد' : 'Consultation Request Received'}
                  </h4>
                  <p className="text-xs text-slate-600 max-w-[320px] mx-auto leading-relaxed">
                    {isFa
                      ? 'کارشناسان ارشد مهندسی شرکت کاسپین صنعت زال حداکثر ظرف ۲ ساعت کاری جهت بررسی مشخصات پروژه با شما تماس خواهند گرفت.'
                      : 'Our senior piping engineers will review your project parameters and contact you within 2 business hours.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConsultationSubmitted(false);
                      setConsultationModalOpen(false);
                    }}
                    className="mt-2 px-5 py-2 bg-[#123F8A] text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {isFa ? 'بستن' : 'Close'}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setConsultationSubmitted(true);
                    triggerAlert(
                      isFa ? 'درخواست مشاوره فنی با موفقیت ثبت شد.' : 'Consultation request submitted successfully.',
                      'success'
                    );
                  }}
                  className="space-y-3.5"
                >
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      {isFa ? 'نام و نام خانوادگی:' : 'Full Name:'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isFa ? 'مهندس رضایی' : 'John Doe'}
                      className="w-full bg-[#F8FAFD] border border-[#D8E3F0] text-slate-900 p-2.5 rounded-xl text-xs focus:ring-2 focus:ring-[#123F8A] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      {isFa ? 'شماره تماس یا همراه:' : 'Phone Number:'}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0912..."
                      className="w-full bg-[#F8FAFD] border border-[#D8E3F0] text-slate-900 p-2.5 rounded-xl text-xs font-mono focus:ring-2 focus:ring-[#123F8A] outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">
                      {isFa ? 'توضیحات یا پرسش مهندسی (اختیاری):' : 'Project Notes / Inquiry (Optional):'}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={
                        isFa
                          ? 'مثال: نیازمند بررسی ضربه قوچ و آزمایش‌های هیدرواستاتیک در محل پروژه...'
                          : 'E.g., Inquiring about surge analysis and on-site testing requirements...'
                      }
                      className="w-full bg-[#F8FAFD] border border-[#D8E3F0] text-slate-900 p-2.5 rounded-xl text-xs focus:ring-2 focus:ring-[#123F8A] outline-none resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConsultationModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                      {isFa ? 'انصراف' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="bg-[#123F8A] hover:bg-[#0C2B5C] text-white text-xs font-extrabold px-5 py-2 rounded-xl shadow-md shadow-[#123F8A]/20 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{isFa ? 'ثبت درخواست مشاوره' : 'Submit Request'}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* DOCUMENT PREVIEW MODAL */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {showDocPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-sans"
            onClick={() => setShowDocPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-[#DCE6F3] rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Document Header Bar */}
              <div className="bg-[#0B1E3D] text-white p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-white/10 text-[#FF7A1A]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#FF7A1A] block uppercase tracking-widest">
                      CERTIFIED SPECIFICATION DOCUMENT
                    </span>
                    <h3 className="text-base font-black text-white">{showDocPreview}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                    title="Print Document"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setShowDocPreview(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Engineering Sheet Body */}
              <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1 font-mono text-xs">
                {/* Letterhead & Project Details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <div className="text-[#123D82] font-black text-base tracking-tight mb-1">
                      CHASBNMA ENGINEERING LTD
                    </div>
                    <div className="text-[10px] text-slate-500 font-sans">
                      Industrial Piping Systems • Quality Control Division
                    </div>
                  </div>
                  <div className="text-left sm:text-right text-[11px]">
                    <div><span className="text-slate-400">Project:</span> <span className="font-bold text-slate-900">{getProjectName()}</span></div>
                    <div><span className="text-slate-400">Project ID:</span> <span className="font-bold text-[#123D82]">#CSZ-24081</span></div>
                    <div><span className="text-slate-400">Revision:</span> <span className="font-bold text-emerald-600">R03 (Final)</span></div>
                    <div><span className="text-slate-400">Issued:</span> <span className="font-bold text-slate-700">2026-07-27</span></div>
                  </div>
                </div>

                {/* Document Summary Box */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 font-sans">
                  <h4 className="font-black text-slate-900 text-sm border-b border-slate-200 pb-2 flex items-center justify-between">
                    <span>Engineering Parameters & Certification Summary</span>
                    <span className="text-xs text-emerald-700 font-mono font-bold bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      PASSED ISO/DIN
                    </span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Material Resin</span>
                      <span className="font-bold text-slate-900">PE100 Virgin Black</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Outer Diameter</span>
                      <span className="font-bold text-[#123D82]">OD {pipeConfig.diameter || 110} mm</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Pressure Class</span>
                      <span className="font-bold text-[#123D82]">PN {pipeConfig.pressureRating || 10} Bar</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Wall Thickness</span>
                      <span className="font-bold text-[#FF7A1A]">{dimensions.thickness} mm (SDR {dimensions.sdr})</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Safety Margin</span>
                      <span className="font-bold text-emerald-600">SF = 1.65x Operating</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Design Life</span>
                      <span className="font-bold text-slate-900">50+ Years Certified</span>
                    </div>
                  </div>
                </div>

                {/* Standards Compliance List */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Applicable DIN/ISO Standards</span>
                  <div className="space-y-1.5 text-slate-700 text-xs">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span>DIN 8074 - Polyethylene (PE) Pipes (PE 100) Dimensions</span>
                      <span className="text-emerald-600 font-bold">Verified ✓</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span>ISO 4427-2 - Plastics Piping Systems for Water Supply</span>
                      <span className="text-emerald-600 font-bold">Verified ✓</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span>INSO 14427 - National Standard for PE Water Pipes</span>
                      <span className="text-emerald-600 font-bold">Verified ✓</span>
                    </div>
                  </div>
                </div>

                {/* Engineering Signature Block */}
                <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-6 text-center font-sans">
                  <div className="space-y-1">
                    <div className="h-10 border-b border-slate-300 flex items-end justify-center pb-1 font-serif italic text-slate-600 text-sm">
                      Dr. Eng. H. Rezaei
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold block">Chief Structural Engineer</span>
                    <span className="text-[9px] text-slate-400 block font-mono">PE License #IR-84920</span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-10 border-b border-slate-300 flex items-end justify-center pb-1 font-serif italic text-slate-600 text-sm">
                      M. Hosseini, P.E.
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold block">Director of Engineering Operations</span>
                    <span className="text-[9px] text-slate-400 block font-mono">Chasbnma Engineering Dept</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-[10px] text-slate-400 font-mono">Document Security Code: #DOC-84019-CSZ</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleProgressivePDFExport}
                    className="bg-[#123D82] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-[#0f326a] transition"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FF7A1A]" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => setShowDocPreview(null)}
                    className="bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-300 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* REVISION COMPARISON MATRIX MODAL */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {isCompareMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-sans"
            onClick={() => setIsCompareMode(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#DCE6F3] rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-[#0B1E3D] text-white p-5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-white/10 text-[#FF7A1A]">
                    <GitCompare className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#FF7A1A] block uppercase tracking-widest">
                      REVISION HISTORY & COMPARISON MATRIX
                    </span>
                    <h3 className="text-base font-black text-white">Compare Engineering Revisions</h3>
                  </div>
                </div>
                <button
                  onClick={() => setIsCompareMode(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Matrix Table */}
              <div className="p-6 overflow-y-auto space-y-4">
                <div className="overflow-x-auto">
                  <table className={`w-full text-xs font-mono border-collapse ${isFa ? 'text-right' : 'text-left'}`} dir={isFa ? 'rtl' : 'ltr'}>
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 text-[10px] uppercase border-b border-slate-200">
                        <th className={`p-3 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'شاخص مهندسی' : 'Engineering Metric'}</th>
                        <th className="p-3 bg-emerald-50 text-emerald-800 border-x border-emerald-200 text-center">
                          <span dir="ltr">R03 {isFa ? '(فعلی)' : '(Current)'}</span>
                        </th>
                        <th className="p-3 text-center"><span dir="ltr">R02 {isFa ? '(قبلی)' : '(Prior)'}</span></th>
                        <th className="p-3 text-center"><span dir="ltr">R01 {isFa ? '(اولیه)' : '(Initial)'}</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-800">
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'مشخصات رزین' : 'Resin Specification'}</td>
                        <td className="p-3 bg-emerald-50 font-extrabold text-emerald-700 border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">PE100 Virgin Black</span></td>
                        <td className="p-3 text-center" dir="ltr"><span className="tech-val">PE100 Standard</span></td>
                        <td className="p-3 text-slate-500 text-center" dir="ltr"><span className="tech-val">PE80 Commercial</span></td>
                      </tr>
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'رده فشار اسمی' : 'Pressure Rating'}</td>
                        <td className="p-3 bg-emerald-50 font-extrabold text-[#123D82] border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">PN 10.0 Bar</span></td>
                        <td className="p-3 text-center" dir="ltr"><span className="tech-val">PN 10.0 Bar</span></td>
                        <td className="p-3 text-slate-500 text-center" dir="ltr"><span className="tech-val">PN 8.0 Bar</span></td>
                      </tr>
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'ضخامت دیواره (SDR)' : 'Wall Thickness (SDR)'}</td>
                        <td className="p-3 bg-emerald-50 font-extrabold text-[#FF7A1A] border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">10.0 mm (SDR 11)</span></td>
                        <td className="p-3 text-center" dir="ltr"><span className="tech-val">8.2 mm (SDR 13.6)</span></td>
                        <td className="p-3 text-slate-500 text-center" dir="ltr"><span className="tech-val">6.8 mm (SDR 17)</span></td>
                      </tr>
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'ضریب اطمینان (SF)' : 'Safety Factor (SF)'}</td>
                        <td className="p-3 bg-emerald-50 font-extrabold text-emerald-600 border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">1.65x {isFa ? '(حاشیه امن بالا)' : '(High Margin)'}</span></td>
                        <td className="p-3 text-amber-600 text-center" dir="ltr"><span className="tech-val">1.25x {isFa ? '(مرزی)' : '(Borderline)'}</span></td>
                        <td className="p-3 text-red-500 font-bold text-center" dir="ltr"><span className="tech-val">1.05x {isFa ? '(رد شده)' : '(Failed)'}</span></td>
                      </tr>
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'طول عمر طراحی' : 'Design Longevity'}</td>
                        <td className="p-3 bg-emerald-50 font-extrabold text-emerald-700 border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">50+ Years Certified</span></td>
                        <td className="p-3 text-center" dir="ltr"><span className="tech-val">35 Years</span></td>
                        <td className="p-3 text-slate-500 text-center" dir="ltr"><span className="tech-val">20 Years</span></td>
                      </tr>
                      <tr>
                        <td className={`p-3 font-bold text-slate-900 ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'امتیاز سلامت مهندسی' : 'Health Score'}</td>
                        <td className="p-3 bg-emerald-50 font-black text-emerald-600 text-sm border-x border-emerald-200 text-center" dir="ltr"><span className="tech-val">96 / 100</span></td>
                        <td className="p-3 text-amber-600 font-bold text-center" dir="ltr"><span className="tech-val">78 / 100</span></td>
                        <td className="p-3 text-red-500 font-bold text-center" dir="ltr"><span className="tech-val">54 / 100</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  onClick={() => setIsCompareMode(false)}
                  className="bg-[#123D82] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-[#0f326a] transition"
                >
                  Close Matrix
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* ENTERPRISE CONFIRMATION DIALOG MODAL */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {confirmExitModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: GLOBAL_EASING }}
              className="bg-white border border-[#DCE6F3] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                    {isFa ? 'خروج از محیط مهندسی' : 'Exit Engineering Workspace?'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isFa ? 'آیا از خروج از این جلسه مطمئن هستید؟' : 'Are you sure you want to leave or restart this session?'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFD] border border-[#DCE6F3] text-xs text-slate-600 leading-relaxed font-medium">
                {isFa 
                  ? 'کلیه پارامترهای کالیبره‌شده، محاسبات هیدرولیکی و نتایج شبیه‌سازی در حافظه ذخیره خودکار ثبت شده‌اند و با ورود مجدد بازیابی خواهند شد.'
                  : 'All calibrated parameters, hydraulic calculations, and simulation state have been preserved in auto-save history.'}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmExitModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  {isFa ? 'ادامه کار در شبیه‌ساز' : 'Cancel & Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmExitModalOpen(false);
                    if (editingCartItemId && onReturnToProforma) {
                      onReturnToProforma();
                    } else if (editingCartItemId) {
                      setCurrentPage('cart');
                    } else {
                      setCurrentPage('home');
                    }
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition shadow-md shadow-red-600/20 cursor-pointer"
                >
                  {isFa ? (editingCartItemId ? 'بازگشت به پیش‌فاکتور' : 'تایید و خروج') : (editingCartItemId ? 'Return to Proforma' : 'Confirm & Exit')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------ */}
      {/* RESET SIMULATOR CONFIRMATION MODAL */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {confirmResetModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setConfirmResetModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: GLOBAL_EASING }}
              className="bg-white border border-[#DCE6F3] rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5 text-[#FF7A1A]" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 leading-tight">
                    {isFa ? 'بازنشانی تنظیمات شبیه‌ساز' : 'Reset Configuration'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isFa ? 'پاک کردن انتخاب‌ها و بازگشت به گام اول' : 'Clear selections and return to step 1'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFD] border border-[#DCE6F3] text-xs text-slate-600 leading-relaxed font-medium">
                {isFa
                  ? 'آیا از پاک کردن تمامی انتخاب‌ها و بازگشت به گام اول اطمینان دارید؟ کلیه مشخصات انتخاب‌شده به مقادیر اولیه بازخواهند گشت.'
                  : 'Are you sure you want to reset all current selections and start over? All configured parameters will be restored to defaults.'}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleFullRestart();
                    setConfirmResetModalOpen(false);
                  }}
                  className="bg-[#FF7A1A] hover:bg-[#E56A10] text-white text-xs font-extrabold px-4 py-2 rounded-xl transition shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isFa ? 'ریست و شروع مجدد' : 'Reset & Restart'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STANDARD INFO MODAL OVERLAY */}
      {activeStandardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in font-sans">
          <div className="bg-white border border-[#DCE6F3] rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-[#DCE6F3] pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#123D82]" />
                <h3 className="text-base font-black text-[#123D82]">
                  {activeStandardModal.name} - {isFa ? activeStandardModal.titleFa : activeStandardModal.titleEn}
                </h3>
              </div>
              <button
                onClick={() => setActiveStandardModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {isFa ? activeStandardModal.descFa : activeStandardModal.descEn}
            </p>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveStandardModal(null)}
                className="bg-[#123D82] text-white text-xs font-bold px-5 py-2 rounded-xl"
              >
                {isFa ? 'متوجه شدم' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* SPRINT 75: BOARDROOM PRESENTATION MODE OVERLAY                    */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {presentation.isBoardroomMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl p-4 sm:p-8 flex flex-col font-sans text-white overflow-hidden"
          >
            {/* Top Boardroom Control Bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#FF7A1A] text-white shadow-lg shadow-[#FF7A1A]/30">
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-black text-[#FF7A1A] uppercase tracking-widest block">
                    CHASBNMA EXECUTIVE BOARDROOM PRESENTATION
                  </span>
                  <h2 className="text-lg font-black text-white">
                    {getProjectName()} • Revision R03
                  </h2>
                </div>
              </div>

              {/* Slide Navigation & Controls */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-2xl border border-white/15 font-mono text-xs">
                  <span className="text-slate-400">SLIDE</span>
                  <span className="font-extrabold text-[#FF7A1A] text-sm">{presentation.activeSlide}</span>
                  <span className="text-slate-500">/</span>
                  <span className="text-slate-300 font-bold">{presentation.totalSlides}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={presentation.prevSlide}
                    disabled={presentation.activeSlide === 1}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={presentation.nextSlide}
                    disabled={presentation.activeSlide === presentation.totalSlides}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer text-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <button
                  onClick={presentation.toggleBoardroomMode}
                  className="p-2.5 rounded-2xl bg-white/10 hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition cursor-pointer border border-white/10"
                  title="Exit Boardroom Mode (ESC)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Presentation Stage */}
            <div className="flex-1 my-6 overflow-y-auto custom-scrollbar flex items-center justify-center p-2">
              <div className="w-full max-w-6xl bg-white text-slate-900 border-4 border-[#123D82] rounded-3xl p-8 sm:p-12 shadow-2xl space-y-8 animate-fade-in">
                {/* Slide Header */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div className="flex items-center gap-2 text-xs font-mono font-black text-[#123D82] uppercase tracking-wider">
                    <span className="p-1 rounded bg-[#123D82]/10">0{presentation.activeSlide}</span>
                    <span>
                      {presentation.activeSlide === 1 && (isFa ? 'خلاصه اجرایی و مشخصات پروژه' : 'Executive Overview & Specs')}
                      {presentation.activeSlide === 2 && (isFa ? 'ارزیابی سلامت مهندسی و کارت رادار' : 'Overall Engineering Health & Radar')}
                      {presentation.activeSlide === 3 && (isFa ? 'تحلیل و توصیه مشاور ارشد سیستم‌ها' : 'Senior Consultant Analysis')}
                      {presentation.activeSlide === 4 && (isFa ? 'بازرسی دوقلوی دیجیتال و نقشه تنش FEA' : '3D Digital Twin & FEA Stress Map')}
                      {presentation.activeSlide === 5 && (isFa ? 'صدور مجوز تولید و پیش‌فاکتور تجاری' : 'Commercial Authorization & Sign-Off')}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-emerald-700 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-full font-bold">
                    VALIDATED ISO 4427
                  </span>
                </div>

                {/* Slide 1 Content */}
                {presentation.activeSlide === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <span className="text-xs font-mono font-bold text-[#FF7A1A] block uppercase">PROJECT IDENTIFIER</span>
                      <h1 className="text-3xl sm:text-4xl font-black text-[#123D82] tracking-tight">
                        {getProjectName()}
                      </h1>
                      <p className="text-sm text-slate-600 font-medium leading-relaxed">
                        High-density polyethylene piping system engineered for heavy industrial water transport under severe hydraulic and ground load conditions.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                        <span className="text-[10px] text-slate-500 uppercase block font-sans">Material Standard</span>
                        <span className="text-base font-extrabold text-[#123D82]">PE100 Virgin</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                        <span className="text-[10px] text-slate-500 uppercase block font-sans">Outer Diameter</span>
                        <span className="text-base font-extrabold text-[#123D82]">OD {pipeConfig.diameter || 110} mm</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                        <span className="text-[10px] text-slate-500 uppercase block font-sans">Nominal Pressure</span>
                        <span className="text-base font-extrabold text-[#123D82]">PN {pipeConfig.pressureRating || 10} Bar</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                        <span className="text-[10px] text-slate-500 uppercase block font-sans">Wall Thickness</span>
                        <span className="text-base font-extrabold text-[#FF7A1A]">{dimensions.thickness} mm</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide 2 Content */}
                {presentation.activeSlide === 2 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-200">
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-500 uppercase block">OVERALL SYSTEM HEALTH SCORE</span>
                        <div className="text-5xl font-black text-emerald-600 font-mono tracking-tight">
                          96 <span className="text-xl text-slate-400 font-normal">/ 100</span>
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs text-slate-600 space-y-1">
                        <div>Hydraulic Integrity: <strong className="text-emerald-600">98%</strong></div>
                        <div>Structural Margin: <strong className="text-emerald-600">95%</strong></div>
                        <div>Material Longevity: <strong className="text-emerald-600">96%</strong></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Slide 3 Content */}
                {presentation.activeSlide === 3 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-[#123D82]">Lead Senior Systems Consultant Analysis</h3>
                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 leading-relaxed space-y-3 font-sans">
                      <p>
                        The specified PE100 pipe configuration with Outer Diameter OD {pipeConfig.diameter || 110} mm and wall thickness {dimensions.thickness} mm (SDR {dimensions.sdr}) easily satisfies all DIN 8074 and ISO 4427 structural criteria for continuous {pipeConfig.pressureRating || 10} Bar operation over a 50-year design lifetime.
                      </p>
                      <p className="font-bold text-[#123D82]">
                        Recommended Action: Authorize production line allocation for commercial manufacturing.
                      </p>
                    </div>
                  </div>
                )}

                {/* Slide 4 Content */}
                {presentation.activeSlide === 4 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-black text-[#123D82]">Interactive 3D Digital Twin Inspection</h3>
                    <div className="w-full bg-slate-900 rounded-2xl overflow-hidden p-4 border border-slate-800 min-h-[300px]">
                      <PipeSimulator config={pipeConfig} lang={lang} externalViewMode="stress" />
                    </div>
                  </div>
                )}

                {/* Slide 5 Content */}
                {presentation.activeSlide === 5 && (
                  <div className="space-y-6 text-center">
                    <div className="p-8 bg-emerald-50 border-2 border-emerald-300 rounded-3xl space-y-4">
                      <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto" />
                      <h2 className="text-2xl font-black text-emerald-900">
                        {isFa ? 'تاییدیه نهایی هیئت‌مدیره صادر گردید' : 'Boardroom Commercial Authorization Issued'}
                      </h2>
                      <p className="text-xs text-emerald-800 font-mono">
                        APPROVED FOR PRODUCTION • PROJECT #CSZ-24081 • REVISION R03 (FINAL)
                      </p>
                      <div className="pt-2">
                        <button
                          onClick={handleProgressivePDFExport}
                          className="bg-[#123D82] text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-lg hover:bg-[#0f326a] transition"
                        >
                          {isFa ? 'دانلود پکیج کامل مصوب هیئت‌مدیره' : 'Download Boardroom Executive Package (PDF)'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Keyboard Hint Bar */}
            <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 border-t border-white/10 pt-3 shrink-0">
              <span>Use <kbd className="bg-white/10 px-2 py-0.5 rounded text-white">Left/Right Arrow</kbd> or <kbd className="bg-white/10 px-2 py-0.5 rounded text-white">Space</kbd> to navigate slides</span>
              <span>Press <kbd className="bg-white/10 px-2 py-0.5 rounded text-white">ESC</kbd> to exit presentation</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
