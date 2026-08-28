import React from 'react';
import { PipeConfig } from '../../types';

export interface QuestionContextBarProps {
  pipeConfig: PipeConfig;
  selectedIndustry: string | null;
  installationType: string | null;
  currentQuestion: number;
  isFa?: boolean;
  getIndustryLabel: (industry: string | null, isFa: boolean) => string;
  getInstallLabel: (install: string | null, isFa: boolean) => string;
}

export const QuestionContextBar: React.FC<QuestionContextBarProps> = ({
  pipeConfig,
  selectedIndustry,
  installationType,
  currentQuestion,
  isFa = true,
  getIndustryLabel,
  getInstallLabel,
}) => {
  // Only show if at least one previous parameter exists and we are past step 1
  if (currentQuestion <= 1) return null;

  const badges: { label: string; value: string }[] = [];

  if (selectedIndustry) {
    badges.push({
      label: isFa ? 'صنعت' : 'Sector',
      value: getIndustryLabel(selectedIndustry, isFa),
    });
  }

  if (pipeConfig.pipeType && currentQuestion > 2) {
    badges.push({
      label: isFa ? 'کاربرد' : 'Type',
      value: pipeConfig.pipeType,
    });
  }

  if (pipeConfig.material && currentQuestion > 3) {
    badges.push({
      label: isFa ? 'متریال' : 'Resin',
      value: pipeConfig.material.toUpperCase(),
    });
  }

  if (pipeConfig.diameter && currentQuestion > 4) {
    badges.push({
      label: isFa ? 'قطر' : 'OD',
      value: `OD${pipeConfig.diameter}mm`,
    });
  }

  if (pipeConfig.pressureRating && currentQuestion > 5) {
    badges.push({
      label: isFa ? 'فشار' : 'PN',
      value: `PN${pipeConfig.pressureRating} Bar`,
    });
  }

  if (installationType && currentQuestion > 6) {
    badges.push({
      label: isFa ? 'نصب' : 'Install',
      value: getInstallLabel(installationType, isFa),
    });
  }

  if (badges.length === 0) return null;

  return (
    <div className="shrink-0 w-full mb-1.5 overflow-x-auto custom-scrollbar select-none">
      <div className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-white border border-[#D8E3F0] text-[11px] shadow-2xs">
        <span className="px-1.5 py-0.5 text-slate-400 font-bold text-[10px] uppercase">
          {isFa ? 'پیش‌فرض‌های کالیبره‌شده:' : 'Active Project Specs:'}
        </span>
        <div className="flex items-center gap-1 flex-wrap">
          {badges.map((b, idx) => (
            <span
              key={`ctx-badge-${idx}`}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F0F6FF] border border-[#123F8A]/15 text-[#123F8A] font-mono text-[10.5px] font-semibold"
            >
              <span className="text-slate-500 font-sans text-[9.5px]">{b.label}:</span>
              <span className="font-bold"><bdi>{b.value}</bdi></span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
