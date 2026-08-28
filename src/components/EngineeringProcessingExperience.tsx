import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { PipeConfig, Language } from '../types';

interface EngineeringProcessingExperienceProps {
  pipeConfig: PipeConfig;
  lang: Language;
  progress: number; // 0 to 100 internal sequencer
}

export default function EngineeringProcessingExperience({
  pipeConfig,
  lang,
  progress
}: EngineeringProcessingExperienceProps) {
  const isFa = lang === 'fa';

  // Map progress (0 -> 100) into 4 Phase 26 Digital Twin Initialization Messages:
  // 0 - 25%:   Preparing geometry…
  // 25 - 50%:  Applying material…
  // 50 - 75%:  Creating Digital Twin…
  // 75 - 100%: Almost ready…
  const currentStage =
    progress < 25 ? 1 :
    progress < 50 ? 2 :
    progress < 75 ? 3 : 4;

  const isCompleted = progress >= 100;

  // Status rotation text (fade transition only, no typewriter, no percentages)
  const statusSentencesEn: Record<number, string> = {
    1: 'Preparing geometry…',
    2: 'Applying material…',
    3: 'Creating Digital Twin…',
    4: 'Almost ready…'
  };

  const statusSentencesFa: Record<number, string> = {
    1: 'آماده‌سازی هندسه…',
    2: 'اعمال متریال…',
    3: 'ایجاد دوقلوی دیجیتال…',
    4: 'تقریباً آماده…'
  };

  const activeStatusText = isFa
    ? (isCompleted ? 'دوقلوی دیجیتال آماده است' : statusSentencesFa[currentStage])
    : (isCompleted ? 'Digital Twin Ready' : statusSentencesEn[currentStage]);

  // Material surface color and reflection type
  const getMaterialStyle = () => {
    const matLower = pipeConfig.material?.toLowerCase() || '';
    if (matLower.includes('pe80')) {
      return { color: '#334155', sweepClass: 'bg-white/10 opacity-30 blur-md', label: 'PE80' };
    } else if (matLower.includes('upvc') || matLower.includes('pvc')) {
      return { color: '#64748B', sweepClass: 'bg-white/20 opacity-50 blur-sm', label: 'UPVC' };
    } else if (matLower.includes('steel') || matLower.includes('metal')) {
      return { color: '#475569', sweepClass: 'bg-white/40 opacity-70 blur-none', label: 'SRPE' };
    } else {
      return { color: '#0F172A', sweepClass: 'bg-[#39A8FF]/20 opacity-40 blur-md', label: 'PE100' };
    }
  };

  // Fluid color
  const getFluidColor = () => {
    const appLower = (pipeConfig.application || '').toLowerCase();
    if (appLower.includes('gas') || appLower.includes('گاز')) {
      return '#F8FAFC'; // Soft white
    } else if (appLower.includes('chemical') || appLower.includes('شیمیایی') || appLower.includes('acid')) {
      return '#F59E0B'; // Amber
    } else if (appLower.includes('waste') || appLower.includes('sewage') || appLower.includes('فاضلاب')) {
      return '#475569'; // Dark grey
    } else {
      return '#39A8FF'; // Soft blue (Water / default)
    }
  };

  const matStyle = getMaterialStyle();
  const fluidColor = getFluidColor();

  // Calculations
  const extrusionWidth = Math.min(100, Math.max(0, (progress / 25) * 100));
  const fluidWidth = Math.min(100, Math.max(0, ((progress - 50) / 25) * 100));

  // Apple-level Motion Easing: cubic-bezier(0.16, 1, 0.3, 1)
  const premiumEase = [0.16, 1, 0.3, 1];

  return (
    <div className="flex flex-col items-center justify-center gap-6 sm:gap-8 select-none" dir={isFa ? 'rtl' : 'ltr'}>
      {/* ==================================================================== */}
      {/* STEP 4: FLOATING STATUS CHIP (APPLE VISION OS / LINEAR STYLE)        */}
      {/* Height: 40px, Pill shape, rgba(18,28,38,0.72), backdrop-blur 20px   */}
      {/* ==================================================================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -10 }}
        transition={{ duration: 0.25, ease: premiumEase }}
        className="h-[40px] bg-[#121C26]/72 backdrop-blur-[20px] rounded-full px-5 py-2 flex items-center gap-3 shadow-lg shadow-black/20 border-0 pointer-events-auto cursor-progress"
      >
        {/* Animated Moving Pulse Icon */}
        <div className="relative flex items-center justify-center shrink-0">
          {!isCompleted ? (
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39A8FF] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#39A8FF]"></span>
            </span>
          ) : (
            <span className="flex h-3 w-3 items-center justify-center rounded-full bg-[#39C977]">
              <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
            </span>
          )}
        </div>

        {/* Rotating Single Sentence (Fade Transition Only) */}
        <AnimatePresence mode="wait">
          <motion.span
            key={`status-msg-${currentStage}-${isCompleted}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: premiumEase }}
            className={`text-xs font-medium tracking-tight whitespace-nowrap ${
              isCompleted ? 'text-[#39C977] font-semibold' : 'text-slate-100'
            }`}
          >
            {activeStatusText}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      {/* ==================================================================== */}
      {/* STEP 3 & 5: DIGITAL TWIN MODEL TRANSFORMATION & AWAKENING            */}
      {/* Pipe elevates 6px, ambient sweep, 3° cinematic rotation, fluid flow */}
      {/* ==================================================================== */}
      <motion.div
        animate={{
          y: isCompleted ? 0 : -6,
          rotate: currentStage >= 2 ? (isFa ? 3 : -3) : 0,
          scale: isCompleted ? 1.02 : 1.0
        }}
        transition={{ duration: 1.0, ease: premiumEase }}
        className="w-[420px] max-w-[88vw] h-20 relative flex flex-col items-center justify-center pointer-events-none"
      >
        {/* Pipe Body */}
        <div className="w-full h-11 relative rounded-lg overflow-hidden bg-slate-900/90 border border-white/10 shadow-2xl">
          <motion.div
            style={{ width: `${extrusionWidth}%` }}
            className="h-full relative overflow-hidden transition-all duration-150"
          >
            <div
              className="absolute inset-0 w-full h-full"
              style={{
                backgroundColor: currentStage >= 2 ? matStyle.color : '#1E293B',
                transition: 'background-color 0.4s ease'
              }}
            >
              {/* Co-extruded stripe */}
              <div className="absolute top-[28%] left-0 right-0 h-1 bg-[#0072CE]/90" />
              <div className="absolute bottom-[28%] left-0 right-0 h-1 bg-[#0072CE]/90" />
            </div>

            {/* Ambient Material Reflection Sweep */}
            {currentStage >= 2 && (
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.1 }}
                className={`absolute inset-y-0 w-32 skew-x-12 ${matStyle.sweepClass}`}
              />
            )}

            {/* Fluid Flow */}
            {currentStage >= 3 && (
              <div className="absolute top-[28%] bottom-[28%] left-0 right-0 overflow-hidden">
                <motion.div
                  style={{
                    width: `${fluidWidth}%`,
                    backgroundColor: fluidColor
                  }}
                  className="h-full opacity-90 transition-all duration-200"
                />
              </div>
            )}
          </motion.div>
        </div>

        {/* Side Collars */}
        <div className="absolute left-0 w-2 h-12 rounded-xs bg-[#1E293B] border border-white/10" />
        <div className="absolute right-0 w-2 h-12 rounded-xs bg-[#1E293B] border border-white/10" />

        {/* Dynamic Specification Pill below preview */}
        <div className="mt-2.5 flex items-center justify-center gap-2.5 text-[10px] font-mono font-medium text-white/60 tracking-wider">
          <span className="text-[#39A8FF] font-semibold">DIN 8074</span>
          <span>•</span>
          <span>OD {pipeConfig.diameter || 110}mm {matStyle.label}</span>
          <span>•</span>
          <span className="text-[#39C977] font-semibold">PN {pipeConfig.pressureRating || 16} Bar</span>
        </div>
      </motion.div>
    </div>
  );
}
