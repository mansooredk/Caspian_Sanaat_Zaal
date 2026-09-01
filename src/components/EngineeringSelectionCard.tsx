import React from 'react';
import { motion } from 'framer-motion';
import { Check, Star, AlertCircle } from 'lucide-react';

export interface SelectionCardTag {
  label: string;
  variant?: 'neutral' | 'accent' | 'highlight';
}

export interface EngineeringSelectionCardProps {
  id: string;
  title: string;
  description: string;
  tags?: (string | SelectionCardTag)[];
  icon?: React.ComponentType<{ className?: string }>;
  isSelected: boolean;
  onClick: () => void;
  index?: number;
  isFa?: boolean;
  className?: string;
  badge?: string;
  isRecommended?: boolean;
  recommendationReason?: string;
  warningNotice?: string;
}

const EASING = [0.16, 1, 0.3, 1] as const;

export const EngineeringSelectionCard: React.FC<EngineeringSelectionCardProps> = ({
  id,
  title,
  description,
  tags = [],
  icon: IconComponent,
  isSelected,
  onClick,
  index = 0,
  isFa = true,
  className = '',
  badge,
  isRecommended = false,
  recommendationReason,
  warningNotice,
}) => {
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASING, delay: Math.min(index * 0.015, 0.08) }}
      role="radio"
      aria-checked={isSelected}
      aria-label={`${title} - ${description}${isRecommended ? (isFa ? ' - پیشنهاد مهندسی' : ' - Recommended') : ''}`}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group relative flex flex-col justify-between p-2.5 sm:p-3.5 rounded-xl border transition-all duration-150 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#123F8A] focus-visible:ring-offset-2 h-full min-h-[84px] sm:min-h-[110px] active:scale-[0.985] ${
        isSelected
          ? 'border-[#123F8A] bg-[#F0F6FF] ring-1.5 ring-[#123F8A]/30 shadow-xs'
          : isRecommended
          ? 'border-slate-300 bg-white hover:border-[#123F8A]/50 hover:bg-[#F8FAFD] shadow-2xs'
          : 'border-[#D8E3F0] bg-white hover:border-[#123F8A]/40 hover:bg-[#F8FAFD] hover:shadow-2xs'
      } ${className}`}
    >
      {/* 1. TOP ZONE: SELECTION CONTROL (RADIO) + TITLE + ICON + RECOMMENDATION BADGE */}
      <div className="flex items-start justify-between gap-2 sm:gap-2.5">
        <div className="flex items-start gap-2 sm:gap-2.5 min-w-0 flex-1">
          {IconComponent && (
            <div
              className={`w-6.5 h-6.5 sm:w-8 sm:h-8 min-w-6.5 sm:min-w-8 rounded-lg flex items-center justify-center transition-colors duration-150 shrink-0 mt-0.5 ${
                isSelected
                  ? 'bg-[#123F8A] text-white shadow-2xs'
                  : 'bg-[#F1F5F9] text-slate-600 group-hover:bg-[#123F8A]/10 group-hover:text-[#123F8A]'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3
                className={`text-[12.5px] sm:text-[13.5px] font-bold leading-snug truncate transition-colors duration-150 ${
                  isSelected ? 'text-[#123F8A] font-black' : 'text-slate-800 group-hover:text-[#123F8A]'
                }`}
              >
                <bdi>{title}</bdi>
              </h3>
              {isRecommended && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 sm:py-0.5 rounded text-[8.5px] sm:text-[9.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80 shrink-0">
                  <Star className="w-2.5 h-2.5 text-emerald-600 fill-emerald-600 shrink-0" />
                  <span>{isFa ? 'پیشنهاد مهندسی' : 'Recommended'}</span>
                </span>
              )}
            </div>
            {badge && (
              <span className="inline-block text-[8.5px] sm:text-[9.5px] font-mono text-[#FF7A1A] font-bold mt-0.5">
                <bdi>{badge}</bdi>
              </span>
            )}
          </div>
        </div>

        {/* Radio Selection Indicator */}
        <div className="shrink-0 pt-0.5">
          <div
            className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-colors duration-150 ${
              isSelected
                ? 'border-[#123F8A] bg-[#123F8A] text-white ring-2 ring-[#123F8A]/20'
                : 'border-slate-300 bg-white group-hover:border-slate-400 group-hover:bg-slate-50'
            }`}
          >
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.15, ease: EASING }}
              >
                <Check className="w-2.5 h-2.5 stroke-[3.5]" />
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 2. PURPOSE DESCRIPTION (CLAMPED TO 2 LINES FOR PERFECT ROW HEIGHT BALANCE) */}
      <div className="my-1 sm:my-1.5 flex-1 flex items-center">
        <p className="text-[11px] sm:text-[12px] text-slate-600 font-normal leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>

      {/* 3. BOTTOM METADATA CHIPS OR WARNING NOTICE (MAX 3 COMPACT STANDARDIZED CHIPS) */}
      {warningNotice ? (
        <div className="pt-1.5 border-t border-amber-200/70 flex items-center gap-1 text-[9.5px] sm:text-[10px] text-amber-800 font-medium truncate">
          <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 shrink-0" />
          <span className="truncate"><bdi>{warningNotice}</bdi></span>
        </div>
      ) : tags.length > 0 ? (
        <div className="pt-1.5 border-t border-[#D8E3F0]/70 flex items-center gap-1 flex-wrap overflow-hidden">
          {tags.slice(0, 3).map((tag, tIdx) => {
            const label = typeof tag === 'string' ? tag : tag.label;
            const variant = typeof tag === 'string' ? 'neutral' : (tag.variant || 'neutral');
            
            return (
              <span
                key={`${id}-tag-${tIdx}`}
                className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] sm:text-[9.5px] font-mono font-medium tracking-tight whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#123F8A]/10 text-[#123F8A] border border-[#123F8A]/20 font-semibold'
                    : variant === 'accent'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                    : 'bg-slate-100/90 text-slate-600 border border-slate-200/70'
                }`}
              >
                <bdi>{label}</bdi>
              </span>
            );
          })}
        </div>
      ) : null}
    </motion.div>
  );
};

