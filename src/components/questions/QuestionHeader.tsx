import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Check, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { SmartEngineeringInsight, EngineeringInsightData } from '../SmartEngineeringInsight';

export interface QuestionHeaderProps {
  step: number;
  eyebrow: string;
  title: string;
  explanation: string;
  contextDependency?: string;
  technicalWhy?: string;
  standardRef?: string;
  insight?: EngineeringInsightData | null;
  confirmationMsg?: string | null;
  isFa?: boolean;
}

const HEADER_TRANSITION = {
  duration: 0.2,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const QuestionHeader: React.FC<QuestionHeaderProps> = ({
  step,
  eyebrow,
  title,
  explanation,
  contextDependency,
  technicalWhy,
  standardRef,
  insight,
  confirmationMsg,
  isFa = true,
}) => {
  const [isTechInfoOpen, setIsTechInfoOpen] = useState(false);

  return (
    <div className="shrink-0 text-start w-full select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={`q-header-${step}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={HEADER_TRANSITION}
          className="space-y-1.5"
        >
          {/* 1. STEP CONTEXT EYEBROW */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#123F8A]/8 border border-[#123F8A]/15 text-[#123F8A] text-[10.5px] sm:text-xs font-mono font-bold tracking-tight">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A1A]" />
              <span><bdi>{eyebrow}</bdi></span>
            </div>

            {standardRef && (
              <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-slate-600 text-[10px] sm:text-[10.5px] font-mono font-medium">
                <span><bdi>{standardRef}</bdi></span>
              </span>
            )}
          </div>

          {/* 2. QUESTION TITLE (DOMINANT FOCAL POINT) */}
          <h1 className="text-base sm:text-xl lg:text-[24px] font-black text-[#123F8A] leading-tight tracking-tight">
            <bdi>{title}</bdi>
          </h1>

          {/* 3. CONCISE SUPPORTING DESCRIPTION (MAX 2 LINES) */}
          <p className="text-[11.5px] sm:text-sm text-slate-600 font-medium leading-relaxed max-w-[760px]">
            {explanation}
          </p>

          {/* 4. CONTEXT DEPENDENCY NOTE (IF PREVIOUS CHOICE AFFECTS THIS) */}
          {contextDependency && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EBF3FA] border border-[#123F8A]/15 text-[#123F8A] text-[11.5px] font-medium mt-0.5">
              <Info className="w-3.5 h-3.5 shrink-0 text-[#123F8A]" />
              <span>{contextDependency}</span>
            </div>
          )}

          {/* 5. EXPANDABLE TECHNICAL DETAILS (PROGRESSIVE DISCLOSURE) */}
          {technicalWhy && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setIsTechInfoOpen(!isTechInfoOpen)}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-[#123F8A] transition cursor-pointer"
                aria-expanded={isTechInfoOpen}
              >
                <BookOpen className="w-3 h-3 text-[#FF7A1A]" />
                <span>{isFa ? (isTechInfoOpen ? 'بستن راهنمای مهندسی' : 'چرا این پارامتر مهم است؟') : (isTechInfoOpen ? 'Hide Engineering Note' : 'Why this parameter matters?')}</span>
                {isTechInfoOpen ? (
                  <ChevronUp className="w-3 h-3 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                )}
              </button>

              <AnimatePresence>
                {isTechInfoOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1.5 p-2.5 rounded-xl bg-white border border-[#D8E3F0] text-xs text-slate-700 font-medium leading-relaxed shadow-2xs max-w-[760px]">
                      {technicalWhy}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* 6. SMART ENGINEERING FEEDBACK LAYER */}
          {insight && (
            <div className="pt-1">
              <SmartEngineeringInsight insight={insight} isFa={isFa} />
            </div>
          )}

          {/* 7. INSTANT FEEDBACK CONFIRMATION PILL */}
          <AnimatePresence>
            {confirmationMsg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -4 }}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16B26A]/15 border border-[#16B26A]/40 text-[#0F766E] text-xs font-extrabold shadow-xs mt-0.5"
              >
                <Check className="w-3.5 h-3.5 text-[#16B26A] stroke-[3]" />
                <span>{confirmationMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
